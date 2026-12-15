import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, CheckCircle2, LogOut, QrCode, RefreshCw, Send, Upload } from 'lucide-react';
import { api, extractApiError } from '@/lib/api';
import { formatDateTimeId } from '@/lib/format';
import type { ApiResponse, ContactMessageItem, PaymentMethod } from '@/types';

interface WhatsAppGatewayStatus {
  status: 'disconnected' | 'connecting' | 'qr' | 'connected' | 'gateway_offline';
  qr: string | null;
  phone: string | null;
  name: string | null;
  lastError?: string | null;
  updatedAt?: string;
}

interface WhatsAppGroupItem {
  id: string;
  name: string;
  participants_count: number;
}

export function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const [storeName, setStoreName] = useState('TrustApp');
  const [waNumber, setWaNumber] = useState('');
  const [storeEmail, setStoreEmail] = useState('');
  const [hours, setHours] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [testPhone, setTestPhone] = useState('');
  const [testMessage, setTestMessage] = useState('Halo, ini pesan tes koneksi WhatsApp dari Dashboard Admin TrustApp.');
  const [notifyGroupId, setNotifyGroupId] = useState('');
  const [inviteLink, setInviteLink] = useState('');
  const [qrisFile, setQrisFile] = useState<File | null>(null);

  const { data: settingsPayload } = useQuery({
    queryKey: ['admin-settings-full'],
    queryFn: async () => {
      const res = await api.get<
        ApiResponse<{ settings: Record<string, string>; payment_methods: PaymentMethod[] }>
      >('/admin/settings');
      return res.data.data;
    },
  });

  const { data: messages = [] } = useQuery({
    queryKey: ['admin-contact-messages'],
    queryFn: async () => {
      const res = await api.get<ApiResponse<ContactMessageItem[]>>('/admin/contact-messages');
      return res.data.data;
    },
  });

  const { data: waStatus, isFetching: waFetching, refetch: refetchWaStatus } = useQuery({
    queryKey: ['admin-whatsapp-status'],
    queryFn: async () => {
      const res = await api.get<ApiResponse<WhatsAppGatewayStatus>>('/admin/whatsapp/status');
      return res.data.data;
    },
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === 'qr' || status === 'connecting' ? 2500 : 10000;
    },
  });

  useEffect(() => {
    if (waStatus?.status === 'connected' && waStatus.phone && waStatus.phone !== waNumber) {
      void queryClient.invalidateQueries({ queryKey: ['admin-settings-full'] });
    }
  }, [waStatus?.status, waStatus?.phone, waNumber, queryClient]);

  const { data: waGroupsPayload, refetch: refetchWaGroups } = useQuery({
    queryKey: ['admin-whatsapp-groups'],
    enabled: waStatus?.status === 'connected',
    queryFn: async () => {
      const res = await api.get<ApiResponse<{ groups: WhatsAppGroupItem[]; notify_group_id: string }>>(
        '/admin/whatsapp/groups'
      );
      return res.data.data;
    },
  });

  useEffect(() => {
    if (waGroupsPayload) {
      setNotifyGroupId(waGroupsPayload.notify_group_id ?? '');
    }
  }, [waGroupsPayload]);

  const saveNotifyTarget = useMutation({
    mutationFn: async () => {
      const res = await api.put<ApiResponse<{ notify_group_id: string }>>('/admin/whatsapp/notify-target', {
        notify_group_id: notifyGroupId,
      });
      return res.data;
    },
    onSuccess: (res) => {
      setFeedback(res.message);
      setTimeout(() => setFeedback(null), 3000);
      void queryClient.invalidateQueries({ queryKey: ['admin-whatsapp-groups'] });
    },
    onError: (err) => setFeedback(extractApiError(err)),
  });

  const joinGroupByLink = useMutation({
    mutationFn: async () => {
      const res = await api.post<ApiResponse<{ id: string; name: string }>>('/admin/whatsapp/join-group', {
        invite_link: inviteLink.trim(),
      });
      return res.data;
    },
    onSuccess: (res) => {
      setInviteLink('');
      setNotifyGroupId(res.data.id);
      setFeedback(res.message);
      setTimeout(() => setFeedback(null), 4000);
      void queryClient.invalidateQueries({ queryKey: ['admin-whatsapp-groups'] });
    },
    onError: (err) => setFeedback(extractApiError(err)),
  });

  const connectWa = useMutation({
    mutationFn: async () => {
      const res = await api.post<ApiResponse<WhatsAppGatewayStatus>>('/admin/whatsapp/connect');
      return res.data.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin-whatsapp-status'] });
    },
    onError: (err) => setFeedback(extractApiError(err)),
  });

  const logoutWa = useMutation({
    mutationFn: async () => {
      await api.post('/admin/whatsapp/logout');
    },
    onSuccess: () => {
      setFeedback('Sesi WhatsApp berhasil diputuskan.');
      setTimeout(() => setFeedback(null), 3000);
      void queryClient.invalidateQueries({ queryKey: ['admin-whatsapp-status'] });
    },
    onError: (err) => setFeedback(extractApiError(err)),
  });

  const sendTestWa = useMutation({
    mutationFn: async () => {
      await api.post('/admin/whatsapp/test', {
        phone: testPhone.trim() || notifyGroupId || waNumber,
        message: testMessage.trim(),
      });
    },
    onSuccess: () => {
      setFeedback('Pesan tes WhatsApp berhasil dikirim.');
      setTimeout(() => setFeedback(null), 3000);
    },
    onError: (err) => setFeedback(extractApiError(err)),
  });

  useEffect(() => {
    if (settingsPayload?.settings) {
      setStoreName(settingsPayload.settings.store_name ?? 'TrustApp');
      setWaNumber(settingsPayload.settings.whatsapp_admin_number ?? '');
      setStoreEmail(settingsPayload.settings.store_email ?? '');
      setHours(settingsPayload.settings.operating_hours ?? '');
    }
  }, [settingsPayload]);

  const saveSettings = useMutation({
    mutationFn: async () => {
      await api.put('/admin/settings', {
        store_name: storeName,
        whatsapp_admin_number: waNumber,
        store_email: storeEmail,
        operating_hours: hours,
      });
    },
    onSuccess: () => {
      setFeedback('Pengaturan toko berhasil disimpan.');
      setTimeout(() => setFeedback(null), 3000);
      void queryClient.invalidateQueries({ queryKey: ['admin-settings-full'] });
    },
    onError: (err) => setFeedback(extractApiError(err)),
  });

  const qrisMethod = settingsPayload?.payment_methods?.find((m) => m.type === 'qris') ?? null;

  const uploadQris = useMutation({
    mutationFn: async () => {
      if (!qrisMethod || !qrisFile) return;
      const formData = new FormData();
      formData.append('qris_image', qrisFile);
      const res = await api.post<ApiResponse<PaymentMethod>>(
        `/admin/payment-methods/${qrisMethod.id}/qris`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      return res.data;
    },
    onSuccess: (res) => {
      setQrisFile(null);
      setFeedback(res?.message ?? 'Gambar QRIS berhasil diunggah.');
      setTimeout(() => setFeedback(null), 4000);
      void queryClient.invalidateQueries({ queryKey: ['admin-settings-full'] });
    },
    onError: (err) => setFeedback(extractApiError(err)),
  });
  const markMessageStatus = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: 'read' | 'replied' }) => {
      await api.patch(`/admin/contact-messages/${id}`, { status });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin-contact-messages'] });
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.02em] text-[#141917]">
          Pengaturan Toko & Pesan Kontak
        </h1>
        <p className="text-[13px] text-[#4E5A54]">
          Atur nomor WhatsApp tujuan konfirmasi pesanan, jam layanan, dan pantau pesan dari pelanggan.
        </p>
      </div>

      {feedback && (
        <div role="status" className="p-3.5 rounded-[10px] bg-[#DCFCE7] text-[#15803D] text-sm font-medium">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#DFDDD4] rounded-[14px] p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#141917]">Profil & WhatsApp Admin</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Nama Toko</label>
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="w-full h-10 px-3 rounded-[8px] border border-[#C6C3B8] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Nomor WhatsApp Admin (Tujuan Order)</label>
                <input
                  type="text"
                  value={waNumber}
                  onChange={(e) => setWaNumber(e.target.value)}
                  placeholder="6281266354183"
                  className="w-full h-10 px-3 rounded-[8px] border border-[#C6C3B8] text-sm font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Email Resmi</label>
                <input
                  type="email"
                  value={storeEmail}
                  onChange={(e) => setStoreEmail(e.target.value)}
                  className="w-full h-10 px-3 rounded-[8px] border border-[#C6C3B8] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Jam Operasional</label>
                <input
                  type="text"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  className="w-full h-10 px-3 rounded-[8px] border border-[#C6C3B8] text-sm"
                />
              </div>
              <button
                type="button"
                disabled={saveSettings.isPending}
                onClick={() => saveSettings.mutate()}
                className="w-full py-3 rounded-[4px] bg-[#FFBB00] hover:bg-[#111111] text-[#111111] hover:text-[#FFBB00] text-sm font-bold transition"
              >
                {saveSettings.isPending ? 'Menyimpan...' : 'Simpan Pengaturan'}
              </button>
            </div>
          </div>

          <div className="bg-white border border-[#DFDDD4] rounded-[14px] p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <QrCode className="w-5 h-5 text-[#141917]" />
                <h2 className="font-display font-bold text-lg text-[#141917]">Tautkan WhatsApp (Scan QR)</h2>
              </div>
              <button
                type="button"
                onClick={() => void refetchWaStatus()}
                className="p-1.5 rounded-[6px] border border-[#DFDDD4] hover:bg-[#F7F7F7] text-[#4E5A54]"
                title="Muat ulang status"
              >
                <RefreshCw className={`w-4 h-4 ${waFetching ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div className="flex items-center justify-between bg-[#F7F7F7] rounded-[8px] px-3.5 py-2.5 text-xs">
              <span className="font-semibold text-[#4E5A54]">Status Koneksi</span>
              {waStatus?.status === 'connected' ? (
                <span className="inline-flex items-center gap-1.5 font-bold text-[#15803D]">
                  <CheckCircle2 className="w-4 h-4" />
                  Terhubung ({waStatus.phone})
                </span>
              ) : waStatus?.status === 'qr' ? (
                <span className="font-bold text-[#B45309]">Menunggu Scan QR</span>
              ) : waStatus?.status === 'connecting' ? (
                <span className="font-bold text-[#0F766E]">Menyiapkan QR...</span>
              ) : waStatus?.status === 'gateway_offline' ? (
                <span className="inline-flex items-center gap-1 font-bold text-[#B91C1C]">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Gateway Offline
                </span>
              ) : (
                <span className="font-bold text-[#6C7772]">Belum Terhubung</span>
              )}
            </div>

            {waStatus?.status === 'qr' && waStatus.qr && (
              <div className="flex flex-col items-center gap-3 p-4 rounded-[10px] border border-[#DFDDD4] bg-[#FCFCFA]">
                <img
                  src={waStatus.qr}
                  alt="QR Barcode WhatsApp"
                  className="w-56 h-56 rounded-[8px] border border-[#DFDDD4] bg-white p-2"
                />
                <ol className="text-xs text-[#4E5A54] space-y-1 list-decimal list-inside">
                  <li>Buka aplikasi <strong>WhatsApp</strong> di HP Anda.</li>
                  <li>Masuk ke <strong>Perangkat Tertaut</strong> &gt; <strong>Tautkan Perangkat</strong>.</li>
                  <li>Arahkan kamera ke QR barcode di atas.</li>
                </ol>
              </div>
            )}

            {waStatus?.status === 'connected' && (
              <div className="space-y-3">
                <div className="p-3 rounded-[8px] bg-[#DCFCE7]/60 border border-[#15803D]/20 text-xs text-[#15803D]">
                  Akun <strong>{waStatus.name || 'WhatsApp Admin'}</strong> (<code>+{waStatus.phone}</code>) aktif dan otomatis tersinkron ke nomor admin toko.
                </div>

                <div className="space-y-2 p-3 rounded-[8px] bg-[#F7F7F7] border border-[#DFDDD4]">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-semibold text-[#141917]">
                      Tujuan Notifikasi Pesanan Baru
                    </label>
                    <button
                      type="button"
                      onClick={() => void refetchWaGroups()}
                      className="text-[11px] font-semibold text-[#0F766E] hover:underline"
                    >
                      Muat Ulang Grup
                    </button>
                  </div>
                  <select
                    value={notifyGroupId}
                    onChange={(e) => setNotifyGroupId(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-[8px] border border-[#C6C3B8] bg-white text-xs text-[#141917]"
                  >
                    <option value="">Nomor Admin Pribadi (+{waNumber || waStatus.phone})</option>
                    {(waGroupsPayload?.groups ?? []).map((g) => (
                      <option key={g.id} value={g.id}>
                        Grup: {g.name} ({g.participants_count} anggota)
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={saveNotifyTarget.isPending}
                    onClick={() => saveNotifyTarget.mutate()}
                    className="w-full py-2 rounded-[4px] bg-[#FFBB00] hover:bg-[#111111] text-[#111111] hover:text-[#FFBB00] text-xs font-bold transition"
                  >
                    {saveNotifyTarget.isPending ? 'Menyimpan...' : 'Simpan Tujuan Notif'}
                  </button>

                  <div className="pt-2 border-t border-[#DFDDD4] space-y-1.5">
                    <label className="block text-[11px] font-semibold text-[#4E5A54]">
                      Atau Hubungkan via Link Undangan Grup (chat.whatsapp.com)
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={inviteLink}
                        onChange={(e) => setInviteLink(e.target.value)}
                        placeholder="https://chat.whatsapp.com/..."
                        className="flex-1 h-8 px-2.5 rounded-[6px] border border-[#C6C3B8] bg-white text-xs"
                      />
                      <button
                        type="button"
                        disabled={joinGroupByLink.isPending || !inviteLink.trim()}
                        onClick={() => joinGroupByLink.mutate()}
                        className="px-3 h-8 rounded-[4px] bg-[#141917] text-white text-[11px] font-bold disabled:opacity-50"
                      >
                        {joinGroupByLink.isPending ? '...' : 'Hubungkan'}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <label className="block text-xs font-semibold text-[#141917]">Kirim Pesan Tes</label>
                  <input
                    type="text"
                    value={testPhone}
                    onChange={(e) => setTestPhone(e.target.value)}
                    placeholder={`Default: ${notifyGroupId ? 'Grup Terpilih' : waNumber || '6281266354183'}`}
                    className="w-full h-9 px-3 rounded-[8px] border border-[#C6C3B8] text-xs font-mono-num"
                  />
                  <textarea
                    rows={2}
                    value={testMessage}
                    onChange={(e) => setTestMessage(e.target.value)}
                    className="w-full p-2.5 rounded-[8px] border border-[#C6C3B8] text-xs"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={sendTestWa.isPending}
                      onClick={() => sendTestWa.mutate()}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-[4px] bg-[#141917] hover:bg-[#282828] text-white text-xs font-bold transition"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {sendTestWa.isPending ? 'Mengirim...' : 'Kirim Tes'}
                    </button>
                    <button
                      type="button"
                      disabled={logoutWa.isPending}
                      onClick={() => logoutWa.mutate()}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-[4px] border border-[#DC2626]/30 text-[#B91C1C] hover:bg-[#FEE2E2] text-xs font-bold transition"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Putuskan
                    </button>
                  </div>
                </div>
              </div>
            )}

            {waStatus?.status === 'gateway_offline' && (
              <div className="p-3 rounded-[8px] bg-[#FEE2E2]/70 text-xs text-[#B91C1C] space-y-1">
                <p className="font-semibold">Service WhatsApp Gateway belum aktif.</p>
                <p>Jalankan <code>npm start</code> di folder <code>wa-gateway</code> lalu klik tombol muat ulang.</p>
              </div>
            )}

            {(waStatus?.status === 'disconnected' || waStatus?.status === 'connecting' || !waStatus) && (
              <button
                type="button"
                disabled={connectWa.isPending || waStatus?.status === 'connecting'}
                onClick={() => connectWa.mutate()}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-[4px] bg-[#141917] hover:bg-[#282828] text-white text-sm font-bold transition disabled:opacity-60"
              >
                <QrCode className="w-4 h-4 text-[#FFBB00]" />
                {connectWa.isPending || waStatus?.status === 'connecting'
                  ? 'Menghubungkan & Membuat QR...'
                  : 'Hubungkan WhatsApp (Scan QR)'}
              </button>
            )}
          </div>

          {qrisMethod && (
            <div className="bg-white border border-[#DFDDD4] rounded-[14px] p-6 space-y-4">
              <div className="space-y-1">
                <h2 className="font-display font-bold text-lg text-[#141917]">Gambar QRIS Resmi ({qrisMethod.name})</h2>
                <p className="text-xs text-[#4E5A54]">
                  Unggah gambar QRIS dari DANA Bisnis / Merchant Anda agar tampil otomatis saat pelanggan checkout.
                </p>
              </div>

              {qrisMethod.qris_image_url ? (
                <div className="flex justify-center p-3 rounded-[10px] border border-[#DFDDD4] bg-[#F7F7F7]">
                  <img
                    src={qrisMethod.qris_image_url}
                    alt="Preview QRIS Aktif"
                    className="w-44 h-auto max-h-52 object-contain rounded bg-white p-1.5 border border-[#DFDDD4]"
                  />
                </div>
              ) : (
                <div className="p-3 rounded-[8px] bg-[#FEF3C7] text-[#B45309] text-xs font-medium">
                  Belum ada gambar QRIS diunggah (saat ini masih menampilkan QR placeholder).
                </div>
              )}

              <div className="space-y-2.5">
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => setQrisFile(e.target.files?.[0] ?? null)}
                  className="block w-full text-xs text-[#4E5A54] file:mr-3 file:py-2 file:px-3 file:rounded-[4px] file:border-0 file:text-xs file:font-bold file:bg-[#F7F7F7] file:text-[#141917] hover:file:bg-[#EDEBE4]"
                />
                <button
                  type="button"
                  disabled={!qrisFile || uploadQris.isPending}
                  onClick={() => uploadQris.mutate()}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-[4px] bg-[#FFBB00] hover:bg-[#111111] text-[#111111] hover:text-[#FFBB00] disabled:opacity-50 text-xs font-bold transition"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {uploadQris.isPending ? 'Mengunggah...' : 'Simpan Gambar QRIS'}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-white border border-[#DFDDD4] rounded-[14px] p-6 space-y-4">
          <h2 className="font-display font-bold text-lg text-[#141917]">
            Inbox Pesan Kontak ({messages.length})
          </h2>
          {messages.length === 0 ? (
            <p className="text-sm text-[#6C7772] py-6 text-center">Belum ada pesan masuk dari halaman Kontak.</p>
          ) : (
            <div className="space-y-3">
              {messages.map((msg) => (
                <div key={msg.id} className="border border-[#DFDDD4] rounded-[12px] p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-sm text-[#141917]">{msg.subject}</p>
                      <p className="text-xs text-[#4E5A54]">
                        {msg.name} · {msg.email} · {msg.phone}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-[6px] text-xs font-semibold ${
                        msg.status === 'unread'
                          ? 'bg-[#FEF3C7] text-[#B45309]'
                          : msg.status === 'replied'
                            ? 'bg-[#DCFCE7] text-[#15803D]'
                            : 'bg-[#EDEBE4] text-[#4E5A54]'
                      }`}
                    >
                      {msg.status === 'unread' ? 'Belum Dibaca' : msg.status === 'replied' ? 'Dibalas' : 'Dibaca'}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#141917] leading-relaxed">{msg.message}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#6C7772]">
                    <span className="font-mono-num">{formatDateTimeId(msg.created_at)}</span>
                    <div className="flex gap-2">
                      {msg.status !== 'replied' && (
                        <button
                          type="button"
                          onClick={() => markMessageStatus.mutate({ id: msg.id, status: 'replied' })}
                          className="font-semibold text-[#0F766E] hover:underline"
                        >
                          Tandai Sudah Dibalas
                        </button>
                      )}
                      <a
                        href={`https://wa.me/${msg.phone}?text=${encodeURIComponent(`Halo ${msg.name}, terima kasih telah menghubungi TrustApp mengenai "${msg.subject}".`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#15803D] hover:underline"
                      >
                        Balas via WA
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
