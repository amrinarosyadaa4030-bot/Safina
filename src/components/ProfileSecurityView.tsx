import { useState, useEffect, type FormEvent } from 'react';
import {
  User,
  Lock,
  KeyRound,
  Smartphone,
  LogOut,
  RotateCcw,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import type { SafinaAppState } from '../types/safina';
import { formatDateTimeId } from '../utils/formatters';

interface ProfileSecurityViewProps {
  state: SafinaAppState;
  onUpdateProfile: (payload: {
    fullName?: string;
    email?: string;
    phone?: string;
    biometricEnabled?: boolean;
    otpEnabled?: boolean;
    aiFinancialAccess?: boolean;
  }) => Promise<void>;
  onChangePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  onChangePin: (currentPin: string, newPin: string) => Promise<void>;
  onLogout: () => Promise<void>;
  onResetDemo: () => Promise<void>;
}

export function ProfileSecurityView({
  state,
  onUpdateProfile,
  onChangePassword,
  onChangePin,
  onLogout,
  onResetDemo,
}: ProfileSecurityViewProps) {
  const { profile, loginSessions } = state;

  const [fullName, setFullName] = useState(profile.fullName);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  useEffect(() => {
    setFullName(profile.fullName);
    setEmail(profile.email);
    setPhone(profile.phone);
  }, [profile.fullName, profile.email, profile.phone]);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [pinMsg, setPinMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const biometricSupported =
    typeof window !== 'undefined' && typeof window.PublicKeyCredential !== 'undefined';

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    await onUpdateProfile({ fullName, email, phone });
    setProfileMsg('Profil pengguna berhasil diperbarui.');
  };

  const handleSavePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    try {
      await onChangePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setPwMsg({ ok: true, text: 'Kata sandi akun berhasil diubah.' });
    } catch (err) {
      setPwMsg({
        ok: false,
        text: err instanceof Error ? err.message : 'Gagal mengubah kata sandi.',
      });
    }
  };

  const handleSavePin = async (e: FormEvent) => {
    e.preventDefault();
    setPinMsg(null);
    try {
      await onChangePin(currentPin, newPin);
      setCurrentPin('');
      setNewPin('');
      setPinMsg({ ok: true, text: 'PIN transaksi 6 digit berhasil diubah.' });
    } catch (err) {
      setPinMsg({
        ok: false,
        text: err instanceof Error ? err.message : 'Gagal mengubah PIN transaksi.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#4A7C66]">
            Pengaturan Akun, PIN & Riwayat Akses
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#10231C]">
            Profil & Keamanan
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onResetDemo}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-[#CEDBD4] bg-white hover:bg-[#EFF5F2] text-xs font-semibold text-[#0D4A36] flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Data Demo</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Profile Card & Edit Form */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#DCE6E0] p-6 space-y-5">
          <div className="flex items-center gap-4 pb-5 border-b border-[#E6EFEA]">
            <img
              src={profile.avatarUrl}
              alt={profile.fullName}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover border border-[#CEDBD4] shrink-0"
            />
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-[#10231C] truncate">
                {profile.fullName}
              </h2>
              <p className="text-xs text-[#546E63] truncate">{profile.email}</p>
              <p className="text-xs font-mono-num text-[#0D4A36] mt-1">
                ID Pengguna: {profile.userId} · ID SAFINA: {profile.safinaId}
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#10231C]">
              <User className="w-4 h-4 text-[#0D4A36]" />
              <span>Edit Informasi Profil</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4F685D] mb-1">
                Nama Lengkap
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#4F685D] mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4F685D] mb-1">Nomor HP</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] font-mono-num text-sm"
                />
              </div>
            </div>

            {profileMsg && (
              <p className="text-xs text-[#15803D] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{profileMsg}</span>
              </p>
            )}

            <button
              type="submit"
              className="min-h-[42px] px-5 py-2 rounded-xl bg-[#0D4A36] hover:bg-[#093828] text-white text-xs font-semibold cursor-pointer"
            >
              Simpan Perubahan Profil
            </button>
          </form>
        </div>

        {/* Security Settings: Password, PIN, OTP, Biometrics */}
        <div className="lg:col-span-6 space-y-5">
          {/* Toggles */}
          <div className="bg-white rounded-2xl border border-[#DCE6E0] p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#10231C]">
              <ShieldCheck className="w-4 h-4 text-[#0D4A36]" />
              <span>Lapisan Keamanan Transaksi</span>
            </div>

            <label className="flex items-center justify-between gap-3 py-2 border-b border-[#EDF3EF] cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-[#10231C]">Verifikasi OTP Transaksi</p>
                <p className="text-xs text-[#546E63]">
                  Meminta kode OTP 6 digit simulasi selain PIN transaksi
                </p>
              </div>
              <input
                type="checkbox"
                checked={profile.otpEnabled}
                onChange={(e) => onUpdateProfile({ otpEnabled: e.target.checked })}
                className="w-5 h-5 accent-[#0D4A36]"
              />
            </label>

            <label className="flex items-center justify-between gap-3 py-2 cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-[#10231C]">
                  Autentikasi Biometrik Perangkat
                </p>
                <p className="text-xs text-[#546E63]">
                  {biometricSupported
                    ? 'Browser mendukung WebAuthn / biometrik perangkat'
                    : 'Perangkat tidak mendukung biometrik WebAuthn'}
                </p>
              </div>
              <input
                type="checkbox"
                disabled={!biometricSupported}
                checked={profile.biometricEnabled}
                onChange={(e) => onUpdateProfile({ biometricEnabled: e.target.checked })}
                className="w-5 h-5 accent-[#0D4A36]"
              />
            </label>
          </div>

          {/* Change Password & Change PIN */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <form
              onSubmit={handleSavePassword}
              className="bg-white rounded-2xl border border-[#DCE6E0] p-5 space-y-3"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-[#10231C]">
                <Lock className="w-4 h-4 text-[#0D4A36]" />
                <span>Ubah Kata Sandi</span>
              </div>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Kata sandi saat ini"
                className="w-full min-h-[40px] px-3 py-1.5 rounded-xl border border-[#CEDBD4] text-xs"
              />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Kata sandi baru (min. 6)"
                className="w-full min-h-[40px] px-3 py-1.5 rounded-xl border border-[#CEDBD4] text-xs"
              />
              {pwMsg && (
                <p className={`text-xs ${pwMsg.ok ? 'text-[#15803D]' : 'text-[#B91C1C]'}`}>
                  {pwMsg.text}
                </p>
              )}
              <button
                type="submit"
                className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-[#0D4A36] text-xs font-semibold text-[#0D4A36] hover:bg-[#EFF5F2] cursor-pointer"
              >
                Perbarui Sandi
              </button>
            </form>

            <form
              onSubmit={handleSavePin}
              className="bg-white rounded-2xl border border-[#DCE6E0] p-5 space-y-3"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-[#10231C]">
                <KeyRound className="w-4 h-4 text-[#0D4A36]" />
                <span>Ubah PIN 6 Digit</span>
              </div>
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={currentPin}
                onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="PIN saat ini (demo: 123456)"
                className="w-full min-h-[40px] px-3 py-1.5 rounded-xl border border-[#CEDBD4] font-mono-num text-xs"
              />
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="PIN baru 6 digit"
                className="w-full min-h-[40px] px-3 py-1.5 rounded-xl border border-[#CEDBD4] font-mono-num text-xs"
              />
              {pinMsg && (
                <p className={`text-xs ${pinMsg.ok ? 'text-[#15803D]' : 'text-[#B91C1C]'}`}>
                  {pinMsg.text}
                </p>
              )}
              <button
                type="submit"
                className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-[#0D4A36] text-xs font-semibold text-[#0D4A36] hover:bg-[#EFF5F2] cursor-pointer"
              >
                Perbarui PIN
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Login Sessions & Active Devices */}
      <div className="bg-white rounded-2xl border border-[#DCE6E0] p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-[#0D4A36]" />
          <h2 className="font-display text-base font-bold text-[#10231C]">
            Perangkat & Riwayat Aktivitas Login
          </h2>
        </div>

        <div className="divide-y divide-[#EDF3EF]">
          {loginSessions.map((sess) => (
            <div key={sess.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-[#10231C]">
                  {sess.device} · {sess.browser}
                </p>
                <p className="text-xs text-[#546E63]">
                  {sess.location} · {formatDateTimeId(sess.loginAt)}
                </p>
              </div>
              <span
                className={`text-xs font-semibold ${
                  sess.current ? 'text-[#15803D]' : 'text-[#546E63]'
                }`}
              >
                {sess.current ? 'Sesi Aktif Saat Ini' : 'Sesi Sebelumnya'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
