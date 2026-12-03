import { useState, useRef, useEffect, type FormEvent } from 'react';
import {
  Sparkles,
  Send,
  AlertTriangle,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import type { SafinaAppState } from '../types/safina';
import { formatDateTimeId, formatRupiah } from '../utils/formatters';

interface SafinaAiViewProps {
  state: SafinaAppState;
  onSendChat: (message: string) => Promise<void>;
  onClearChat: () => Promise<void>;
  onToggleAiAccess: (enabled: boolean) => Promise<void>;
}

const SUGGESTED_QUESTIONS = [
  'Analisis pengeluaran saya bulan ini dan berikan saran penghematan.',
  'Bagaimana pembagian anggaran bulanan syariah yang ideal untuk gaji Rp3.000.000?',
  'Jelaskan perbedaan riba, gharar, maysir, israf, dan tabdzir.',
  'Apa perbedaan zakat, infak, sedekah, dan wakaf?',
  'Bagaimana cara menghindari perilaku belanja konsumtif menurut ekonomi Islam?',
];

export function SafinaAiView({
  state,
  onSendChat,
  onClearChat,
  onToggleAiAccess,
}: SafinaAiViewProps) {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.chatHistory.length]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sending) return;
    const text = input.trim();
    setInput('');
    setError(null);
    setSending(true);
    try {
      await onSendChat(text);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim pesan ke SAFINA AI.');
    } finally {
      setSending(false);
    }
  };

  const handleQuickPrompt = async (prompt: string) => {
    if (sending) return;
    setError(null);
    setSending(true);
    try {
      await onSendChat(prompt);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim pesan ke SAFINA AI.');
    } finally {
      setSending(false);
    }
  };

  const { wallet, profile } = state;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#4A7C66]">
            Asisten Keuangan Syariah Cerdas · Edukasi & Perencanaan
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#10231C]">
            SAFINA AI
          </h1>
        </div>

        <label className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white border border-[#DCE6E0] text-xs font-medium text-[#10231C] cursor-pointer">
          <input
            type="checkbox"
            checked={profile.aiFinancialAccess}
            onChange={(e) => onToggleAiAccess(e.target.checked)}
            className="w-4 h-4 accent-[#0D4A36]"
          />
          <span>Izinkan SAFINA AI baca ringkasan keuangan</span>
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Anti-Israf Analysis + Suggested Prompts */}
        <div className="lg:col-span-4 space-y-5">
          {/* Anti-Israf Monitoring Panel */}
          <div className="bg-white rounded-2xl border border-[#DCE6E0] p-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  wallet.antiIsrafTriggered
                    ? 'bg-[#FEF3C7] text-[#B45309]'
                    : 'bg-[#EAF6EE] text-[#15803D]'
                }`}
              >
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display text-sm font-bold text-[#10231C]">
                  Pemantauan Anti-Israf
                </h2>
                <p className="text-[11px] text-[#546E63]">
                  Analisis belanja nonprioritas bulanan
                </p>
              </div>
            </div>

            {wallet.antiIsrafTriggered ? (
              <div className="rounded-xl bg-[#FFFBEB] border border-[#F3D999] p-3.5 text-xs text-[#92400E] leading-relaxed">
                {wallet.antiIsrafMessage}
              </div>
            ) : (
              <div className="rounded-xl bg-[#F2F8F4] border border-[#CBE0D6] p-3.5 text-xs text-[#0D4A36] leading-relaxed">
                Pengeluaran nonprioritas Anda bulan ini masih lebih rendah dari bulan sebelumnya. Pertahankan pola belanja sesuai kebutuhan.
              </div>
            )}

            <div className="space-y-2 pt-2 border-t border-[#E6EFEA] text-xs">
              <div className="flex justify-between">
                <span className="text-[#546E63]">Nonprioritas Bulan Lalu</span>
                <span className="font-mono-num font-semibold text-[#10231C]">
                  {formatRupiah(wallet.previousMonthNonPriorityExpense)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#546E63]">Nonprioritas Bulan Ini</span>
                <span className="font-mono-num font-bold text-[#B45309]">
                  {formatRupiah(wallet.currentMonthNonPriorityExpense)}
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-[#E6EFEA] space-y-1.5 text-xs text-[#4F685D]">
              <p className="font-semibold text-[#10231C]">Saran Penghematan Praktis:</p>
              <p>• Terapkan jeda 24 jam sebelum membeli barang nonprimer.</p>
              <p>• Alokasikan minimal 20% pemasukan ke target dana darurat di awal bulan.</p>
            </div>
          </div>

          {/* Suggested Prompts */}
          <div className="bg-white rounded-2xl border border-[#DCE6E0] p-5 space-y-3">
            <h2 className="font-display text-sm font-bold text-[#10231C]">
              Rekomendasi Pertanyaan
            </h2>
            <div className="space-y-2">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={sending}
                  onClick={() => handleQuickPrompt(q)}
                  className="w-full p-3 rounded-xl border border-[#E2EBE6] hover:border-[#0D4A36] hover:bg-[#EFF5F2] text-left text-xs text-[#10231C] leading-relaxed transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Chat Window */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#DCE6E0] flex flex-col h-[620px]">
          <div className="px-5 py-4 border-b border-[#E6EFEA] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0D4A36] text-[#F6DF9F] flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-sm font-bold text-[#10231C]">
                  Asisten Keuangan Syariah SAFINA AI
                </h2>
                <p className="text-xs text-[#546E63] flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#4A7C66]" />
                  <span>Panduan edukatif ekonomi Islam & pengelolaan anggaran</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClearChat}
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#CEDBD4] hover:bg-[#EFF5F2] text-xs font-medium text-[#39554A] flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Ulangi Sesi</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#FAFDFB]">
            {state.chatHistory.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                      isUser
                        ? 'bg-[#0D4A36] text-white'
                        : 'bg-white border border-[#DCE6E0] text-[#10231C]'
                    }`}
                  >
                    <p>{msg.content}</p>
                    <p
                      className={`mt-1.5 text-[10px] ${
                        isUser ? 'text-[#CBE0D6]' : 'text-[#6B8579]'
                      }`}
                    >
                      {formatDateTimeId(msg.createdAt)}
                    </p>
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="flex justify-start">
                <div className="bg-white border border-[#DCE6E0] rounded-2xl px-4 py-3 text-xs text-[#546E63]">
                  SAFINA AI sedang menyusun jawaban syariah untuk Anda...
                </div>
              </div>
            )}

            <div ref={listEndRef} />
          </div>

          {error && (
            <div className="px-5 py-2.5 bg-[#FEF2F2] border-t border-[#FECACA] text-xs text-[#B91C1C]">
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="p-4 border-t border-[#E6EFEA] bg-white flex items-center gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanyakan seputar anggaran, riba/gharar, zakat, atau tips anti-konsumtif..."
              className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl border border-[#CEDBD4] text-sm focus:outline-none focus:border-[#0D4A36]"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#0D4A36] hover:bg-[#093828] disabled:opacity-50 text-white text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Kirim</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
