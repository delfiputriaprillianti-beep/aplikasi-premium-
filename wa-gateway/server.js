import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import pino from 'pino';
import QRCode from 'qrcode';
import makeWASocket, {
  Browsers,
  DisconnectReason,
  fetchLatestBaileysVersion,
  jidNormalizedUser,
  useMultiFileAuthState,
} from '@whiskeysockets/baileys';

process.on('unhandledRejection', (reason) => {
  console.error('WA Gateway unhandledRejection:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('WA Gateway uncaughtException:', err);
});

const PORT = Number(process.env.PORT || 3001);
const HOST = process.env.HOST || '127.0.0.1';
const GATEWAY_SECRET = process.env.WA_GATEWAY_SECRET || 'trustapp-wa-local-secret';
const LARAVEL_WEBHOOK_URL = process.env.LARAVEL_WEBHOOK_URL || 'http://127.0.0.1:8000/api/v1/internal/whatsapp/incoming';
const AUTH_DIR = path.resolve('./auth_info');

const app = express();
app.use(express.json());

let sock = null;
let state = {
  status: 'disconnected', // disconnected | connecting | qr | connected
  qr: null,
  phone: null,
  name: null,
  lastError: null,
  updatedAt: new Date().toISOString(),
};

function updateState(patch) {
  state = {
    ...state,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
}

function requireSecret(req, res, next) {
  const provided = req.header('X-Gateway-Secret');
  if (!provided || provided !== GATEWAY_SECRET) {
    return res.status(401).json({ success: false, message: 'Unauthorized gateway request.' });
  }
  return next();
}

function extractPhoneFromJid(jid) {
  if (!jid) return null;
  const raw = jid.split(':')[0].split('@')[0];
  return raw || null;
}

function normalizeTargetToJid(target) {
  const raw = String(target || '').trim();
  if (raw.includes('@g.us') || raw.includes('@s.whatsapp.net') || raw.includes('@lid')) {
    return raw;
  }
  return normalizePhoneToJid(raw);
}

function normalizePhoneToJid(phone) {
  let digits = String(phone || '').replace(/\D/g, '');
  if (digits.startsWith('0')) {
    digits = `62${digits.slice(1)}`;
  }
  return `${digits}@s.whatsapp.net`;
}

function extractMessageText(messageObj) {
  if (!messageObj) return '';
  return (
    messageObj.conversation ||
    messageObj.extendedTextMessage?.text ||
    messageObj.imageMessage?.caption ||
    messageObj.videoMessage?.caption ||
    messageObj.documentMessage?.caption ||
    ''
  ).trim();
}

async function forwardToLaravel(payload) {
  try {
    await fetch(LARAVEL_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Gateway-Secret': GATEWAY_SECRET,
      },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    console.error('Failed to forward WA message to Laravel:', err instanceof Error ? err.message : err);
  }
}

async function startSocket() {
  if (sock && (state.status === 'connecting' || state.status === 'qr' || state.status === 'connected')) {
    return;
  }

  updateState({ status: 'connecting', qr: null, lastError: null });

  try {
    const { state: authState, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
    const { version } = await fetchLatestBaileysVersion();

    sock = makeWASocket({
      version,
      auth: authState,
      logger: pino({ level: 'silent' }),
      browser: Browsers.ubuntu('Chrome'),
      printQRInTerminal: false,
      syncFullHistory: false,
      markOnlineOnConnect: false,
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('messages.upsert', async ({ messages, type }) => {
      if (type !== 'notify') return;
      for (const msg of messages) {
        const jid = msg.key?.remoteJid || '';
        if (!jid || jid.endsWith('@g.us') || jid === 'status@broadcast') continue;

        const text = extractMessageText(msg.message);
        if (!text) continue;

        const phone = extractPhoneFromJid(jid);
        if (!phone) continue;

        const timestampSec = Number(msg.messageTimestamp || 0);
        const sentAt = timestampSec > 0 ? new Date(timestampSec * 1000).toISOString() : new Date().toISOString();

        await forwardToLaravel({
          wa_message_id: msg.key?.id || null,
          phone,
          name: msg.key?.fromMe ? null : (msg.pushName || null),
          direction: msg.key?.fromMe ? 'outgoing' : 'incoming',
          message: text,
          sent_at: sentAt,
        });
      }
    });

    sock.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        try {
          const qrDataUrl = await QRCode.toDataURL(qr, { width: 280, margin: 2 });
          updateState({ status: 'qr', qr: qrDataUrl, lastError: null });
        } catch (err) {
          updateState({ lastError: 'Gagal membuat gambar QR.' });
        }
      }

      if (connection === 'open') {
        const phone = extractPhoneFromJid(sock?.user?.id);
        const name = sock?.user?.name || 'Admin WhatsApp';
        updateState({
          status: 'connected',
          qr: null,
          phone,
          name,
          lastError: null,
        });
      }

      if (connection === 'close') {
        const statusCode = lastDisconnect?.error?.output?.statusCode;
        const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
        sock = null;

        if (!shouldReconnect) {
          fs.rmSync(AUTH_DIR, { recursive: true, force: true });
          updateState({
            status: 'disconnected',
            qr: null,
            phone: null,
            name: null,
            lastError: null,
          });
        } else {
          updateState({
            status: 'disconnected',
            qr: null,
            lastError: 'Koneksi WhatsApp terputus. Mencoba menghubungkan ulang...',
          });
          setTimeout(() => {
            void startSocket();
          }, 2500);
        }
      }
    });
  } catch (err) {
    sock = null;
    updateState({
      status: 'disconnected',
      qr: null,
      lastError: err instanceof Error ? err.message : 'Gagal memulai koneksi WhatsApp.',
    });
  }
}

app.get('/health', (_req, res) => {
  res.json({ ok: true, status: state.status });
});

app.use(requireSecret);

app.get('/status', (_req, res) => {
  res.json({ success: true, data: state });
});

app.post('/connect', async (_req, res) => {
  await startSocket();
  res.json({ success: true, data: state });
});

app.post('/logout', async (_req, res) => {
  try {
    if (sock) {
      await sock.logout();
      sock = null;
    }
  } catch {
    sock = null;
  }
  fs.rmSync(AUTH_DIR, { recursive: true, force: true });
  updateState({
    status: 'disconnected',
    qr: null,
    phone: null,
    name: null,
    lastError: null,
  });
  res.json({ success: true, data: state });
});

app.get('/groups', async (_req, res) => {
  if (!sock || state.status !== 'connected') {
    return res.status(409).json({
      success: false,
      message: 'WhatsApp belum terhubung.',
      data: [],
    });
  }

  try {
    const allGroups = await sock.groupFetchAllParticipating();
    const groups = Object.values(allGroups || {})
      .map((g) => ({
        id: g.id,
        name: g.subject || g.id,
        participants_count: Array.isArray(g.participants) ? g.participants.length : 0,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    return res.json({ success: true, data: groups });
  } catch (err) {
    console.error('WA /groups error:', err);
    return res.status(500).json({
      success: false,
      message: err instanceof Error ? err.message : 'Gagal memuat daftar grup WhatsApp.',
      data: [],
    });
  }
});

app.post('/join-group', async (req, res) => {
  if (!sock || state.status !== 'connected') {
    return res.status(409).json({
      success: false,
      message: 'WhatsApp belum terhubung.',
    });
  }

  const raw = String(req.body?.invite_link || '').trim();
  const match = raw.match(/(?:chat\.whatsapp\.com\/)?([A-Za-z0-9]{15,30})/);
  const code = match?.[1];

  if (!code) {
    return res.status(422).json({
      success: false,
      message: 'Format link undangan grup WhatsApp tidak valid.',
    });
  }

  try {
    const info = await sock.groupGetInviteInfo(code);
    const groupId = info?.id;
    const groupName = info?.subject || groupId;

    const allGroups = await sock.groupFetchAllParticipating();
    const alreadyInGroup = Boolean(groupId && allGroups && allGroups[groupId]);

    if (!alreadyInGroup) {
      await sock.groupAcceptInvite(code);
    }

    return res.json({
      success: true,
      message: alreadyInGroup
        ? `Akun sudah tergabung di grup "${groupName}".`
        : `Berhasil bergabung ke grup "${groupName}".`,
      data: {
        id: groupId,
        name: groupName,
      },
    });
  } catch (err) {
    console.error('WA /join-group error:', err);
    return res.status(500).json({
      success: false,
      message: err instanceof Error ? err.message : 'Gagal memproses link undangan grup.',
    });
  }
});

app.post('/send', async (req, res) => {
  if (!sock || state.status !== 'connected') {
    return res.status(409).json({
      success: false,
      message: 'WhatsApp belum terhubung. Silakan scan QR terlebih dahulu.',
    });
  }

  const { phone, message } = req.body || {};
  if (!phone || !message) {
    return res.status(422).json({
      success: false,
      message: 'Nomor/grup tujuan dan pesan wajib diisi.',
    });
  }

  try {
    let targetJid = normalizeTargetToJid(phone);
    if (!targetJid.endsWith('@g.us') && !targetJid.endsWith('@lid')) {
      const digits = targetJid.split('@')[0];

      if (state.phone && digits === state.phone && sock.user?.id) {
        targetJid = jidNormalizedUser(sock.user.id);
      } else {
        const [lookup] = await sock.onWhatsApp(digits).catch(() => []);
        if (lookup?.exists && lookup?.jid) {
          targetJid = lookup.jid;
        }
      }
    }

    await sock.sendMessage(targetJid, { text: String(message) });
    return res.json({ success: true, message: 'Pesan WhatsApp berhasil dikirim.' });
  } catch (err) {
    console.error('WA /send error:', err);
    return res.status(500).json({
      success: false,
      message: err instanceof Error ? err.message : 'Gagal mengirim pesan WhatsApp.',
    });
  }
});

app.listen(PORT, HOST, () => {
  console.log(`TrustApp WA Gateway running on http://${HOST}:${PORT}`);
  if (fs.existsSync(AUTH_DIR)) {
    void startSocket();
  }
});
