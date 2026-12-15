import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { MessageSquare, Search, Send } from 'lucide-react';
import { api, extractApiError } from '@/lib/api';
import { formatDateTimeId } from '@/lib/format';
import type { ApiResponse } from '@/types';

export interface WhatsappChatThread {
  phone: string;
  customer_name: string;
  last_message: string;
  last_direction: 'incoming' | 'outgoing';
  last_sent_at: string;
  unread_count: number;
}

export interface WhatsappChatMessage {
  id: number;
  direction: 'incoming' | 'outgoing';
  message: string;
  is_read: boolean;
  sent_at: string;
  customer_name?: string | null;
}

export function AdminWhatsappInboxPage() {
  const queryClient = useQueryClient();
  const [selectedPhone, setSelectedPhone] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [replyText, setReplyText] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const { data: chatsPayload, isLoading: loadingChats } = useQuery({
    queryKey: ['admin-whatsapp-chats'],
    queryFn: async () => {
      const res = await api.get<ApiResponse<{ total_unread: number; threads: WhatsappChatThread[] }>>(
        '/admin/whatsapp/chats'
      );
      return res.data.data;
    },
    refetchInterval: 4000,
  });

  const threads = useMemo(() => {
    const list = chatsPayload?.threads ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (t) => t.customer_name.toLowerCase().includes(q) || t.phone.toLowerCase().includes(q)
    );
  }, [chatsPayload, search]);

  useEffect(() => {
    if (!selectedPhone && threads.length > 0) {
      setSelectedPhone(threads[0].phone);
    }
  }, [selectedPhone, threads]);

  const activeThread = threads.find((t) => t.phone === selectedPhone) ?? null;

  const { data: messages = [], isLoading: loadingMessages } = useQuery({
    queryKey: ['admin-whatsapp-messages', selectedPhone],
    enabled: Boolean(selectedPhone),
    queryFn: async () => {
      const res = await api.get<ApiResponse<WhatsappChatMessage[]>>(
        `/admin/whatsapp/chats/${selectedPhone}`
      );
      void queryClient.invalidateQueries({ queryKey: ['admin-whatsapp-chats'] });
      return res.data.data;
    },
    refetchInterval: 3000,
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, selectedPhone]);

  const sendReply = useMutation({
    mutationFn: async () => {
      if (!selectedPhone || !replyText.trim()) return;
      await api.post(`/admin/whatsapp/chats/${selectedPhone}/reply`, {
        message: replyText.trim(),
      });
    },
    onSuccess: () => {
      setReplyText('');
      setErrorMsg(null);
      void queryClient.invalidateQueries({ queryKey: ['admin-whatsapp-messages', selectedPhone] });
      void queryClient.invalidateQueries({ queryKey: ['admin-whatsapp-chats'] });
    },
    onError: (err) => {
      setErrorMsg(extractApiError(err, 'Gagal mengirim balasan WhatsApp.'));
    },
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.02em] text-[#141917]">
            Chat WhatsApp Pelanggan
          </h1>
          <p className="text-[13px] text-[#4E5A54]">
            Pesan WhatsApp masuk dari pelanggan tampil otomatis dan bisa dibalas langsung dari dashboard.
          </p>
        </div>
        <Link
          to="/admin/pengaturan"
          className="self-start sm:self-auto px-4 py-2 rounded-[4px] border border-[#DFDDD4] bg-white hover:bg-[#F7F7F7] text-xs font-bold text-[#141917]"
        >
          Pengaturan Koneksi QR WA
        </Link>
      </div>

      {errorMsg && (
        <div role="alert" className="p-3 rounded-[8px] bg-[#FEE2E2] text-[#B91C1C] text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#DFDDD4] rounded-[14px] overflow-hidden min-h-[540px]">
        {/* Left Thread List */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#DFDDD4] flex flex-col">
          <div className="p-3.5 border-b border-[#EDEBE4]">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6C7772] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama atau nomor WA..."
                className="w-full h-9 pl-9 pr-3 rounded-[8px] bg-[#F6F5F1] text-xs text-[#141917] focus:outline-none focus:ring-1 focus:ring-[#FFBB00]"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#EDEBE4] max-h-[480px]">
            {loadingChats ? (
              <p className="p-5 text-xs text-[#6C7772] text-center">Memuat percakapan...</p>
            ) : threads.length === 0 ? (
              <div className="p-6 text-center space-y-2">
                <MessageSquare className="w-8 h-8 text-[#C6C3B8] mx-auto" />
                <p className="text-xs font-semibold text-[#4E5A54]">Belum ada chat WhatsApp masuk.</p>
                <p className="text-[11px] text-[#6C7772]">
                  Saat pelanggan mengirim pesan ke WhatsApp admin yang tertaut, percakapan akan muncul di sini.
                </p>
              </div>
            ) : (
              threads.map((thread) => {
                const isSelected = thread.phone === selectedPhone;
                return (
                  <button
                    key={thread.phone}
                    type="button"
                    onClick={() => setSelectedPhone(thread.phone)}
                    className={`w-full text-left p-3.5 transition flex items-start justify-between gap-2 ${
                      isSelected ? 'bg-[#FFFBEB]' : 'hover:bg-[#F6F5F1]/70'
                    }`}
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-sm font-bold text-[#141917] truncate">{thread.customer_name}</p>
                      <p className="font-mono-num text-[11px] text-[#6C7772]">+{thread.phone}</p>
                      <p className="text-xs text-[#4E5A54] truncate">
                        {thread.last_direction === 'outgoing' ? 'Anda: ' : ''}
                        {thread.last_message}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="text-[10px] text-[#6C7772] font-mono-num">
                        {formatDateTimeId(thread.last_sent_at).split(',')[1]?.trim() || ''}
                      </span>
                      {thread.unread_count > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-[#FFBB00] text-[#111111] text-[10px] font-bold">
                          {thread.unread_count}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Conversation Panel */}
        <div className="lg:col-span-8 flex flex-col bg-[#F7F7F7]">
          {!selectedPhone ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-2">
              <MessageSquare className="w-10 h-10 text-[#C6C3B8]" />
              <p className="text-sm font-semibold text-[#4E5A54]">Pilih percakapan di sebelah kiri</p>
              <p className="text-xs text-[#6C7772]">Semua pesan WhatsApp pelanggan yang masuk akan tampil di sini.</p>
            </div>
          ) : (
            <>
              <div className="px-5 py-3.5 bg-white border-b border-[#DFDDD4] flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-[#141917]">
                    {activeThread?.customer_name || `+${selectedPhone}`}
                  </p>
                  <p className="font-mono-num text-xs text-[#6C7772]">+{selectedPhone}</p>
                </div>
              </div>

              <div className="flex-1 p-4 sm:p-5 space-y-3 overflow-y-auto max-h-[400px]">
                {loadingMessages ? (
                  <p className="text-xs text-[#6C7772] text-center py-6">Memuat riwayat pesan...</p>
                ) : (
                  messages.map((m) => {
                    const isOut = m.direction === 'outgoing';
                    return (
                      <div key={m.id} className={`flex ${isOut ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[80%] rounded-[10px] px-3.5 py-2.5 text-sm space-y-1 shadow-xs ${
                            isOut
                              ? 'bg-[#141917] text-white'
                              : 'bg-white border border-[#DFDDD4] text-[#141917]'
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words leading-relaxed">{m.message}</p>
                          <p
                            className={`text-[10px] font-mono-num text-right ${
                              isOut ? 'text-white/60' : 'text-[#6C7772]'
                            }`}
                          >
                            {formatDateTimeId(m.sent_at)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendReply.mutate();
                }}
                className="p-3.5 bg-white border-t border-[#DFDDD4] flex items-center gap-2.5"
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Tulis balasan WhatsApp..."
                  className="flex-1 h-10 px-3.5 rounded-[8px] border border-[#C6C3B8] text-sm focus:outline-none focus:border-[#141917]"
                />
                <button
                  type="submit"
                  disabled={sendReply.isPending || !replyText.trim()}
                  className="inline-flex items-center gap-1.5 h-10 px-4 rounded-[4px] bg-[#FFBB00] hover:bg-[#111111] text-[#111111] hover:text-[#FFBB00] disabled:opacity-50 text-xs font-bold transition"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{sendReply.isPending ? 'Mengirim...' : 'Kirim'}</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
