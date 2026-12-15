import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ExternalLink, Search } from 'lucide-react';
import { api, extractApiError } from '@/lib/api';
import { formatDateTimeId, formatRupiah, getStatusBadgeStyle } from '@/lib/format';
import type { AdminOrder, ApiResponse } from '@/types';

const STATUS_OPTIONS = [
  { value: 'pending_payment', label: 'Menunggu Bayar' },
  { value: 'waiting_verification', label: 'Menunggu Verifikasi' },
  { value: 'processing', label: 'Sedang Diproses' },
  { value: 'completed', label: 'Selesai' },
  { value: 'cancelled', label: 'Dibatalkan' },
];

export function AdminTransactionsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [editStatus, setEditStatus] = useState('processing');
  const [editNote, setEditNote] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['admin-transactions', search, statusFilter, sourceFilter],
    queryFn: async () => {
      const res = await api.get<ApiResponse<AdminOrder[]>>('/admin/transactions', {
        params: {
          search: search.trim() || undefined,
          status: statusFilter !== 'all' ? statusFilter : undefined,
          source: sourceFilter !== 'all' ? sourceFilter : undefined,
        },
      });
      return res.data.data;
    },
  });

  const selectedOrder = orders.find((o) => o.id === selectedId) ?? orders[0] ?? null;

  useEffect(() => {
    if (selectedOrder) {
      setSelectedId(selectedOrder.id);
      setEditStatus(selectedOrder.status);
      setEditNote(selectedOrder.admin_note ?? '');
    }
  }, [selectedOrder?.id]);

  const updateOrder = useMutation({
    mutationFn: async () => {
      if (!selectedOrder) return null;
      const res = await api.patch<ApiResponse<AdminOrder>>(
        `/admin/transactions/${selectedOrder.id}/status`,
        { status: editStatus, admin_note: editNote }
      );
      return res.data.data;
    },
    onSuccess: () => {
      setFeedback('Status transaksi berhasil diperbarui.');
      setTimeout(() => setFeedback(null), 3000);
      void queryClient.invalidateQueries({ queryKey: ['admin-transactions'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
    },
    onError: (err) => {
      setFeedback(extractApiError(err, 'Gagal memperbarui status.'));
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.02em] text-[#141917]">
            Pencatatan Transaksi
          </h1>
          <p className="text-[13px] text-[#4E5A54]">
            Verifikasi pembayaran pesanan web, ubah status progres, dan pantau transaksi POS manual.
          </p>
        </div>
        <Link
          to="/admin/pos"
          className="self-start sm:self-auto px-4 py-2.5 rounded-[4px] bg-[#FFBB00] hover:bg-[#111111] text-[#111111] hover:text-[#FFBB00] text-[13px] font-bold transition"
        >
          + Input Kasir POS
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-sm">
          <Search className="w-4 h-4 text-[#6C7772] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari Kode Order, email, atau nomor HP..."
            className="w-full h-10 pl-10 pr-4 rounded-[10px] bg-white border border-[#C6C3B8] text-[13px]"
          />
        </div>

        <select
          aria-label="Filter status transaksi"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 px-3.5 rounded-[10px] bg-white border border-[#DFDDD4] text-[13px] font-semibold"
        >
          <option value="all">Status: Semua</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>

        <select
          aria-label="Filter sumber transaksi"
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="h-10 px-3.5 rounded-[10px] bg-white border border-[#DFDDD4] text-[13px] font-semibold"
        >
          <option value="all">Sumber: Web & POS</option>
          <option value="web">Web Storefront</option>
          <option value="pos_manual">POS Manual</option>
        </select>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Orders Table */}
        <div className="xl:col-span-7 bg-white border border-[#DFDDD4] rounded-[14px] p-4 sm:p-5 overflow-x-auto">
          {isLoading ? (
            <div className="py-10 text-center text-sm text-[#6C7772]">Memuat transaksi...</div>
          ) : orders.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#6C7772]">Tidak ada transaksi sesuai filter.</div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[580px]">
              <thead>
                <tr className="bg-[#F6F5F1] text-[11px] font-bold uppercase text-[#6C7772]">
                  <th className="py-2.5 px-3 rounded-l-[8px]">Kode Order</th>
                  <th className="py-2.5 px-3">Item</th>
                  <th className="py-2.5 px-3 text-right">Total</th>
                  <th className="py-2.5 px-3">Sumber</th>
                  <th className="py-2.5 px-3 rounded-r-[8px]">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDEBE4] text-[13px]">
                {orders.map((order) => {
                  const active = selectedOrder?.id === order.id;
                  return (
                    <tr
                      key={order.id}
                      onClick={() => {
                        setSelectedId(order.id);
                        setEditStatus(order.status);
                        setEditNote(order.admin_note ?? '');
                      }}
                      className={`cursor-pointer transition ${
                        active ? 'bg-[#E6F4F1]' : 'hover:bg-[#F6F5F1]/60'
                      }`}
                    >
                      <td className="py-3.5 px-3 font-mono-num font-bold text-[#141917]">
                        {order.order_code}
                      </td>
                      <td className="py-3.5 px-3 font-medium text-[#141917]">
                        {order.items[0]?.product_name} · {order.items[0]?.variant_name}
                        {order.items.length > 1 ? ` +${order.items.length - 1}` : ''}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono-num font-bold text-[#0F766E]">
                        {formatRupiah(order.grand_total)}
                      </td>
                      <td className="py-3.5 px-3 text-xs text-[#4E5A54]">
                        {order.source === 'pos_manual' ? 'POS' : 'Web'}
                      </td>
                      <td className="py-3.5 px-3">
                        <span className={`inline-block px-2.5 py-1 rounded-[6px] text-xs font-semibold ${getStatusBadgeStyle(order.status)}`}>
                          {order.status_label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Right: Selected Order Detail & Status Update Panel */}
        <div className="xl:col-span-5 bg-white border border-[#DFDDD4] rounded-[14px] p-5 sm:p-6 space-y-4">
          {!selectedOrder ? (
            <p className="text-sm text-[#6C7772] text-center py-8">Pilih salah satu transaksi untuk melihat detail.</p>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-bold text-lg text-[#141917]">Detail Transaksi</h2>
                <span className={`px-2.5 py-1 rounded-[6px] text-xs font-semibold ${getStatusBadgeStyle(selectedOrder.status)}`}>
                  {selectedOrder.status_label}
                </span>
              </div>

              <div className="bg-[#111111] text-white rounded-[5px] p-3.5 border-l-4 border-[#FFBB00] space-y-1">
                <p className="font-mono-num text-[10px] text-white/60">
                  KODE ORDER · {selectedOrder.source === 'pos_manual' ? 'POS MANUAL' : 'WEB STOREFRONT'}
                </p>
                <p className="font-mono-num font-bold text-lg text-[#FFBB00]">
                  {selectedOrder.order_code}
                </p>
              </div>

              <dl className="space-y-2 text-xs">
                <div className="flex justify-between gap-3">
                  <dt className="text-[#6C7772]">Email Pelanggan</dt>
                  <dd className="font-semibold text-[#141917] text-right">{selectedOrder.customer_email}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#6C7772]">Nomor HP / WA</dt>
                  <dd className="font-mono-num font-semibold text-[#141917]">{selectedOrder.customer_phone}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#6C7772]">Metode Bayar</dt>
                  <dd className="font-semibold text-[#141917]">{selectedOrder.payment_method_name}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#6C7772]">Waktu Order</dt>
                  <dd className="font-mono-num text-[#4E5A54]">{formatDateTimeId(selectedOrder.created_at)}</dd>
                </div>
                <div className="flex justify-between gap-3 pt-1 border-t border-[#EDEBE4]">
                  <dt className="font-semibold text-[#4E5A54]">Total Tagihan</dt>
                  <dd className="font-mono-num font-bold text-sm text-[#0F766E]">
                    {formatRupiah(selectedOrder.grand_total)}
                  </dd>
                </div>
              </dl>

              <div className="bg-[#F6F5F1] rounded-[10px] p-3 space-y-1.5">
                <p className="text-[11px] font-bold uppercase text-[#6C7772]">Rincian Item</p>
                {selectedOrder.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-xs">
                    <span className="font-medium text-[#141917]">
                      {item.product_name} ({item.variant_name}) x{item.quantity}
                    </span>
                    <span className="font-mono-num font-bold">{formatRupiah(item.line_total)}</span>
                  </div>
                ))}
              </div>

              {feedback && (
                <div role="status" className="p-3 rounded-[8px] bg-[#DCFCE7] text-[#15803D] text-xs font-semibold">
                  {feedback}
                </div>
              )}

              <div className="pt-2 border-t border-[#DFDDD4] space-y-3">
                <div className="space-y-1.5">
                  <label htmlFor="tx-status" className="block text-xs font-bold text-[#141917]">
                    Perbarui Status Pesanan
                  </label>
                  <select
                    id="tx-status"
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="w-full h-10 px-3 rounded-[8px] border border-[#C6C3B8] text-[13px] font-semibold bg-white"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="tx-note" className="block text-xs font-bold text-[#141917]">
                    Catatan Admin (tampil di Cek Pembelian)
                  </label>
                  <textarea
                    id="tx-note"
                    rows={3}
                    value={editNote}
                    onChange={(e) => setEditNote(e.target.value)}
                    placeholder="Contoh: Pembayaran diterima, akun sedang disiapkan..."
                    className="w-full p-3 rounded-[8px] bg-[#F6F5F1] border border-[#C6C3B8] text-xs"
                  />
                </div>

                <button
                  type="button"
                  disabled={updateOrder.isPending}
                  onClick={() => updateOrder.mutate()}
                  className="w-full py-3 px-4 rounded-[4px] bg-[#FFBB00] hover:bg-[#111111] text-[#111111] hover:text-[#FFBB00] disabled:opacity-60 text-[13px] font-bold transition"
                >
                  {updateOrder.isPending ? 'Menyimpan...' : 'Simpan Perubahan Status'}
                </button>

                <a
                  href={`https://wa.me/${selectedOrder.customer_phone}?text=${encodeURIComponent(
                    `Halo kak, update untuk pesanan TrustApp ${selectedOrder.order_code}: status saat ini ${selectedOrder.status_label}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-[10px] bg-white border border-[#15803D] text-[#15803D] hover:bg-[#DCFCE7] text-[13px] font-semibold flex items-center justify-center gap-2 transition"
                >
                  <span>Chat Pelanggan di WhatsApp</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
