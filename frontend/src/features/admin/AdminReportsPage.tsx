import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { Bar, BarChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '@/lib/api';
import { formatRupiah } from '@/lib/format';
import type { ApiResponse, SalesReportData } from '@/types';

export function AdminReportsPage() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [source, setSource] = useState('all');
  const [exporting, setExporting] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-sales-report', startDate, endDate, source],
    queryFn: async () => {
      const res = await api.get<ApiResponse<SalesReportData>>('/admin/reports/sales', {
        params: {
          start_date: startDate || undefined,
          end_date: endDate || undefined,
          source: source !== 'all' ? source : undefined,
        },
      });
      return res.data.data;
    },
  });

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const res = await api.get('/admin/reports/sales/export', {
        params: {
          start_date: startDate || undefined,
          end_date: endDate || undefined,
          source: source !== 'all' ? source : undefined,
        },
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `trustapp-laporan-penjualan.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.02em] text-[#141917]">
            Laporan Penjualan
          </h1>
          <p className="text-[13px] text-[#4E5A54]">
            Rekap omzet, estimasi profit, performa produk, dan ekspor CSV siap audit.
          </p>
        </div>

        <div className="flex flex-wrap xl:flex-nowrap items-center gap-2 shrink-0">
          <input
            type="date"
            aria-label="Tanggal mulai"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="h-10 px-2.5 rounded-[10px] bg-white border border-[#DFDDD4] text-xs font-semibold"
          />
          <input
            type="date"
            aria-label="Tanggal selesai"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="h-10 px-2.5 rounded-[10px] bg-white border border-[#DFDDD4] text-xs font-semibold"
          />
          <select
            aria-label="Sumber transaksi"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            className="h-10 px-3 rounded-[10px] bg-white border border-[#DFDDD4] text-xs font-semibold"
          >
            <option value="all">Sumber: Semua</option>
            <option value="web">Web Storefront</option>
            <option value="pos_manual">POS Manual</option>
          </select>
          <button
            type="button"
            disabled={exporting}
            onClick={handleExportCsv}
            className="h-10 px-4 rounded-[10px] bg-[#111D18] hover:bg-[#1b2e26] text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>{exporting ? 'Mengunduh...' : 'Ekspor CSV'}</span>
          </button>
        </div>
      </div>

      {isLoading || !data ? (
        <div className="h-64 bg-white border border-[#DFDDD4] rounded-[14px] animate-pulse" />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-white border border-[#DFDDD4] rounded-[14px] p-5 space-y-1.5">
              <p className="text-[13px] font-medium text-[#4E5A54]">Total Omzet (Selesai)</p>
              <p className="font-mono-num font-bold text-2xl text-[#0F766E]">
                {formatRupiah(data.summary.total_revenue)}
              </p>
              <p className="text-xs text-[#6C7772]">Tidak termasuk order dibatalkan</p>
            </div>

            <div className="bg-white border border-[#DFDDD4] rounded-[14px] p-5 space-y-1.5">
              <p className="text-[13px] font-medium text-[#4E5A54]">Estimasi Profit Bersih</p>
              <p className="font-mono-num font-bold text-2xl text-[#15803D]">
                {formatRupiah(data.summary.estimated_profit)}
              </p>
              <p className="text-xs text-[#6C7772]">
                Margin rata-rata {data.summary.margin_percentage}%
              </p>
            </div>

            <div className="bg-white border border-[#DFDDD4] rounded-[14px] p-5 space-y-1.5">
              <p className="text-[13px] font-medium text-[#4E5A54]">Total Transaksi Selesai</p>
              <p className="font-mono-num font-bold text-2xl text-[#141917]">
                {data.summary.total_orders}
              </p>
              <p className="text-xs text-[#6C7772]">
                Web: {data.summary.web_orders} · POS Manual: {data.summary.pos_orders}
              </p>
            </div>

            <div className="bg-white border border-[#DFDDD4] rounded-[14px] p-5 space-y-1.5">
              <p className="text-[13px] font-medium text-[#4E5A54]">Rata-rata Nilai Order</p>
              <p className="font-mono-num font-bold text-2xl text-[#141917]">
                {formatRupiah(data.summary.average_order_value)}
              </p>
              <p className="text-xs text-[#6C7772]">Per transaksi selesai</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 bg-white border border-[#DFDDD4] rounded-[14px] p-5 sm:p-6 space-y-4">
              <h2 className="font-bold text-base text-[#141917]">
                Perbandingan Omzet Web vs POS Manual
              </h2>
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.daily_breakdown}>
                    <XAxis dataKey="label" tick={{ fill: '#4E5A54', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis
                      tick={{ fill: '#6C7772', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`}
                    />
                    <Tooltip
                      formatter={(value) => formatRupiah(Number(value))}
                      contentStyle={{ borderRadius: 10, borderColor: '#DFDDD4', fontSize: 12 }}
                    />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="web_revenue" name="Web Storefront" fill="#FFBB00" radius={[4, 4, 0, 0]} maxBarSize={32} />
                    <Bar dataKey="pos_revenue" name="POS Manual" fill="#282828" radius={[4, 4, 0, 0]} maxBarSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white border border-[#DFDDD4] rounded-[14px] p-5 sm:p-6 space-y-4">
              <h2 className="font-bold text-base text-[#141917]">Metode Pembayaran</h2>
              <div className="space-y-4">
                {data.payment_breakdown.map((pm, idx) => (
                  <div key={pm.name} className="space-y-1.5">
                    <div className="flex justify-between text-[13px]">
                      <span className="font-semibold text-[#141917]">
                        {pm.name} ({pm.percentage}%)
                      </span>
                      <span className="font-mono-num font-bold text-[#0F766E]">
                        {formatRupiah(pm.revenue)}
                      </span>
                    </div>
                    <div className="h-2 rounded bg-[#EDEBE4] overflow-hidden">
                      <div
                        className="h-full rounded"
                        style={{
                          width: `${Math.min(100, pm.percentage)}%`,
                          backgroundColor: idx === 0 ? '#FFBB00' : idx === 1 ? '#282828' : '#777777',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#DFDDD4] rounded-[14px] p-5 sm:p-6 space-y-4 overflow-x-auto">
            <h2 className="font-bold text-base text-[#141917]">Rincian Penjualan per Produk & Varian</h2>
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-[#F6F5F1] text-[11px] font-bold uppercase text-[#6C7772]">
                  <th className="py-2.5 px-3 rounded-l-[8px]">Produk & Varian</th>
                  <th className="py-2.5 px-3 text-right">Terjual</th>
                  <th className="py-2.5 px-3 text-right">Omzet</th>
                  <th className="py-2.5 px-3 text-right rounded-r-[8px]">Estimasi Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDEBE4] text-[13px]">
                {data.top_products.map((row) => (
                  <tr key={row.label}>
                    <td className="py-3 px-3 font-semibold text-[#141917]">{row.label}</td>
                    <td className="py-3 px-3 text-right font-mono-num font-bold">{row.qty}</td>
                    <td className="py-3 px-3 text-right font-mono-num font-bold text-[#141917]">
                      {formatRupiah(row.revenue)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono-num font-bold text-[#15803D]">
                      {formatRupiah(row.profit)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
