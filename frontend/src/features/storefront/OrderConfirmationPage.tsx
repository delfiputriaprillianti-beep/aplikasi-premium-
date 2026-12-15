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
      // Fallback ignored if clipboard blocked
    }
  };

  if (!confirmation) {
    return (
      <section className="max-w-2xl mx-auto px-5 py-16 text-center space-y-4">
        <p className="font-mono-num text-sm font-bold text-[#0F766E]">{orderCode}</p>
        <h1 className="font-display font-bold text-3xl text-[#141917]">
          Cek Status Pesanan Anda
        </h1>
        <p className="text-sm text-[#4E5A54]">
          Untuk keamanan data pelanggan tanpa login, buka halaman Cek Pembelian dan masukkan Kode
          Order beserta email atau nomor HP Anda.
        </p>
        <Link
          to="/cek-pembelian"
          state={{ orderCode }}
          className="inline-block px-6 py-3 rounded-[10px] bg-[#0F766E] text-white text-sm font-semibold"
        >
          Buka Cek Pembelian
        </Link>
      </section>
    );
  }

  const pm = confirmation.payment_method;

  return (
    <section className="max-w-[1160px] mx-auto px-5 sm:px-8 py-10 space-y-7">
      {/* Dark Order Code Banner */}
      <div className="bg-[#111D18] text-white rounded-[18px] p-6 sm:p-9 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-xl">
          <span className="inline-block px-2.5 py-1 rounded-[6px] bg-[#1E332B] text-[#86EFAC] text-xs font-semibold">
            PESANAN BERHASIL TERCATAT
          </span>
          <h1 className="font-display font-bold text-3xl tracking-[-0.02em]">
            Simpan Kode Order Anda
          </h1>
          <p className="text-sm leading-relaxed text-[#A7B5AE]">
            Gunakan kode ini bersama email atau nomor HP Anda di halaman Cek Pembelian untuk
            memantau status pesanan kapan saja.
          </p>
        </div>

        <div className="w-full lg:w-auto bg-[#1A2B24] border border-[#2B4439] rounded-[14px] px-6 py-5 flex flex-col items-center gap-3">
          <span className="font-mono-num text-[11px] font-medium text-[#9BA7A1]">KODE ORDER</span>
          <span className="font-mono-num font-bold text-2xl sm:text-[26px] text-[#5EEAD4]">
            {confirmation.order_code}
          </span>
          <button
            type="button"
            onClick={() => copyText(confirmation.order_code, setCopiedCode)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#0F766E] hover:bg-[#115E59] text-white text-[13px] font-semibold transition"
          >
            {copiedCode ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
            {copiedCode ? 'Kode Disalin' : 'Salin Kode Order'}
          </button>
        </div>
      </div>

      {/* 2-Column Split: Payment & WhatsApp Format */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <div className="lg:col-span-5 bg-white border border-[#DFDDD4] rounded-[16px] p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display font-bold text-xl text-[#141917]">1. Selesaikan Pembayaran</h2>
            <span className="px-2.5 py-1 rounded-[6px] bg-[#FEF3C7] text-[#B45309] text-xs font-semibold">
              {confirmation.status_label}
            </span>
          </div>

          <div className="bg-[#F6F5F1] border border-[#DFDDD4] rounded-[12px] p-5 flex flex-col items-center gap-3 text-center">
            {pm?.type === 'qris' ? (
              <svg
                width="160"
                height="160"
                viewBox="0 0 160 160"
                fill="none"
                role="img"
                aria-label="Kode QRIS TrustApp"
                className="rounded-lg border border-[#DFDDD4]"
              >
                <rect width="160" height="160" rx="8" fill="#FFFFFF" />
                <rect x="16" y="16" width="40" height="40" rx="4" stroke="#141917" strokeWidth="6" />
                <rect x="28" y="28" width="16" height="16" fill="#141917" />
                <rect x="104" y="16" width="40" height="40" rx="4" stroke="#141917" strokeWidth="6" />
                <rect x="116" y="28" width="16" height="16" fill="#141917" />
                <rect x="16" y="104" width="40" height="40" rx="4" stroke="#141917" strokeWidth="6" />
                <rect x="28" y="116" width="16" height="16" fill="#141917" />
                <rect x="70" y="20" width="12" height="12" fill="#141917" />
                <rect x="70" y="42" width="12" height="24" fill="#141917" />
                <rect x="20" y="70" width="24" height="12" fill="#141917" />
                <rect x="54" y="70" width="28" height="12" fill="#0F766E" />
                <rect x="92" y="70" width="16" height="24" fill="#141917" />
                <rect x="120" y="70" width="24" height="12" fill="#141917" />
                <rect x="70" y="104" width="20" height="20" fill="#0F766E" />
                <rect x="102" y="104" width="14" height="38" fill="#141917" />
                <rect x="126" y="114" width="18" height="28" fill="#141917" />
                <rect x="70" y="132" width="24" height="12" fill="#141917" />
              </svg>
            ) : (
              <div className="w-full py-3 space-y-2">
                <p className="text-xs font-semibold text-[#6C7772] uppercase">Nomor Rekening</p>
                <p className="font-mono-num font-bold text-2xl text-[#141917]">
                  {pm?.account_number ?? '-'}
                </p>
                {pm?.account_number && (
                  <button
                    type="button"
                    onClick={() => copyText(pm.account_number!, setCopiedAcc)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-white border border-[#DFDDD4] text-xs font-semibold text-[#141917]"
                  >
                    {copiedAcc ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedAcc ? 'Disalin' : 'Salin Rekening'}
                  </button>
                )}
              </div>
            )}

            <p className="text-[13px] font-semibold text-[#141917]">
              {pm?.name ?? 'Pembayaran'} · a.n. {pm?.account_holder ?? 'TrustApp Digital'}
            </p>
            <p className="font-mono-num font-bold text-lg text-[#0F766E]">
              Total Transfer: {formatRupiah(confirmation.grand_total)}
            </p>
          </div>

          <p className="text-[13px] leading-relaxed text-[#4E5A54]">
            {pm?.instructions ?? 'Transfer sesuai nominal tepat di atas lalu lanjutkan konfirmasi ke WhatsApp admin.'}
          </p>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#DFDDD4] rounded-[16px] p-6 sm:p-7 space-y-5">
          <div className="space-y-1.5">
            <h2 className="font-display font-bold text-xl text-[#141917]">
              2. Konfirmasi Format Pesanan via WhatsApp
            </h2>
            <p className="text-[13px] leading-relaxed text-[#4E5A54]">
              Format pesan di bawah otomatis terisi saat Anda menekan tombol WhatsApp. Anda tinggal
              mengirim ke admin beserta bukti transfer.
            </p>
          </div>

          <pre className="bg-[#F6F5F1] border border-[#DFDDD4] rounded-[12px] p-4 sm:p-5 font-mono-num text-[13px] leading-relaxed text-[#141917] whitespace-pre-wrap overflow-x-auto">
            {confirmation.whatsapp_message}
          </pre>

          <div className="space-y-3">
            <a
              href={confirmation.whatsapp_url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 px-5 rounded-[10px] bg-[#15803D] hover:bg-[#166534] text-white text-[15px] font-semibold flex items-center justify-center gap-2 transition"
            >
              <span>Konfirmasi Pesanan via WhatsApp</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>

            <Link
              to="/cek-pembelian"
              state={{ orderCode: confirmation.order_code, contact: confirmation.customer_email }}
              className="block w-full text-center py-3.5 px-5 rounded-[10px] bg-white border border-[#C6C3B8] hover:border-[#0F766E] text-[#141917] text-sm font-semibold transition"
            >
              Pantau Status di Cek Pembelian
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
