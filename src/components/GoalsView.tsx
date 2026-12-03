import { useState, type FormEvent } from 'react';
import { Target, Plus, CheckCircle2, Bell, Info } from 'lucide-react';
import type { FinancialGoal } from '../types/safina';
import { formatDateShortId, formatRupiah } from '../utils/formatters';

interface GoalsViewProps {
  goals: FinancialGoal[];
  walletBalance: number;
  onCreateGoal: (payload: {
    name: string;
    category: string;
    targetAmount: number;
    targetDate: string;
    reminderEnabled: boolean;
    reminderFrequency: 'mingguan' | 'bulanan';
  }) => Promise<void>;
  onDepositGoal: (
    id: string,
    payload: { amount: number; note: string; deductFromWallet: boolean }
  ) => Promise<void>;
  onUpdateReminder: (
    id: string,
    payload: { reminderEnabled?: boolean; reminderFrequency?: 'mingguan' | 'bulanan' }
  ) => Promise<void>;
}

const GOAL_CATEGORIES = [
  'Dana Darurat',
  'Pendidikan',
  'Haji dan Umrah',
  'Pernikahan',
  'Pembelian Kendaraan',
  'Pembelian Barang',
];

export function GoalsView({
  goals,
  walletBalance,
  onCreateGoal,
  onDepositGoal,
  onUpdateReminder,
}: GoalsViewProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState(GOAL_CATEGORIES[0]);
  const [targetAmount, setTargetAmount] = useState('');
  const [targetDate, setTargetDate] = useState('2027-12-31');
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [reminderFrequency, setReminderFrequency] = useState<'mingguan' | 'bulanan'>('bulanan');
  const [createError, setCreateError] = useState<string | null>(null);

  const [activeDepositGoalId, setActiveDepositGoalId] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState('250000');
  const [depositNote, setDepositNote] = useState('');
  const [deductFromWallet, setDeductFromWallet] = useState(false);
  const [depositError, setDepositError] = useState<string | null>(null);

  const handleCreateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    const numTarget = Number(targetAmount.replace(/\D/g, ''));
    if (!name.trim()) {
      setCreateError('Nama target keuangan wajib diisi.');
      return;
    }
    if (!numTarget || numTarget < 10000) {
      setCreateError('Nominal target minimal Rp10.000.');
      return;
    }
    try {
      await onCreateGoal({
        name: name.trim(),
        category,
        targetAmount: numTarget,
        targetDate,
        reminderEnabled,
        reminderFrequency,
      });
      setName('');
      setTargetAmount('');
      setShowCreateForm(false);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Gagal membuat target.');
    }
  };

  const handleDepositSubmit = async (e: FormEvent, goalId: string) => {
    e.preventDefault();
    setDepositError(null);
    const val = Number(depositAmount.replace(/\D/g, ''));
    if (!val || val < 1000) {
      setDepositError('Nominal penambahan minimal Rp1.000.');
      return;
    }
    try {
      await onDepositGoal(goalId, {
        amount: val,
        note: depositNote.trim(),
        deductFromWallet,
      });
      setActiveDepositGoalId(null);
      setDepositNote('');
    } catch (err) {
      setDepositError(err instanceof Error ? err.message : 'Gagal menambahkan dana target.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#4A7C66]">
            Perencanaan Finansial Syariah · Mode Demonstrasi
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#10231C]">
            Target Keuangan
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateForm((p) => !p)}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0D4A36] hover:bg-[#093828] text-white text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{showCreateForm ? 'Tutup Form' : 'Buat Target Baru'}</span>
        </button>
      </div>

      {/* Explicit Separation Disclaimer (Section H) */}
      <div className="rounded-2xl bg-[#F2F7F4] border border-[#D4E3DB] p-4 flex items-start gap-3 text-xs text-[#39554A] leading-relaxed">
        <Info className="w-4 h-4 text-[#0D4A36] shrink-0 mt-0.5" />
        <span>
          <strong>Catatan Pengelolaan Target:</strong> Target keuangan pada SAFINA berfungsi sebagai pencatatan progres tabungan terencana dan tidak otomatis memisahkan rekening bank. Saldo dompet utama Anda saat ini adalah{' '}
          <strong className="font-mono-num text-[#0D4A36]">{formatRupiah(walletBalance)}</strong>.
        </span>
      </div>

      {/* Create Goal Form */}
      {showCreateForm && (
        <form
          onSubmit={handleCreateSubmit}
          className="bg-white rounded-2xl border border-[#DCE6E0] p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-bold text-[#10231C]">
            Buat Target Keuangan Baru
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4F685D] mb-1.5">
                Nama Target
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Dana Pendidikan Anak"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4F685D] mb-1.5">
                Kategori Target
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] bg-white text-sm"
              >
                {GOAL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4F685D] mb-1.5">
                Nominal Target (Rp)
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value.replace(/\D/g, ''))}
                placeholder="Contoh: 5000000"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] font-mono-num text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4F685D] mb-1.5">
                Tanggal Pencapaian
              </label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-xs text-[#10231C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={reminderEnabled}
                  onChange={(e) => setReminderEnabled(e.target.checked)}
                  className="w-4 h-4 accent-[#0D4A36]"
                />
                <span>Aktifkan pengingat menabung</span>
              </label>
              {reminderEnabled && (
                <select
                  value={reminderFrequency}
                  onChange={(e) =>
                    setReminderFrequency(e.target.value as 'mingguan' | 'bulanan')
                  }
                  className="px-3 py-1.5 rounded-lg border border-[#CEDBD4] text-xs bg-white"
                >
                  <option value="mingguan">Mingguan</option>
                  <option value="bulanan">Bulanan</option>
                </select>
              )}
            </div>

            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0D4A36] hover:bg-[#093828] text-white text-sm font-semibold cursor-pointer"
            >
              Simpan Target
            </button>
          </div>

          {createError && (
            <p className="text-xs text-[#B91C1C]" role="alert">
              {createError}
            </p>
          )}
        </form>
      )}

      {/* Goals Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {goals.map((goal) => {
          const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
          const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
          const achieved = goal.currentAmount >= goal.targetAmount;
          const isAdding = activeDepositGoalId === goal.id;

          // Build cumulative progression points for SVG sparkline bar
          const orderedHist = [...goal.history].reverse();
          let cumulative = 0;
          const points = orderedHist.map((h) => {
            cumulative += h.amount;
            return { label: formatDateShortId(h.createdAt), value: cumulative };
          });

          return (
            <div
              key={goal.id}
              className="bg-white rounded-2xl border border-[#DCE6E0] p-6 space-y-5 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#EFF5F2] text-[#0D4A36] flex items-center justify-center shrink-0">
                      {achieved ? (
                        <CheckCircle2 className="w-5 h-5 text-[#15803D]" />
                      ) : (
                        <Target className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <p className="text-xs text-[#4A7C66] font-medium">
                        {goal.category} · Target {formatDateShortId(goal.targetDate)}
                      </p>
                      <h3 className="font-display text-lg font-bold text-[#10231C]">
                        {goal.name}
                      </h3>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-semibold whitespace-nowrap ${
                      achieved ? 'text-[#15803D]' : 'text-[#0D4A36]'
                    }`}
                  >
                    {achieved ? 'Tercapai' : 'Belum Tercapai'}
                  </span>
                </div>

                {/* Progress Bar */}
                <div>
                  <div className="flex justify-between text-xs mb-2">
                    <span className="font-mono-num font-bold text-[#0D4A36]">
                      Terkumpul: {formatRupiah(goal.currentAmount)} ({pct}%)
                    </span>
                    <span className="font-mono-num text-[#546E63]">
                      Target: {formatRupiah(goal.targetAmount)}
                    </span>
                  </div>
                  <div className="h-3 w-full bg-[#EFF5F2] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        achieved ? 'bg-[#15803D]' : 'bg-[#0D4A36]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-[#546E63]">
                    Sisa kebutuhan dana:{' '}
                    <strong className="font-mono-num text-[#10231C]">
                      {formatRupiah(remaining)}
                    </strong>
                  </p>
                </div>

                {/* Grafik Perkembangan Tabungan */}
                <div className="pt-3 border-t border-[#EDF3EF]">
                  <p className="text-xs font-semibold text-[#4F685D] mb-2">
                    Grafik Perkembangan Tabungan
                  </p>
                  {points.length === 0 ? (
                    <p className="text-xs text-[#708A7E]">
                      Belum ada riwayat setoran. Tambahkan catatan dana pertama Anda.
                    </p>
                  ) : (
                    <div className="flex items-end gap-2 h-20 pt-2">
                      {points.slice(-6).map((pt, idx) => {
                        const barH = Math.max(
                          14,
                          Math.min(100, Math.round((pt.value / goal.targetAmount) * 100))
                        );
                        return (
                          <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                            <div className="w-full h-14 flex items-end justify-center bg-[#F7FAF8] rounded-md overflow-hidden">
                              <div
                                className="w-full bg-[#4A7C66] rounded-t-md transition-all"
                                style={{ height: `${barH}%` }}
                                title={`${pt.label}: ${formatRupiah(pt.value)}`}
                              />
                            </div>
                            <span className="text-[10px] font-mono-num text-[#6B8579] truncate max-w-full">
                              {pt.label.split(' ').slice(0, 2).join(' ')}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Controls */}
              <div className="pt-4 border-t border-[#E6EFEA] space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateReminder(goal.id, { reminderEnabled: !goal.reminderEnabled })
                    }
                    className="text-xs font-medium text-[#4F685D] hover:text-[#0D4A36] flex items-center gap-1.5 cursor-pointer"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>
                      Pengingat ({goal.reminderFrequency}):{' '}
                      <strong>{goal.reminderEnabled ? 'Aktif' : 'Mati'}</strong>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveDepositGoalId(isAdding ? null : goal.id);
                      setDepositError(null);
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0D4A36] hover:bg-[#093828] text-white text-xs font-semibold cursor-pointer"
                  >
                    {isAdding ? 'Batal' : '+ Tambah Dana'}
                  </button>
                </div>

                {isAdding && (
                  <form
                    onSubmit={(e) => handleDepositSubmit(e, goal.id)}
                    className="rounded-xl bg-[#F7FAF8] border border-[#DCE6E0] p-4 space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#4F685D] mb-1">
                          Nominal Setoran (Rp)
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={depositAmount}
                          onChange={(e) => setDepositAmount(e.target.value.replace(/\D/g, ''))}
                          className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-[#CEDBD4] bg-white font-mono-num text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4F685D] mb-1">
                          Catatan
                        </label>
                        <input
                          type="text"
                          value={depositNote}
                          onChange={(e) => setDepositNote(e.target.value)}
                          placeholder="Sisihan bulan ini"
                          className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-[#CEDBD4] bg-white text-sm"
                        />
                      </div>
                    </div>

                    <label className="flex items-center gap-2 text-xs text-[#10231C] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={deductFromWallet}
                        onChange={(e) => setDeductFromWallet(e.target.checked)}
                        className="w-4 h-4 accent-[#0D4A36]"
                      />
                      <span>Alokasikan langsung dari saldo dompet utama SAFINA</span>
                    </label>

                    {depositError && <p className="text-xs text-[#B91C1C]">{depositError}</p>}

                    <button
                      type="submit"
                      className="w-full min-h-[40px] px-4 py-2 rounded-lg bg-[#0D4A36] text-white text-xs font-semibold cursor-pointer"
                    >
                      Simpan Setoran Target
                    </button>
                  </form>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
