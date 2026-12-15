import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api, extractApiError } from '@/lib/api';
import type { ApiResponse, StoreInfo } from '@/types';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter.').max(100),
  email: z.string().trim().email('Masukkan format email aktif yang valid.'),
  phone: z
    .string()
    .trim()
    .min(9, 'Nomor HP/WhatsApp minimal 9 digit.')
    .regex(/^(08|628|\+628)[0-9\-\s]{7,16}$/, 'Gunakan nomor HP Indonesia yang valid.'),
  subject: z.string().trim().min(3, 'Subjek minimal 3 karakter.').max(150),
  message: z.string().trim().min(10, 'Pesan minimal 10 karakter.').max(2000),
});

type ContactFormValues = z.infer<typeof contactSchema>;

const REAL_FAQS = [
  {
    q: 'Kenapa di TrustApp tidak perlu login untuk memesan?',
    a: 'Agar proses pesan lebih cepat. Cukup isi email aktif dan nomor HP/WhatsApp aktif, lalu sistem langsung menerbitkan Kode Order.',
  },
  {
    q: 'Bagaimana cara cek status pesanan jika lupa Kode Order?',
    a: 'Kode Order otomatis tercantum pada riwayat pesan WhatsApp saat Anda mengklik konfirmasi pesanan, atau hubungi admin dengan email Anda.',
  },
  {
    q: 'Apa bedanya paket Sharing dan Private?',
    a: 'Paket Private menggunakan akun khusus pribadi Anda, sedangkan Sharing lebih hemat dengan ketentuan perangkat sesuai deskripsi produk.',
  },
];

export function ContactPage() {
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data: store } = useQuery({
    queryKey: ['public-store-info'],
    queryFn: async () => {
      const res = await api.get<ApiResponse<{ store: StoreInfo }>>('/public/home');
      return res.data.data.store;
    },
    staleTime: 60_000,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const sendContact = useMutation({
    mutationFn: async (values: ContactFormValues) => {
      const res = await api.post<ApiResponse<null>>('/public/contact', values);
      return res.data.message;
    },
    onSuccess: (msg) => {
      setSuccessMsg(msg);
      setErrorMsg(null);
      reset();
    },
    onError: (err) => {
      setSuccessMsg(null);
      setErrorMsg(extractApiError(err, 'Gagal mengirim pesan.'));
    },
  });

  return (
    <section className="max-w-[1240px] mx-auto px-5 sm:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Channels & Real FAQ */}
        <div className="lg:col-span-6 space-y-7">
          <div className="space-y-2">
            <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-[-0.02em] text-[#141917]">
              Hubungi TrustApp
            </h1>
            <p className="text-[15px] leading-relaxed text-[#4E5A54]">
              Ada pertanyaan soal paket durasi, kendala aktivasi, atau status pesanan? Tim kami siap
              membantu setiap hari.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white border border-[#DFDDD4] rounded-[14px] p-5 space-y-1.5">
              <p className="text-xs font-semibold text-[#6C7772]">WhatsApp Admin</p>
              <a
                href={`https://wa.me/${store?.whatsapp_number ?? '6281200000000'}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block font-mono-num font-bold text-base text-[#15803D] hover:underline"
              >
                {store?.whatsapp_number ?? '6281200000000'}
              </a>
              <p className="text-xs text-[#4E5A54]">Respon tercepat untuk konfirmasi order</p>
            </div>

            <div className="bg-white border border-[#DFDDD4] rounded-[14px] p-5 space-y-1.5">
              <p className="text-xs font-semibold text-[#6C7772]">Email Resmi</p>
              <a
                href={`mailto:${store?.email ?? 'support@trustapp.id'}`}
                className="block font-mono-num font-bold text-base text-[#0F766E] hover:underline"
              >
                {store?.email ?? 'support@trustapp.id'}
              </a>
              <p className="text-xs text-[#4E5A54]">{store?.operating_hours ?? '08.00 - 22.00 WIB'}</p>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="font-display font-semibold text-xl text-[#141917]">Pertanyaan Umum</h2>
            <div className="space-y-3">
              {REAL_FAQS.map((item) => (
                <details
                  key={item.q}
                  open
                  className="bg-white border border-[#DFDDD4] rounded-[12px] p-4 space-y-1.5"
                >
                  <summary className="font-bold text-sm text-[#141917] list-none">
                    {item.q}
                  </summary>
                  <p className="text-[13px] leading-relaxed text-[#4E5A54] pt-1">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Contact Form */}
        <div className="lg:col-span-6">
          <form
            onSubmit={handleSubmit((vals) => sendContact.mutate(vals))}
            className="bg-white border border-[#DFDDD4] rounded-[16px] p-6 sm:p-8 space-y-4"
            noValidate
          >
            <div className="space-y-1">
              <h2 className="font-display font-bold text-2xl text-[#141917]">
                Kirim Pesan ke Admin
              </h2>
              <p className="text-[13px] text-[#4E5A54]">
                Pesan Anda akan langsung masuk ke Dashboard Admin TrustApp.
              </p>
            </div>

            {successMsg && (
              <div role="status" className="p-3.5 rounded-[10px] bg-[#DCFCE7] text-[#15803D] text-sm font-medium">
                {successMsg}
              </div>
            )}
            {errorMsg && (
              <div role="alert" className="p-3.5 rounded-[10px] bg-[#FEE2E2] text-[#B91C1C] text-sm font-medium">
                {errorMsg}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="c-name" className="block text-[13px] font-semibold">Nama Lengkap *</label>
              <input
                id="c-name"
                type="text"
                placeholder="Masukkan nama Anda"
                {...register('name')}
                className="w-full h-11 px-3.5 rounded-[10px] bg-[#F6F5F1] border border-[#C6C3B8] text-sm"
              />
              {errors.name && <p className="text-xs text-[#B91C1C]">{errors.name.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="c-email" className="block text-[13px] font-semibold">Email Aktif *</label>
                <input
                  id="c-email"
                  type="email"
                  placeholder="contoh: budi@gmail.com"
                  {...register('email')}
                  className="w-full h-11 px-3.5 rounded-[10px] bg-[#F6F5F1] border border-[#C6C3B8] text-sm"
                />
                {errors.email && <p className="text-xs text-[#B91C1C]">{errors.email.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="c-phone" className="block text-[13px] font-semibold">Nomor HP / WA *</label>
                <input
                  id="c-phone"
                  type="tel"
                  placeholder="0812xxxxxxxx"
                  {...register('phone')}
                  className="w-full h-11 px-3.5 rounded-[10px] bg-[#F6F5F1] border border-[#C6C3B8] text-sm"
                />
                {errors.phone && <p className="text-xs text-[#B91C1C]">{errors.phone.message}</p>}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="c-subject" className="block text-[13px] font-semibold">Subjek *</label>
              <input
                id="c-subject"
                type="text"
                placeholder="Mis. Tanya ketersediaan Canva Pro 1 Tahun"
                {...register('subject')}
                className="w-full h-11 px-3.5 rounded-[10px] bg-[#F6F5F1] border border-[#C6C3B8] text-sm"
              />
              {errors.subject && <p className="text-xs text-[#B91C1C]">{errors.subject.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="c-msg" className="block text-[13px] font-semibold">Pesan *</label>
              <textarea
                id="c-msg"
                rows={4}
                placeholder="Tulis pertanyaan atau sertakan Kode Order jika terkait pesanan..."
                {...register('message')}
                className="w-full p-3.5 rounded-[10px] bg-[#F6F5F1] border border-[#C6C3B8] text-sm"
              />
              {errors.message && <p className="text-xs text-[#B91C1C]">{errors.message.message}</p>}
            </div>

            <button
              type="submit"
              disabled={sendContact.isPending}
              className="w-full py-3.5 px-5 rounded-[10px] bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-60 text-white text-sm font-semibold transition"
            >
              {sendContact.isPending ? 'Mengirim Pesan...' : 'Kirim Pesan Sekarang'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
