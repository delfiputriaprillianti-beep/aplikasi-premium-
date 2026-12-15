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
    <section className="max-w-[1040px] mx-auto px-5 sm:px-8 py-12 space-y-7">
      <div className="space-y-2">
        <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-[-0.02em] text-[#141917]">
          Cek Pembelian Tanpa Login
        </h1>
        <p className="text-[15px] text-[#4E5A54]">
          Masukkan Kode Order beserta Email atau Nomor HP aktif yang digunakan saat memesan.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#DFDDD4] rounded-[16px] p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
      >
        <div className="md:col-span-4 space-y-1.5">
          <label htmlFor="track-code" className="block text-[13px] font-semibold text-[#141917]">
            Kode Order *
          </label>
          <input
            id="track-code"
            type="text"
            value={orderCode}
            onChange={(e) => setOrderCode(e.target.value.toUpperCase())}
            placeholder="TA-20261215-7K9M"
            className="w-full h-11 px-3.5 rounded-[10px] bg-[#F6F5F1] border border-[#C6C3B8] font-mono-num font-bold text-sm text-[#141917]"
          />
        </div>

        <div className="md:col-span-5 space-y-1.5">
          <label htmlFor="track-contact" className="block text-[13px] font-semibold text-[#141917]">
            Email atau Nomor HP Aktif *
          </label>
          <input
            id="track-contact"
            type="text"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="budi.santoso@gmail.com atau 081234567890"
            className="w-full h-11 px-3.5 rounded-[10px] bg-[#F6F5F1] border border-[#C6C3B8] text-sm font-medium text-[#141917]"
          />
        </div>

        <div className="md:col-span-3">
          <button
            type="submit"
            disabled={trackMutation.isPending}
            className="w-full h-11 px-5 rounded-[10px] bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span>{trackMutation.isPending ? 'Mencari...' : 'Cek Status'}</span>
          </button>
        </div>
      </form>

      {errorMsg && (
        <div role="alert" className="bg-[#FEE2E2] border border-[#FECACA] text-[#B91C1C] rounded-[12px] p-4 text-sm font-medium">
          {errorMsg}
        </div>
      )}

      {!result && !errorMsg && !trackMutation.isPending && (
        <div className="bg-white border border-[#DFDDD4] rounded-[16px] p-8 text-center space-y-2">
          <p className="font-semibold text-[#141917]">Siap melacak pesanan Anda</p>
          <p className="text-sm text-[#4E5A54]">
            Contoh kode demo yang bisa langsung dicoba:{' '}
            <button
              type="button"
              onClick={() => {
                setOrderCode('TA-20261215-7K9M');
                setContact('budi.santoso@gmail.com');
              }}
              className="font-mono-num font-bold text-[#0F766E] underline underline-offset-2"
            >
              TA-20261215-7K9M
            </button>{' '}
            (budi.santoso@gmail.com).
          </p>
        </div>
      )}

      {result && (
        <div className="bg-white border border-[#DFDDD4] rounded-[16px] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="font-mono-num font-bold text-2xl text-[#141917]">{result.order_code}</p>
              <p className="text-[13px] font-medium text-[#4E5A54]">
                Kontak terverifikasi: {result.customer_email_masked} · {result.customer_phone_masked}
              </p>
            </div>
            <span className={`self-start sm:self-auto px-3 py-1.5 rounded-[6px] text-xs font-semibold ${getStatusBadgeStyle(result.status)}`}>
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
                    className={`rounded-[10px] p-4 space-y-1 ${
                      isActive
                        ? 'bg-[#E6F4F1] border-2 border-[#0F766E]'
                        : isDone
                          ? 'bg-[#F6F5F1] border border-[#DFDDD4]'
                          : 'bg-white border border-[#DFDDD4]'
                    }`}
                  >
                    <p
                      className={`text-[13px] font-bold ${
                        isActive ? 'text-[#0F766E]' : isDone ? 'text-[#15803D]' : 'text-[#6C7772]'
                      }`}
                    >
                      {stage.title}
                    </p>
                    <p className="text-xs text-[#4E5A54]">{stage.desc}</p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-4 rounded-[10px] bg-[#FEE2E2] text-[#B91C1C] text-sm font-semibold">
              Status pesanan saat ini: {result.status_label}
            </div>
          )}

          {result.admin_note && (
            <div className="bg-[#F6F5F1] border border-[#DFDDD4] rounded-[10px] p-4 space-y-1">
              <p className="text-xs font-bold text-[#0F766E]">Catatan dari Admin TrustApp</p>
              <p className="text-[13px] leading-relaxed text-[#141917]">{result.admin_note}</p>
            </div>
          )}

          <div className="space-y-3">
            {result.items.map((item, idx) => (
              <div
                key={idx}
                className="border border-[#DFDDD4] rounded-[12px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <p className="font-bold text-[15px] text-[#141917]">
                    {item.product_name} · {item.variant_name}
                  </p>
                  <p className="text-[13px] text-[#4E5A54]">
                    Durasi {item.duration_label} · Tipe {getAccountTypeLabel(item.account_type)} · Jumlah{' '}
                    {item.quantity} · {result.payment_method_name}
                  </p>
                </div>
                <p className="font-mono-num font-bold text-lg text-[#0F766E]">
                  {formatRupiah(item.line_total)}
                </p>
              </div>
            ))}
          </div>

          {result.timeline.length > 0 && (
            <div className="pt-2 space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#6C7772]">Riwayat Aktivitas</h2>
              <ul className="space-y-2 text-[13px]">
                {result.timeline.map((log, i) => (
                  <li key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-1.5 border-b border-[#EDEBE4] last:border-0">
                    <span className="font-medium text-[#141917]">
                      {log.label}
                      {log.note ? ` · ${log.note}` : ''}
                    </span>
                    <span className="font-mono-num text-xs text-[#6C7772]">{formatDateTimeId(log.timestamp)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="pt-3 border-t border-[#EDEBE4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-[13px] text-[#4E5A54]">Butuh bantuan terkait pesanan ini?</p>
            <a
              href={result.whatsapp_help_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[10px] bg-[#15803D] hover:bg-[#166534] text-white text-[13px] font-semibold transition"
            >
              <span>Hubungi Admin via WhatsApp</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
