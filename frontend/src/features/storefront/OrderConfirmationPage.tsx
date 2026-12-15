import { useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { formatRupiah } from '@/lib/format';
import type { GuestOrderConfirmation } from '@/types';

export function OrderConfirmationPage() {
  const { orderCode = '' } = useParams<{ orderCode: string }>();
  const location = useLocation();
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedAcc, setCopiedAcc] = useState(false);

  const confirmation = useMemo<GuestOrderConfirmation | null>(() => {
    const fromState = (location.state as { confirmation?: GuestOrderConfirmation } | null)?.confirmation;
    if (fromState) return fromState;

    const cached = sessionStorage.getItem(`trustapp_order_${orderCode}`);
    if (cached) {
      try {
        return JSON.parse(cached) as GuestOrderConfirmation;
      } catch {
        return null;
      }
    }
    return null;
  }, [location.state, orderCode]);

  const copyText = async (text: string, onDone: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
      onDone(true);
      setTimeout(() => onDone(false), 2000);
    } catch {
      // ignore
    }
  };

  if (!confirmation) {
    return (
      <section className="max-w-2xl mx-auto px-5 py-16 text-center space-y-4">
        <p className="font-mono-num text-sm font-bold text-[#D99B00]">{orderCode}</p>
        <h1 className="font-display font-bold text-3xl text-[#282828]">Cek Status Pesanan Anda</h1>
        <p className="text-sm text-[#666666]">
          Untuk keamanan data pelanggan tanpa login, buka halaman Cek Pembelian dan masukkan Kode
          Order beserta email atau nomor HP Anda.
        </p>
        <Link
          to="/cek-pembelian"
          state={{ orderCode }}
          className="inline-block px-6 py-3 rounded-[4px] bg-[#FFBB00] text-[#111111] text-sm font-bold"
        >
          Buka Cek Pembelian
        </Link>
      </section>
    );
  }

  const pm = confirmation.payment_method;

  return (
    <div className="bg-[#F7F7F7] min-h-[80dvh] py-10">
      <section className="max-w-[1160px] mx-auto px-5 sm:px-8 space-y-7">
        {/* Dark Charcoal Order Code Banner with Amber Gold Highlight */}
        <div className="bg-[#111111] text-white rounded-[5px] p-6 sm:p-9 border-t-4 border-[#FFBB00] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-[0_14px_35px_rgba(0,0,0,0.2)]">
          <div className="space-y-2.5 max-w-xl">
            <span className="inline-block px-2.5 py-1 rounded-[3px] bg-[#FFBB00] text-[#111111] text-xs font-bold uppercase">
              PESANAN BERHASIL TERCATAT
            </span>
            <h1 className="font-display font-semibold text-3xl tracking-tight">
              Simpan Kode Order Anda
            </h1>
            <p className="text-sm leading-relaxed text-white/70">
              Gunakan kode ini bersama email atau nomor HP Anda di halaman Cek Pembelian untuk
              memantau status pesanan kapan saja.
            </p>
          </div>

          <div className="w-full lg:w-auto bg-[#222222] border border-white/15 rounded-[5px] px-6 py-5 flex flex-col items-center gap-3">
            <span className="font-mono-num text-[11px] font-medium text-white/60">KODE ORDER</span>
            <span className="font-mono-num font-bold text-2xl sm:text-[26px] text-[#FFBB00]">
              {confirmation.order_code}
            </span>
            <button
              type="button"
              onClick={() => copyText(confirmation.order_code, setCopiedCode)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-[4px] bg-[#FFBB00] hover:bg-white text-[#111111] text-[13px] font-bold transition"
            >
              {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copiedCode ? 'Kode Disalin' : 'Salin Kode Order'}
            </button>
          </div>
        </div>

        {/* 2-Column Split: Payment & WhatsApp Format */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <div className="lg:col-span-5 bg-white border border-[#282828]/10 rounded-[5px] p-6 sm:p-7 space-y-5 shadow-[0_5px_20px_rgba(40,40,40,0.04)]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-semibold text-xl text-[#282828]">
                1. Selesaikan Pembayaran
              </h2>
              <span className="px-2.5 py-1 rounded-[3px] bg-[#FFF7DB] text-[#9A6B00] text-xs font-bold">
                {confirmation.status_label}
              </span>
            </div>

            <div className="bg-[#F7F7F7] border border-[#282828]/10 rounded-[5px] p-5 flex flex-col items-center gap-3 text-center">
              {pm?.type === 'qris' && pm.qris_image_url ? (
                <img
                  src={pm.qris_image_url}
                  alt={`QRIS ${pm.name}`}
                  className="w-56 h-auto max-h-64 object-contain rounded border border-[#282828]/15 bg-white p-2"
                />
              ) : pm?.type === 'ewallet' || pm?.type === 'qris' ? (
                <div className="w-full py-2 space-y-2.5 text-left">
                  <div className="flex items-center justify-between gap-2 bg-white border border-[#282828]/10 rounded-[4px] px-3.5 py-2.5">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-[#777777]">DANA</p>
                      <p className="font-mono-num font-bold text-base text-[#111111]">+62 812-6635-4183</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText('081266354183', setCopiedAcc)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[4px] bg-[#F7F7F7] hover:bg-[#EDEBE4] border border-[#282828]/15 text-xs font-semibold text-[#282828]"
                    >
                      {copiedAcc ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedAcc ? 'Disalin' : 'Salin'}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2 bg-white border border-[#282828]/10 rounded-[4px] px-3.5 py-2.5">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-[#777777]">ShopeePay</p>
                      <p className="font-mono-num font-bold text-base text-[#111111]">+62 812-6635-4183</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText('081266354183', setCopiedAcc)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[4px] bg-[#F7F7F7] hover:bg-[#EDEBE4] border border-[#282828]/15 text-xs font-semibold text-[#282828]"
                    >
                      {copiedAcc ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedAcc ? 'Disalin' : 'Salin'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="w-full py-3 space-y-2">
                  <p className="text-xs font-semibold text-[#777777] uppercase">Nomor Rekening</p>
                  <p className="font-mono-num font-bold text-2xl text-[#111111]">
                    {pm?.account_number ?? '-'}
                  </p>
                  {pm?.account_number && (
                    <button
                      type="button"
                      onClick={() => copyText(pm.account_number!, setCopiedAcc)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-white border border-[#282828]/15 text-xs font-semibold text-[#282828]"
                    >
                      {copiedAcc ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedAcc ? 'Disalin' : 'Salin Rekening'}
                    </button>
                  )}
                </div>
              )}

              <p className="text-[13px] font-semibold text-[#282828]">
                {pm?.name ?? 'Pembayaran'} · a.n. {pm?.account_holder ?? 'TrustApp Digital'}
              </p>
              <p className="font-mono-num font-bold text-lg text-[#111111] bg-[#FFBB00] px-3 py-1 rounded-[3px]">
                Total Transfer: {formatRupiah(confirmation.grand_total)}
              </p>
            </div>

            <p className="text-[13px] leading-relaxed text-[#666666]">
              {pm?.instructions ?? 'Transfer sesuai nominal tepat di atas lalu lanjutkan konfirmasi ke WhatsApp admin.'}
            </p>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#282828]/10 rounded-[5px] p-6 sm:p-7 space-y-5 shadow-[0_5px_20px_rgba(40,40,40,0.04)]">
            <div className="space-y-1.5">
              <h2 className="font-display font-semibold text-xl text-[#282828]">
                2. Konfirmasi Format Pesanan via WhatsApp
              </h2>
              <p className="text-[13px] leading-relaxed text-[#666666]">
                Format pesan di bawah otomatis terisi saat Anda menekan tombol WhatsApp. Anda
                tinggal mengirim ke admin beserta bukti transfer.
              </p>
            </div>

            <pre className="bg-[#1D1D1D] text-white/90 border border-white/10 rounded-[5px] p-4 sm:p-5 font-mono-num text-[13px] leading-relaxed whitespace-pre-wrap overflow-x-auto">
              {confirmation.whatsapp_message}
            </pre>

            <div className="space-y-3">
              <a
                href={confirmation.whatsapp_url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-5 rounded-[4px] bg-[#15803D] hover:bg-[#166534] text-white text-[15px] font-bold flex items-center justify-center gap-2 transition"
              >
                <span>Konfirmasi Pesanan via WhatsApp</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>

              <Link
                to="/cek-pembelian"
                state={{ orderCode: confirmation.order_code, contact: confirmation.customer_email }}
                className="block w-full text-center py-3.5 px-5 rounded-[4px] bg-[#282828] hover:bg-[#111111] text-[#FFBB00] text-sm font-bold transition"
              >
                Pantau Status di Cek Pembelian
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
