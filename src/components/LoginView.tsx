import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock, ShieldCheck, ArrowRight, User } from 'lucide-react';
import { SafinaLogo } from './SafinaLogo';

interface LoginViewProps {
  onLogin: (password: string, username: string) => Promise<void>;
}

export function LoginView({ onLogin }: LoginViewProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (username.trim().length < 2) {
      setError('Silakan masukkan nama pengguna Anda (minimal 2 karakter).');
      return;
    }
    if (!password.trim()) {
      setError('Silakan masukkan kata sandi demo untuk membuka dashboard.');
      return;
    }
    setSubmitting(true);
    try {
      await onLogin(password, username.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kata sandi tidak valid.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7FAF8] flex flex-col lg:flex-row">
      {/* Left Brand Panel */}
      <div className="lg:w-[48%] bg-[#0D4A36] text-white px-6 py-10 sm:px-12 lg:px-16 lg:py-16 flex flex-col justify-between relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 85% 15%, #D4AF37 0%, transparent 42%), radial-gradient(circle at 15% 85%, #4A7C66 0%, transparent 48%)',
          }}
        />
        <div className="relative z-10">
          <SafinaLogo size="lg" inverted />
          <p className="mt-4 text-sm text-[#CBE0D6] font-medium">
            Sahabat Finansial Syariah · Mode Demonstrasi
          </p>
        </div>

        <div className="relative z-10 my-10 lg:my-0 max-w-lg">
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight text-balance">
            Kelola Keuangan, Berkah dalam Setiap Transaksi.
          </h1>
          <p className="mt-4 text-[#D6E7DF] text-base leading-relaxed">
            Satu aplikasi dompet digital syariah untuk transfer antarbank dan e-wallet, pengingat salat dan arah kiblat, pembayaran ZISWAF, perencanaan target keuangan, serta konsultasi SAFINA AI.
          </p>

          <div className="mt-8 pt-6 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-[#D6E7DF]">
            <div>
              <p className="font-semibold text-white">Prinsip Syariah Transparan</p>
              <p className="mt-1 text-xs text-[#BFD8CC]">
                Akad jelas (Wadi’ah, Wakalah, Tabarru’), bebas riba, gharar, dan maysir.
              </p>
            </div>
            <div>
              <p className="font-semibold text-white">Pengingat Anti-Israf</p>
              <p className="mt-1 text-xs text-[#BFD8CC]">
                Deteksi lonjakan belanja nonprioritas untuk mencegah perilaku konsumtif.
              </p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-[#A8C6B8]">
          Seluruh transaksi, saldo, dan lembaga penyaluran dalam tampilan ini menggunakan data simulasi demonstrasi.
        </p>
      </div>

      {/* Right Login Form Panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-10 sm:px-12">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#DCE6E0] p-7 sm:p-9 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-[#4A7C66]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Akses Terkunci · Autentikasi Sesi Demo</span>
          </div>

          <h2 className="mt-3 font-display text-2xl font-bold text-[#10231C]">
            Selamat Datang di SAFINA
          </h2>
          <p className="mt-2 text-sm text-[#4F685D] leading-relaxed">
            Sahabat Finansial Syariah, kelola keuangan dengan mudah dan berkah.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="safina-login-username"
                className="block text-sm font-medium text-[#10231C] mb-2"
              >
                Nama Pengguna
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#5D786C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="safina-login-username"
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Isi nama pengguna Anda (mis. Budi, Siti)"
                  autoComplete="name"
                  className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl border border-[#CEDBD4] bg-white text-[#10231C] text-sm focus:outline-none focus:ring-2 focus:ring-[#0D4A36]/25 focus:border-[#0D4A36]"
                />
              </div>
              <p className="mt-1.5 text-[11px] text-[#546E63]">
                Setiap nama pengguna memiliki akun, saldo, dan riwayat tersendiri (tidak saling terhubung).
              </p>
            </div>

            <div>
              <label
                htmlFor="safina-login-password"
                className="block text-sm font-medium text-[#10231C] mb-2"
              >
                Kata Sandi Akun
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#5D786C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="safina-login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Masukkan kata sandi demo"
                  autoComplete="current-password"
                  className="w-full min-h-[46px] pl-10 pr-12 py-2.5 rounded-xl border border-[#CEDBD4] bg-white text-[#10231C] text-sm focus:outline-none focus:ring-2 focus:ring-[#0D4A36]/25 focus:border-[#0D4A36]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-lg text-[#5D786C] hover:text-[#0D4A36] hover:bg-[#EFF5F2] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-sm text-[#B91C1C]"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#0D4A36] hover:bg-[#093828] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>{submitting ? 'Memverifikasi...' : 'Masuk'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#E6EFEA] flex items-center justify-between gap-3 text-xs text-[#546E63]">
            <span>Kata sandi demo: <strong className="font-mono-num text-[#0D4A36]">123456</strong></span>
            <button
              type="button"
              onClick={() => {
                setPassword('123456');
                setError(null);
              }}
              className="text-[#0D4A36] font-semibold hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Isi Sandi Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
