import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '@/lib/api';
import { formatDateTimeId, formatRupiah, getStatusBadgeStyle } from '@/lib/format';
import type { WhatsappChatThread } from '@/features/admin/AdminWhatsappInboxPage';
import type { ApiResponse, DashboardData } from '@/types';

export function AdminDashboardPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: async () => {
      const res = await api.get<ApiResponse<DashboardData>>('/admin/dashboard');
      return res.data.data;
    },
  });

  const { data: waChatsData } = useQuery({
    queryKey: ['admin-whatsapp-chats-dashboard'],
    queryFn: async () => {
      const res = await api.get<ApiResponse<{ total_unread: number; threads: WhatsappChatThread[] }>>(
        '/admin/whatsapp/chats'
      );
      return res.data.data;
    },
    refetchInterval: 5000,
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-9 w-64 bg-[#EDEBE4] rounded" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-white border border-[#DFDDD4] rounded-[14px]" />
          ))}
        </div>
        <div className="h-72 bg-white border border-[#DFDDD4] rounded-[14px]" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="bg-white border border-[#DFDDD4] rounded-[14px] p-8 text-center space-y-3">
        <p className="text-sm text-[#B91C1C]">Gagal memuat ringkasan dashboard.</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="px-4 py-2 rounded-[10px] bg-[#0F766E] text-white text-sm font-semibold"
        >
          Muat Ulang
        </button>
      </div>
    );
  }

  const { kpis, sales_trend, top_variants, recent_orders } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.02em] text-[#141917]">
            Dashboard Ringkasan
          </h1>
          <p className="text-[13px] text-[#4E5A54]">
            Rekap operasional real-time TrustApp POS
          </p>
        </div>
        <Link
          to="/admin/pos"
          className="self-start sm:self-auto px-4 py-2.5 rounded-[4px] bg-[#FFBB00] hover:bg-[#111111] text-[#111111] hover:text-[#FFBB00] text-[13px] font-bold transition"
        >
          + Transaksi Kasir POS
        </Link>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-[#DFDDD4] rounded-[14px] p-5 space-y-2">
          <p className="text-[13px] font-medium text-[#4E5A54]">Omzet Hari Ini</p>
          <p className="font-mono-num font-bold text-2xl text-[#111111]">
            {formatRupiah(kpis.today_revenue)}
          </p>
          <p className="text-xs text-[#6C7772]">{kpis.today_orders} transaksi selesai hari ini</p>
        </div>

        <div className="bg-white border border-[#DFDDD4] rounded-[14px] p-5 space-y-2">
          <p className="text-[13px] font-medium text-[#4E5A54]">Omzet Bulan Ini</p>
          <p className="font-mono-num font-bold text-2xl text-[#141917]">
            {formatRupiah(kpis.month_revenue)}
          </p>
          <p className="text-xs text-[#6C7772]">Status selesai bulan berjalan</p>
        </div>

        <div className="bg-white border border-[#DFDDD4] rounded-[14px] p-5 space-y-2">
          <p className="text-[13px] font-medium text-[#4E5A54]">Transaksi Selesai</p>
          <p className="font-mono-num font-bold text-2xl text-[#15803D]">{kpis.completed_total}</p>
          <p className="text-xs text-[#6C7772]">
            Web: {kpis.completed_web} · POS Manual: {kpis.completed_pos}
          </p>
        </div>

        <div className="bg-white border border-[#DFDDD4] rounded-[14px] p-5 space-y-2">
          <p className="text-[13px] font-medium text-[#4E5A54]">Menunggu Verifikasi / Proses</p>
          <p className="font-mono-num font-bold text-2xl text-[#B45309]">{kpis.pending_count}</p>
          <p className="text-xs text-[#6C7772]">Perlu ditindaklanjuti</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white border border-[#DFDDD4] rounded-[14px] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold text-base text-[#141917]">Tren Omzet 7 Hari Terakhir</h2>
            <span className="px-2.5 py-1 rounded-[6px] bg-[#EDEBE4] text-[#4E5A54] text-xs font-semibold">
              Selesai
            </span>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sales_trend} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
                <XAxis dataKey="label" tick={{ fill: '#4E5A54', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: '#6C7772', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`}
                />
                <Tooltip
                  formatter={(value) => [formatRupiah(Number(value)), 'Omzet']}
                  contentStyle={{ borderRadius: 10, borderColor: '#DFDDD4', fontSize: 12 }}
                />
                <Bar dataKey="revenue" radius={[8, 8, 0, 0]} maxBarSize={48}>
                  {sales_trend.map((entry, idx) => (
                    <Cell
                      key={entry.date}
                      fill={idx === sales_trend.length - 1 ? '#FFBB00' : '#282828'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-[#DFDDD4] rounded-[14px] p-5 sm:p-6 space-y-4">
          <h2 className="font-bold text-base text-[#141917]">Varian Terlaris</h2>
          {top_variants.length === 0 ? (
            <p className="text-sm text-[#6C7772]">Belum ada penjualan selesai.</p>
          ) : (
            <ul className="divide-y divide-[#EDEBE4]">
              {top_variants.map((item) => (
                <li key={item.label} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-[#141917] truncate">{item.label}</p>
                    <p className="text-xs text-[#6C7772]">{item.qty} terjual</p>
                  </div>
                  <span className="font-mono-num font-bold text-[13px] text-[#0F766E] shrink-0">
                    {formatRupiah(item.revenue)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white border border-[#DFDDD4] rounded-[14px] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-bold text-base text-[#141917]">Pesanan Masuk Terbaru</h2>
          <Link to="/admin/transaksi" className="text-[13px] font-semibold text-[#0F766E] hover:underline">
            Lihat semua transaksi
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[720px]">
            <thead>
              <tr className="bg-[#F6F5F1] text-[11px] font-bold uppercase text-[#6C7772]">
                <th className="py-2.5 px-3 rounded-l-[8px]">Kode Order</th>
                <th className="py-2.5 px-3">Kontak Pelanggan</th>
                <th className="py-2.5 px-3">Item & Varian</th>
                <th className="py-2.5 px-3">Sumber</th>
                <th className="py-2.5 px-3 text-right">Total</th>
                <th className="py-2.5 px-3 rounded-r-[8px]">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDEBE4] text-[13px]">
              {recent_orders.map((order) => (
                <tr key={order.id} className="hover:bg-[#F6F5F1]/60">
                  <td className="py-3 px-3 font-mono-num font-bold text-[#141917]">
                    {order.order_code}
                  </td>
                  <td className="py-3 px-3 text-[#4E5A54]">
                    <div>{order.customer_email}</div>
                    <div className="font-mono-num text-xs text-[#6C7772]">{order.customer_phone}</div>
                  </td>
                  <td className="py-3 px-3 font-medium text-[#141917]">{order.items_summary}</td>
                  <td className="py-3 px-3 text-[#4E5A54]">
                    {order.source === 'pos_manual' ? 'POS Manual' : 'Web'}
                  </td>
                  <td className="py-3 px-3 text-right font-mono-num font-bold text-[#141917]">
                    {formatRupiah(order.grand_total)}
                  </td>
                  <td className="py-3 px-3">
                    <span className={`inline-block px-2.5 py-1 rounded-[6px] text-xs font-semibold ${getStatusBadgeStyle(order.status)}`}>
                      {order.status_label}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Chat WhatsApp Masuk Terbaru */}
      <div className="bg-white border border-[#DFDDD4] rounded-[14px] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="font-bold text-base text-[#141917]">Chat WhatsApp Pelanggan Terbaru</h2>
            {(waChatsData?.total_unread ?? 0) > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-[#FFBB00] text-[#111111] text-xs font-bold">
                {waChatsData?.total_unread} belum dibaca
              </span>
            )}
          </div>
          <Link to="/admin/chat-wa" className="text-[13px] font-semibold text-[#0F766E] hover:underline">
            Buka Inbox Chat WA
          </Link>
        </div>

        {!waChatsData?.threads?.length ? (
          <p className="text-xs text-[#6C7772] py-4">
            Belum ada chat WhatsApp masuk. Pesan pelanggan ke nomor admin yang tertaut akan tampil otomatis di sini.
          </p>
        ) : (
          <div className="divide-y divide-[#EDEBE4]">
            {waChatsData.threads.slice(0, 5).map((thread) => (
              <Link
                key={thread.phone}
                to="/admin/chat-wa"
                className="py-3 flex items-center justify-between gap-3 hover:bg-[#F6F5F1]/60 px-2 rounded-[8px] transition"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-[#141917]">{thread.customer_name}</span>
                    <span className="font-mono-num text-xs text-[#6C7772]">+{thread.phone}</span>
                  </div>
                  <p className="text-xs text-[#4E5A54] truncate">{thread.last_message}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {thread.unread_count > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#FFBB00] text-[#111111] text-[10px] font-bold">
                      {thread.unread_count} baru
                    </span>
                  )}
                  <span className="font-mono-num text-[11px] text-[#6C7772]">
                    {formatDateTimeId(thread.last_sent_at)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
