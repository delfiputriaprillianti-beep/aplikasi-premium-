import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, extractApiError } from '@/lib/api';
import { formatDateTimeId } from '@/lib/format';
import type { ApiResponse, ContactMessageItem, PaymentMethod } from '@/types';

export function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const [storeName, setStoreName] = useState('TrustApp');
  const [waNumber, setWaNumber] = useState('');
  const [storeEmail, setStoreEmail] = useState('');
  const [hours, setHours] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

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
        <div className="lg:col-span-5 bg-white border border-[#DFDDD4] rounded-[14px] p-6 space-y-4">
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
                placeholder="6281200000000"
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
              className="w-full py-3 rounded-[10px] bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold"
            >
              {saveSettings.isPending ? 'Menyimpan...' : 'Simpan Pengaturan'}
            </button>
          </div>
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
