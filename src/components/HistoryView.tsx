import { useState } from 'react';
import {
  Search,
  Download,
  ArrowDownLeft,
  ArrowUpRight,
  FileText,
} from 'lucide-react';
import type { TransactionCategory, TransactionRecord, TransactionStatus } from '../types/safina';
import { formatDateTimeId, formatRupiah, getCategoryLabel, getStatusLabel } from '../utils/formatters';
import { downloadTransactionPdf } from '../utils/pdfReceipt';

interface HistoryViewProps {
  transactions: TransactionRecord[];
  onSelectTransaction: (trx: TransactionRecord) => void;
}

type CategoryFilter = 'semua' | 'transfer_antarbank' | TransactionCategory;

export function HistoryView({ transactions, onSelectTransaction }: HistoryViewProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('semua');
  const [statusFilter, setStatusFilter] = useState<'semua' | TransactionStatus>('semua');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const filterCategories: { value: CategoryFilter; label: string }[] = [
    { value: 'semua', label: 'Semua Kategori' },
    { value: 'top_up', label: 'Top Up Saldo' },
    { value: 'uang_masuk', label: 'Uang Masuk' },
    { value: 'uang_keluar', label: 'Uang Keluar' },
    { value: 'transfer_antarbank', label: 'Transfer Antarbank (Semua)' },
    { value: 'transfer_bank_syariah', label: 'Transfer Bank Syariah' },
    { value: 'transfer_bank_konvensional', label: 'Transfer Bank Konvensional' },
    { value: 'transfer_ewallet', label: 'Transfer Antar-E-Wallet' },
    { value: 'transfer_safina', label: 'Transfer Sesama SAFINA' },
    { value: 'qris', label: 'Pembayaran QRIS' },
    { value: 'tagihan', label: 'Pembayaran Tagihan' },
    { value: 'zakat', label: 'Zakat' },
    { value: 'infak', label: 'Infak' },
    { value: 'sedekah', label: 'Sedekah' },
    { value: 'wakaf', label: 'Wakaf' },
  ];

  const filtered = transactions.filter((t) => {
    if (categoryFilter === 'uang_masuk' && t.type !== 'masuk') return false;
    else if (categoryFilter === 'uang_keluar' && t.type !== 'keluar') return false;
    else if (
      categoryFilter === 'transfer_antarbank' &&
      t.category !== 'transfer_bank_syariah' &&
      t.category !== 'transfer_bank_konvensional'
    ) {
      return false;
    } else if (
      categoryFilter !== 'semua' &&
      categoryFilter !== 'uang_masuk' &&
      categoryFilter !== 'uang_keluar' &&
      categoryFilter !== 'transfer_antarbank' &&
      t.category !== categoryFilter
    ) {
      return false;
    }

    if (statusFilter !== 'semua' && t.status !== statusFilter) return false;

    const trxDate = t.createdAt.slice(0, 10);
    if (dateFrom && trxDate < dateFrom) return false;
    if (dateTo && trxDate > dateTo) return false;

    if (search.trim()) {
      const q = search.toLowerCase();
      const hay = `${t.id} ${t.title} ${t.recipientName} ${t.institution} ${t.note}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-[#4A7C66]">
          Catatan Mutasi & Bukti Digital · Mode Demonstrasi (DEMO)
        </p>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#10231C]">
          Riwayat & Bukti Transaksi
        </h1>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#DCE6E0] p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#5D786C] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari ID transaksi, penerima, atau catatan..."
              className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl border border-[#CEDBD4] text-sm focus:outline-none focus:border-[#0D4A36]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter kategori transaksi"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as CategoryFilter)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] bg-white text-sm focus:outline-none focus:border-[#0D4A36]"
            >
              {filterCategories.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter status transaksi"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'semua' | TransactionStatus)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] bg-white text-sm focus:outline-none focus:border-[#0D4A36]"
            >
              <option value="semua">Semua Status</option>
              <option value="berhasil">Berhasil</option>
              <option value="menunggu">Menunggu</option>
              <option value="gagal">Gagal</option>
            </select>
          </div>

          <div className="md:col-span-2 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategoryFilter('semua');
                setStatusFilter('semua');
                setDateFrom('');
                setDateTo('');
              }}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#CEDBD4] hover:bg-[#EFF5F2] text-xs font-semibold text-[#0D4A36] cursor-pointer"
            >
              Atur Ulang
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[#546E63]">
          <label className="flex items-center gap-2">
            <span>Dari:</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-[#CEDBD4] text-[#10231C]"
            />
          </label>
          <label className="flex items-center gap-2">
            <span>Sampai:</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-[#CEDBD4] text-[#10231C]"
            />
          </label>
          <span className="ml-auto font-mono-num">
            Menampilkan {filtered.length} dari {transactions.length} transaksi
          </span>
        </div>
      </div>

      {/* Transaction Table / List */}
      <div className="bg-white rounded-2xl border border-[#DCE6E0] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <FileText className="w-8 h-8 text-[#8AA599] mx-auto" />
            <p className="font-display font-semibold text-[#10231C]">
              Tidak ada transaksi yang cocok
            </p>
            <p className="text-xs text-[#546E63]">
              Ubah kata kunci pencarian atau filter tanggal untuk melihat mutasi lainnya.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#EDF3EF]">
            {filtered.map((trx) => {
              const isIncome = trx.type === 'masuk';
              return (
                <div
                  key={trx.id}
                  className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F9FCFA] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onSelectTransaction(trx)}
                    className="flex items-start sm:items-center gap-3.5 text-left min-w-0 flex-1 cursor-pointer"
                  >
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
                      <p className="text-sm font-semibold text-[#10231C] truncate">
                        {trx.title}
                      </p>
                      <p className="text-xs text-[#546E63] mt-0.5">
                        {getCategoryLabel(trx.category)} · {trx.recipientName} ·{' '}
                        <span className="font-mono-num">{trx.id}</span>
                      </p>
                      <p className="text-[11px] text-[#6B8579] mt-0.5">
                        {formatDateTimeId(trx.createdAt)} · Status:{' '}
                        <strong
                          className={
                            trx.status === 'berhasil'
                              ? 'text-[#15803D]'
                              : trx.status === 'menunggu'
                                ? 'text-[#B45309]'
                                : 'text-[#B91C1C]'
                          }
                        >
                          {getStatusLabel(trx.status)}
                        </strong>{' '}
                        · DEMO
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                    <div className="text-right">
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
                      {trx.adminFee > 0 && (
                        <p className="text-[11px] font-mono-num text-[#546E63]">
                          {trx.category === 'top_up'
                            ? `Biaya mitra ${formatRupiah(trx.adminFee)}`
                            : `Termasuk admin ${formatRupiah(trx.adminFee)}`}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadTransactionPdf(trx)}
                      title="Unduh bukti transaksi PDF"
                      className="min-h-[40px] px-3 py-2 rounded-xl border border-[#CEDBD4] hover:bg-[#EFF5F2] text-xs font-semibold text-[#0D4A36] flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
