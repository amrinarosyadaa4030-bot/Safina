import { useState, type FormEvent } from 'react';
import { Lock, X, ShieldCheck } from 'lucide-react';
import { formatRupiah } from '../utils/formatters';

interface PinVerificationModalProps {
  open: boolean;
  title: string;
  recipientLabel: string;
  totalAmount: number;
  akad: string;
  otpRequired: boolean;
  onClose: () => void;
  onConfirm: (pin: string, otpCode?: string) => Promise<void>;
}

export function PinVerificationModal({
  open,
  title,
  recipientLabel,
  totalAmount,
  akad,
  otpRequired,
  onClose,
  onConfirm,
}: PinVerificationModalProps) {
  const [pin, setPin] = useState('');
  const [otp, setOtp] = useState('482910');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^\d{6}$/.test(pin)) {
      setError('Masukkan tepat 6 digit PIN transaksi Anda.');
      return;
    }
    if (otpRequired && !/^\d{6}$/.test(otp)) {
      setError('Masukkan 6 digit kode OTP verifikasi.');
      return;
    }
    setLoading(true);
    try {
      await onConfirm(pin, otpRequired ? otp : undefined);
      setPin('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verifikasi gagal.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D211A]/55 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
    >
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#DCE6E0] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#EFF5F2] text-[#0D4A36] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 id="pin-modal-title" className="font-display text-lg font-bold text-[#10231C]">
                Verifikasi PIN Transaksi
              </h3>
              <p className="text-xs text-[#546E63]">Keamanan Transaksi 6 Digit · Mode Demo</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup verifikasi PIN"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#546E63] hover:bg-[#EFF5F2] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5 rounded-xl bg-[#F7FAF8] border border-[#E2EBE6] p-4 space-y-2 text-sm">
          <div className="flex justify-between gap-3">
            <span className="text-[#546E63]">Transaksi</span>
            <span className="font-semibold text-[#10231C] text-right">{title}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-[#546E63]">Tujuan</span>
            <span className="font-medium text-[#10231C] text-right">{recipientLabel}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-[#546E63]">Akad</span>
            <span className="font-medium text-[#0D4A36] text-right">{akad}</span>
          </div>
          <div className="pt-2 border-t border-[#E2EBE6] flex justify-between items-center gap-3">
            <span className="text-[#546E63]">Total Pembayaran</span>
            <span className="font-mono-num text-base font-bold text-[#0D4A36]">
              {formatRupiah(totalAmount)}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="trx-pin-input" className="block text-sm font-medium text-[#10231C] mb-1.5">
              PIN Transaksi (6 Digit)
            </label>
            <input
              id="trx-pin-input"
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value.replace(/\D/g, '').slice(0, 6));
                if (error) setError(null);
              }}
              placeholder="••••••"
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl border border-[#CEDBD4] text-center font-mono-num text-xl tracking-[0.45em] focus:outline-none focus:ring-2 focus:ring-[#0D4A36]/25 focus:border-[#0D4A36]"
              autoFocus
            />
            <div className="mt-1.5 flex items-center justify-between text-xs text-[#546E63]">
              <span>PIN demo bawaan: <strong className="font-mono-num text-[#0D4A36]">123456</strong></span>
              <button
                type="button"
                onClick={() => setPin('123456')}
                className="text-[#0D4A36] font-semibold hover:underline cursor-pointer"
              >
                Isi PIN Demo
              </button>
            </div>
          </div>

          {otpRequired && (
            <div>
              <label htmlFor="trx-otp-input" className="block text-sm font-medium text-[#10231C] mb-1.5">
                Verifikasi OTP Keamanan (Simulasi)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="trx-otp-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] font-mono-num text-sm tracking-widest focus:outline-none focus:border-[#0D4A36]"
                />
                <button
                  type="button"
                  onClick={() => setOtp(String(Math.floor(100000 + Math.random() * 900000)))}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] text-xs font-medium text-[#0D4A36] hover:bg-[#EFF5F2] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Kirim Ulang OTP
                </button>
              </div>
            </div>
          )}

          {error && (
            <div role="alert" className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 text-xs text-[#B91C1C]">
              {error}
            </div>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl border border-[#CEDBD4] text-sm font-medium text-[#10231C] hover:bg-[#F7FAF8] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0D4A36] hover:bg-[#093828] disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{loading ? 'Memproses...' : 'Konfirmasi'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
