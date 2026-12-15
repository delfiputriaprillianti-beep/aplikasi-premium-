import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { ExternalLink, Search } from 'lucide-react';
import { api, extractApiError } from '@/lib/api';
import { formatDateTimeId, formatRupiah, getAccountTypeLabel, getStatusBadgeStyle } from '@/lib/format';
import type { ApiResponse, TrackedOrder } from '@/types';

const PROGRESS_STAGES = [
  { key: 'pending_payment', title: '1. Pesanan Dibuat', desc: 'Menunggu pembayaran' },
  { key: 'waiting_verification', title: '2. Verifikasi Bayar', desc: 'Pengecekan oleh admin' },
  { key: 'processing', title: '3. Sedang Diproses', desc: 'Admin menyiapkan akun' },
  { key: 'completed', title: '4. Pesanan Selesai', desc: 'Akses telah dikirim' },
];

function getStageIndex(status: string): number {
  switch (status) {
    case 'pending_payment':
      return 0;
    case 'waiting_verification':
      return 1;
    case 'processing':
      return 2;
    case 'completed':
      return 3;
    default:
      return -1;
  }
}

export function OrderTrackingPage() {
  const location = useLocation();
  const initialState = (location.state as { orderCode?: string; contact?: string } | null) ?? {};

  const [orderCode, setOrderCode] = useState(initialState.orderCode ?? '');
  const [contact, setContact] = useState(initialState.contact ?? '');
  const [result, setResult] = useState<TrackedOrder | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const trackMutation = useMutation({
    mutationFn: async (payload: { order_code: string; contact: string }) => {
      const res = await api.post<ApiResponse<TrackedOrder>>('/public/orders/track', payload);
      return res.data.data;
    },
    onSuccess: (data) => {
      setResult(data);
      setErrorMsg(null);
    },
    onError: (err) => {
      setResult(null);
      setErrorMsg(extractApiError(err, 'Pesanan tidak ditemukan atau email/nomor HP tidak cocok.'));
    },
  });

  useEffect(() => {
    if (initialState.orderCode && initialState.contact) {
      trackMutation.mutate({
        order_code: initialState.orderCode,
        contact: initialState.contact,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderCode.trim() || !contact.trim()) {
      setErrorMsg('Harap isi Kode Order dan Email atau Nomor HP aktif Anda.');
      return;
    }
    setErrorMsg(null);
    trackMutation.mutate({ order_code: orderCode.trim(), contact: contact.trim() });
  };

  const activeStageIdx = result ? getStageIndex(result.status) : -1;

  return (
    <div className="bg-[#F7F7F7] min-h-[80dvh]">
      <section className="xtra-hero-bg text-white py-12 border-b border-white/10">
        <div className="max-w-[1040px] mx-auto px-5 sm:px-8 space-y-2">
          <p className="font-mono-num text-xs font-bold uppercase tracking-wider text-[#FFBB00]">
            LACAK PESANAN
          </p>
          <h1 className="font-display font-semibold text-3xl sm:text-4xl">
            Cek Pembelian <span className="text-[#FFBB00]">Tanpa Login</span>
          </h1>
          <p className="text-sm sm:text-[15px] text-white/75">
            Masukkan Kode Order beserta Email atau Nomor HP aktif yang digunakan saat memesan.
          </p>
        </div>
      </section>

      <section className="max-w-[1040px] mx-auto px-5 sm:px-8 py-10 space-y-7">
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#282828]/10 rounded-[5px] p-5 sm:p-6 shadow-[0_6px_24px_rgba(40,40,40,0.06)] grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
        >
          <div className="md:col-span-4 space-y-1.5">
            <label htmlFor="track-code" className="block text-[13px] font-semibold text-[#282828]">
              Kode Order *
            </label>
            <input
              id="track-code"
              type="text"
              value={orderCode}
              onChange={(e) => setOrderCode(e.target.value.toUpperCase())}
              placeholder="Masukkan Kode Order Anda"
              className="w-full h-11 px-3.5 rounded-[4px] bg-[#F7F7F7] border border-[#282828]/15 font-mono-num font-bold text-sm text-[#282828]"
            />
          </div>

          <div className="md:col-span-5 space-y-1.5">
            <label htmlFor="track-contact" className="block text-[13px] font-semibold text-[#282828]">
              Email atau Nomor HP Aktif *
            </label>
            <input
              id="track-contact"
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Email aktif atau 08xxxxxxxxxx"
              className="w-full h-11 px-3.5 rounded-[4px] bg-[#F7F7F7] border border-[#282828]/15 text-sm font-medium text-[#282828]"
            />
          </div>

          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={trackMutation.isPending}
              className="w-full h-11 px-5 rounded-[4px] bg-[#FFBB00] hover:bg-[#111111] text-[#111111] hover:text-[#FFBB00] disabled:opacity-60 text-sm font-bold inline-flex items-center justify-center gap-2 transition"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>{trackMutation.isPending ? 'Mencari...' : 'Cek Status'}</span>
            </button>
          </div>
        </form>

        {errorMsg && (
          <div role="alert" className="bg-[#FEE2E2] border border-[#FECACA] text-[#B91C1C] rounded-[5px] p-4 text-sm font-medium">
            {errorMsg}
          </div>
        )}

        {!result && !errorMsg && !trackMutation.isPending && (
          <div className="bg-white border border-[#282828]/10 rounded-[5px] p-8 text-center space-y-2">
            <p className="font-semibold text-[#282828]">Siap melacak pesanan Anda</p>
            <p className="text-sm text-[#666666]">
              Masukkan Kode Order yang muncul setelah Anda memesan beserta email atau nomor HP aktif
              untuk melihat status terbaru.
            </p>
          </div>
        )}

        {result && (
          <div className="bg-white border border-[#282828]/10 rounded-[5px] p-6 sm:p-8 space-y-6 shadow-[0_8px_28px_rgba(40,40,40,0.06)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#282828]/10">
              <div className="space-y-1">
                <p className="font-mono-num font-bold text-2xl text-[#111111]">{result.order_code}</p>
                <p className="text-[13px] font-medium text-[#666666]">
                  Kontak terverifikasi: {result.customer_email_masked} · {result.customer_phone_masked}
                </p>
              </div>
              <span className={`self-start sm:self-auto px-3 py-1.5 rounded-[4px] text-xs font-bold ${getStatusBadgeStyle(result.status)}`}>
                {result.status_label}
              </span>
            </div>

            {activeStageIdx >= 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {PROGRESS_STAGES.map((stage, idx) => {
                  const isDone = idx < activeStageIdx || (result.status === 'completed' && idx === 3);
                  const isActive = idx === activeStageIdx && result.status !== 'completed';
                  return (
                    <div
                      key={stage.key}
                      className={`rounded-[5px] p-4 space-y-1 ${
                        isActive
                          ? 'bg-[#282828] text-white border-2 border-[#FFBB00]'
                          : isDone
                            ? 'bg-[#FFF7DB] border border-[#FFBB00]'
                            : 'bg-[#F7F7F7] border border-[#282828]/10'
                      }`}
                    >
                      <p
                        className={`text-[13px] font-bold ${
                          isActive ? 'text-[#FFBB00]' : isDone ? 'text-[#111111]' : 'text-[#777777]'
                        }`}
                      >
                        {stage.title}
                      </p>
                      <p className={`text-xs ${isActive ? 'text-white/75' : 'text-[#555555]'}`}>
                        {stage.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-4 rounded-[5px] bg-[#FEE2E2] text-[#B91C1C] text-sm font-semibold">
                Status pesanan saat ini: {result.status_label}
              </div>
            )}

            {result.admin_note && (
              <div className="bg-[#282828] text-white rounded-[5px] p-4 border-l-4 border-[#FFBB00] space-y-1">
                <p className="text-xs font-bold text-[#FFBB00]">Catatan dari Admin TrustApp</p>
                <p className="text-[13px] leading-relaxed text-white/90">{result.admin_note}</p>
              </div>
            )}

            <div className="space-y-3">
              {result.items.map((item, idx) => (
                <div
                  key={idx}
                  className="border border-[#282828]/10 rounded-[5px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#F7F7F7]"
                >
                  <div>
                    <p className="font-bold text-[15px] text-[#282828]">
                      {item.product_name} · {item.variant_name}
                    </p>
                    <p className="text-[13px] text-[#666666]">
                      Durasi {item.duration_label} · Tipe {getAccountTypeLabel(item.account_type)} · Jumlah{' '}
                      {item.quantity} · {result.payment_method_name}
                    </p>
                  </div>
                  <p className="font-mono-num font-bold text-lg text-[#111111]">
                    {formatRupiah(item.line_total)}
                  </p>
                </div>
              ))}
            </div>

            {result.timeline.length > 0 && (
              <div className="pt-2 space-y-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#777777]">Riwayat Aktivitas</h2>
                <ul className="space-y-2 text-[13px]">
                  {result.timeline.map((log, i) => (
                    <li key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-1.5 border-b border-[#282828]/10 last:border-0">
                      <span className="font-medium text-[#282828]">
                        {log.label}
                        {log.note ? ` · ${log.note}` : ''}
                      </span>
                      <span className="font-mono-num text-xs text-[#777777]">{formatDateTimeId(log.timestamp)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-3 border-t border-[#282828]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-[13px] text-[#666666]">Butuh bantuan terkait pesanan ini?</p>
              <a
                href={result.whatsapp_help_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[4px] bg-[#15803D] hover:bg-[#166534] text-white text-[13px] font-bold transition"
              >
                <span>Hubungi Admin via WhatsApp</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
