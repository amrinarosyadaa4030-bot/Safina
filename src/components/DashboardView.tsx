import { useState } from 'react';
import {
  Eye,
  EyeOff,
  ArrowUpRight,
  ArrowDownLeft,
  Send,
  QrCode,
  Receipt,
  Smartphone,
  Sparkles,
  HeartHandshake,
  Bell,
  AlertTriangle,
  Plus,
  PlusCircle,
} from 'lucide-react';
import type { SafinaAppState, TransactionRecord } from '../types/safina';
import { formatDateShortId, formatRupiah, getCategoryLabel } from '../utils/formatters';

interface DashboardViewProps {
  state: SafinaAppState;
  onNavigate: (tab: string, subtab?: string) => void;
  onSelectTransaction: (trx: TransactionRecord) => void;
  onDemoTopup: (amount: number) => Promise<void>;
  onOpenNotifications: () => void;
}

export function DashboardView({
  state,
  onNavigate,
  onSelectTransaction,
  onDemoTopup,
  onOpenNotifications,
}: DashboardViewProps) {
  const [hideBalance, setHideBalance] = useState(false);
  const [toppingUp, setToppingUp] = useState(false);

  const { wallet, profile, transactions, notifications, donations } = state;

  const totalZiswaf = donations.reduce((acc, d) => acc + d.amount, 0);
  const outgoingCount = transactions.filter((t) => t.type === 'keluar' && t.status === 'berhasil').length;
  const incomingCount = transactions.filter((t) => t.type === 'masuk' && t.status === 'berhasil').length;

  // Dynamic category breakdown from actual transactions
  const sumByCategories = (cats: string[]) =>
    transactions
      .filter((t) => t.type === 'keluar' && t.status === 'berhasil' && cats.includes(t.category))
      .reduce((acc, t) => acc + t.totalAmount, 0);

  const chartCategories = [
    {
      label: 'Tagihan & Utilitas',
      amount: sumByCategories(['tagihan']),
      color: '#0D4A36',
    },
    {
      label: 'Transfer',
      amount: sumByCategories([
        'transfer_safina',
        'transfer_bank_syariah',
        'transfer_bank_konvensional',
        'transfer_ewallet',
      ]),
      color: '#4A7C66',
    },
    {
      label: 'Belanja & QRIS',
      amount: sumByCategories(['qris', 'uang_keluar']),
      color: '#C59B38',
    },
    {
      label: 'ZISWAF & Sosial',
      amount: sumByCategories(['zakat', 'infak', 'sedekah', 'wakaf']),
      color: '#2E6F56',
    },
  ];

  const maxCatAmount = Math.max(100000, ...chartCategories.map((c) => c.amount));
  const maxFlowVal = Math.max(wallet.monthlyIncome, wallet.monthlyExpense, 500000);

  const handleQuickTopup = async () => {
    setToppingUp(true);
    try {
      await onDemoTopup(500000);
    } finally {
      setToppingUp(false);
    }
  };

  const quickActions = [
    {
      label: 'Top Up Saldo',
      icon: PlusCircle,
      onClick: () => onNavigate('transfer', 'topup'),
    },
    {
      label: 'Transfer',
      icon: Send,
      onClick: () => onNavigate('transfer', 'bank'),
    },
    {
      label: 'QRIS',
      icon: QrCode,
      onClick: () => onNavigate('transfer', 'qris'),
    },
    {
      label: 'Pembayaran Tagihan',
      icon: Receipt,
      onClick: () => onNavigate('transfer', 'tagihan'),
    },
    {
      label: 'Pulsa',
      icon: Smartphone,
      onClick: () => onNavigate('transfer', 'pulsa'),
    },
    {
      label: 'SAFINA AI',
      icon: Sparkles,
      onClick: () => onNavigate('ai'),
    },
    {
      label: 'Sedekah',
      icon: HeartHandshake,
      onClick: () => onNavigate('ibadah', 'sedekah'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#4A7C66]">
            Assalamu’alaikum · Mode Demonstrasi (Data Simulasi)
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#10231C]">
            Selamat datang, {profile.fullName}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('transfer', 'topup')}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0D4A36] hover:bg-[#093828] text-xs font-semibold text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Top Up Saldo</span>
          </button>
          <button
            type="button"
            onClick={handleQuickTopup}
            disabled={toppingUp}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-[#CEDBD4] bg-white hover:bg-[#EFF5F2] text-xs font-semibold text-[#0D4A36] flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{toppingUp ? 'Menambahkan...' : 'Demo Cepat +Rp500rb'}</span>
          </button>
        </div>
      </div>

      {/* Anti-Israf Alert */}
      {wallet.antiIsrafTriggered && (
        <div
          role="region"
          aria-label="Peringatan Anti-Israf"
          className="rounded-2xl bg-[#FFFBEB] border border-[#F3D999] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#78350F]">
                Peringatan Anti-Israf · Belanja Nonprioritas +{wallet.nonPriorityIncreasePct}%
              </p>
              <p className="mt-1 text-sm text-[#92400E] leading-relaxed">
                {wallet.antiIsrafMessage}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('ai')}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0D4A36] hover:bg-[#093828] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Tanya SAFINA AI
          </button>
        </div>
      )}

      {/* Primary Focal Anchor: Balance Card + Income/Expense Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 bg-[#0D4A36] text-white rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden">
          <div
            className="absolute inset-0 opacity-15 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(circle at 95% 10%, #D4AF37 0%, transparent 45%)',
            }}
          />
          <div className="relative z-10 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#CBE0D6]">
                Total Saldo Aktif (Akad Wadi’ah Demo)
              </p>
              <p className="text-[11px] font-mono-num text-[#A8C6B8] mt-0.5">
                ID Akun: {profile.safinaId}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setHideBalance((prev) => !prev)}
              aria-label={hideBalance ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {hideBalance ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              <span>{hideBalance ? 'Tampilkan' : 'Sembunyikan'}</span>
            </button>
          </div>

          <div className="relative z-10 my-6">
            <p className="font-mono-num text-3xl sm:text-4xl font-bold tracking-tight">
              {hideBalance ? 'Rp ••••••••' : formatRupiah(wallet.balance)}
            </p>
            <div className="mt-2 h-0.5 w-16 bg-[#D4AF37]" />
          </div>

          <div className="relative z-10 flex items-center justify-between gap-3 text-xs text-[#D6E7DF] pt-4 border-t border-white/15">
            <span>Prinsip bebas riba & transparan</span>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('transfer', 'topup')}
                className="font-semibold text-white bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer"
              >
                + Top Up
              </button>
              <button
                type="button"
                onClick={() => onNavigate('riwayat')}
                className="font-semibold text-[#F6DF9F] hover:underline whitespace-nowrap cursor-pointer"
              >
                Lihat Riwayat
              </button>
            </div>
          </div>
        </div>

        {/* Income, Expense, and Activity Summary */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-[#DCE6E0] p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#4F685D]">Pemasukan Bulanan</span>
              <span className="w-9 h-9 rounded-xl bg-[#EAF6EE] text-[#15803D] flex items-center justify-center">
                <ArrowDownLeft className="w-4 h-4" />
              </span>
            </div>
            <div className="my-3">
              <p className="font-mono-num text-2xl font-bold text-[#10231C]">
                {hideBalance ? 'Rp ••••••' : formatRupiah(wallet.monthlyIncome)}
              </p>
            </div>
            <p className="text-xs text-[#546E63]">
              {incomingCount} transaksi masuk tercatat bulan ini
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#DCE6E0] p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#4F685D]">Pengeluaran Bulanan</span>
              <span className="w-9 h-9 rounded-xl bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>
            <div className="my-3">
              <p className="font-mono-num text-2xl font-bold text-[#10231C]">
                {hideBalance ? 'Rp ••••••' : formatRupiah(wallet.monthlyExpense)}
              </p>
            </div>
            <p className="text-xs text-[#546E63]">
              {outgoingCount} transaksi keluar · Nonprioritas {formatRupiah(wallet.currentMonthNonPriorityExpense)}
            </p>
          </div>

          {/* Ringkasan Aktivitas Keuangan */}
          <div className="sm:col-span-2 bg-white rounded-2xl border border-[#DCE6E0] p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#546E63]">Ringkasan Aktivitas Keuangan</p>
              <p className="mt-1 text-sm font-semibold text-[#10231C]">
                Rasio Tabungan Bulan Ini:{' '}
                <span className="font-mono-num text-[#0D4A36]">
                  {wallet.monthlyIncome > 0
                    ? Math.max(
                        0,
                        Math.round(
                          ((wallet.monthlyIncome - wallet.monthlyExpense) / wallet.monthlyIncome) * 100
                        )
                      )
                    : 0}
                  %
                </span>
              </p>
            </div>
            <div className="flex items-center gap-6 text-sm">
              <div>
                <p className="text-xs text-[#546E63]">Total ZISWAF</p>
                <p className="font-mono-num font-bold text-[#0D4A36]">{formatRupiah(totalZiswaf)}</p>
              </div>
              <div>
                <p className="text-xs text-[#546E63]">Target Aktif</p>
                <p className="font-mono-num font-bold text-[#10231C]">{state.goals.length} Target</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Menu Akses Cepat */}
      <section aria-label="Menu Akses Cepat" className="bg-white rounded-2xl border border-[#DCE6E0] p-5">
        <h2 className="font-display text-base font-bold text-[#10231C] mb-4">Menu Akses Cepat</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                type="button"
                onClick={action.onClick}
                className="min-h-[84px] p-3 rounded-xl border border-[#E6EFEA] bg-[#F9FCFA] hover:bg-[#EFF5F2] hover:border-[#BFD3C8] flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer"
              >
                <span className="w-10 h-10 rounded-xl bg-[#0D4A36]/10 text-[#0D4A36] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </span>
                <span className="text-xs font-semibold text-[#10231C] leading-tight">
                  {action.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Grafik Pemasukan & Pengeluaran + Distribusi Kategori */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#DCE6E0] p-6">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="font-display text-base font-bold text-[#10231C]">
                Grafik Pemasukan & Pengeluaran
              </h2>
              <p className="text-xs text-[#546E63]">
                Perbandingan arus kas bulan ini dan distribusi pengeluaran
              </p>
            </div>
            <span className="text-xs font-mono-num text-[#4A7C66]">Mode Demo</span>
          </div>

          {/* Arus Kas Bar Comparison */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-medium text-[#10231C]">Pemasukan Bulan Ini</span>
                <span className="font-mono-num font-semibold text-[#15803D]">
                  {formatRupiah(wallet.monthlyIncome)}
                </span>
              </div>
              <div className="h-3.5 w-full bg-[#EFF5F2] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0D4A36] rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (wallet.monthlyIncome / maxFlowVal) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-medium text-[#10231C]">Pengeluaran Bulan Ini</span>
                <span className="font-mono-num font-semibold text-[#B91C1C]">
                  {formatRupiah(wallet.monthlyExpense)}
                </span>
              </div>
              <div className="h-3.5 w-full bg-[#EFF5F2] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#C59B38] rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.max(4, (wallet.monthlyExpense / maxFlowVal) * 100))}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-[#E6EFEA]">
            <p className="text-xs font-semibold text-[#4F685D] mb-3">
              Rincian Pengeluaran per Kategori
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {chartCategories.map((cat) => (
                <div key={cat.label} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#10231C]">{cat.label}</span>
                    <span className="font-mono-num font-semibold text-[#10231C]">
                      {formatRupiah(cat.amount)}
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#EFF5F2] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(100, cat.amount > 0 ? Math.max(8, (cat.amount / maxCatAmount) * 100) : 0)}%`,
                        backgroundColor: cat.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Notifikasi Terbaru */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#DCE6E0] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="font-display text-base font-bold text-[#10231C]">
                Notifikasi Terbaru
              </h2>
              <button
                type="button"
                onClick={onOpenNotifications}
                className="text-xs font-semibold text-[#0D4A36] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>Lihat Semua</span>
              </button>
            </div>

            <div className="divide-y divide-[#EDF3EF]">
              {notifications.slice(0, 4).map((item) => (
                <div key={item.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#10231C] truncate">
                      {item.title}
                    </p>
                    {!item.isRead && (
                      <span className="text-[11px] font-semibold text-[#0D4A36] whitespace-nowrap shrink-0">
                        Baru
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#546E63] line-clamp-2 leading-relaxed">
                    {item.message}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('target')}
            className="mt-5 w-full min-h-[42px] px-4 py-2 rounded-xl border border-[#CEDBD4] hover:bg-[#EFF5F2] text-xs font-semibold text-[#0D4A36] cursor-pointer"
          >
            Kelola Target Keuangan ({state.goals.length})
          </button>
        </div>
      </div>

      {/* Daftar Transaksi Terakhir */}
      <section className="bg-white rounded-2xl border border-[#DCE6E0] p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-base font-bold text-[#10231C]">
              Transaksi Terakhir
            </h2>
            <p className="text-xs text-[#546E63]">
              Klik baris transaksi untuk melihat detail dan mengunduh bukti PDF
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('riwayat')}
            className="text-xs font-semibold text-[#0D4A36] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Semua Transaksi
          </button>
        </div>

        <div className="divide-y divide-[#EDF3EF]">
          {transactions.slice(0, 5).map((trx) => {
            const isIncome = trx.type === 'masuk';
            return (
              <button
                key={trx.id}
                type="button"
                onClick={() => onSelectTransaction(trx)}
                className="w-full py-3.5 px-2 -mx-2 rounded-xl hover:bg-[#F7FAF8] flex items-center justify-between gap-4 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isIncome
                        ? 'bg-[#EAF6EE] text-[#15803D]'
                        : 'bg-[#EFF5F2] text-[#0D4A36]'
                    }`}
                  >
                    {isIncome ? (
                      <ArrowDownLeft className="w-4 h-4" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#10231C] truncate">{trx.title}</p>
                    <p className="text-xs text-[#546E63] truncate">
                      {getCategoryLabel(trx.category)} · {formatDateShortId(trx.createdAt)} ·{' '}
                      {trx.status === 'berhasil'
                        ? 'Berhasil'
                        : trx.status === 'menunggu'
                          ? 'Menunggu'
                          : 'Gagal'}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p
                    className={`font-mono-num text-sm font-bold ${
                      trx.status === 'gagal'
                        ? 'text-[#B91C1C]'
                        : isIncome
                          ? 'text-[#15803D]'
                          : 'text-[#10231C]'
                    }`}
                  >
                    {isIncome ? '+' : '-'}
                    {formatRupiah(trx.category === 'top_up' ? trx.amount : trx.totalAmount)}
                  </p>
                  <p className="text-[11px] text-[#546E63]">{trx.akad.split('·')[0].trim()}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
