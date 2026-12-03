import { CheckCircle2, Clock, AlertCircle, Download, X } from 'lucide-react';
import type { TransactionRecord } from '../types/safina';
import { formatDateTimeId, formatRupiah, getCategoryLabel, getStatusLabel } from '../utils/formatters';
import { downloadTransactionPdf } from '../utils/pdfReceipt';
import { SafinaLogo } from './SafinaLogo';

interface ReceiptModalProps {
  transaction: TransactionRecord | null;
  onClose: () => void;
}

export function ReceiptModal({ transaction, onClose }: ReceiptModalProps) {
  if (!transaction) return null;

  const isSuccess = transaction.status === 'berhasil';
  const isPending = transaction.status === 'menunggu';
  const isTopUp = transaction.category === 'top_up';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D211A]/55 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div className="w-full max-w-lg bg-white rounded-2xl border border-[#DCE6E0] overflow-hidden shadow-xl max-h-[92vh] flex flex-col">
        <div className="bg-[#0D4A36] text-white px-6 py-5 flex items-center justify-between">
          <SafinaLogo size="sm" inverted />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup bukti transaksi"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-white/80 hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          <div className="text-center">
            <div
              className={`w-12 h-12 rounded-full mx-auto flex items-center justify-center ${
                isSuccess
                  ? 'bg-[#EAF6EE] text-[#15803D]'
                  : isPending
                    ? 'bg-[#FEF3C7] text-[#B45309]'
                    : 'bg-[#FEE2E2] text-[#B91C1C]'
              }`}
            >
              {isSuccess ? (
                <CheckCircle2 className="w-6 h-6" />
              ) : isPending ? (
                <Clock className="w-6 h-6" />
              ) : (
                <AlertCircle className="w-6 h-6" />
              )}
            </div>
            <h3 id="receipt-modal-title" className="mt-3 font-display text-xl font-bold text-[#10231C]">
              {transaction.title}
            </h3>
            <p className="mt-1 text-xs text-[#546E63]">
              Status: {getStatusLabel(transaction.status)} · Simulasi Demonstrasi (DEMO)
            </p>
            <p className="mt-3 font-mono-num text-2xl font-bold text-[#0D4A36]">
              {isTopUp ? `+${formatRupiah(transaction.amount)}` : formatRupiah(transaction.totalAmount)}
            </p>
            {isTopUp && (
              <p className="mt-0.5 text-xs text-[#15803D] font-medium">
                Saldo bertambah ke dompet SAFINA
              </p>
            )}
          </div>

          <div className="border-t border-b border-[#E4EDE8] py-4 space-y-2.5 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-[#546E63]">ID Transaksi</span>
              <span className="font-mono-num text-[#10231C] font-medium text-right">{transaction.id}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#546E63]">Tanggal & Waktu</span>
              <span className="text-[#10231C] text-right">{formatDateTimeId(transaction.createdAt)}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#546E63]">Jenis Transaksi</span>
              <span className="text-[#10231C] text-right">{getCategoryLabel(transaction.category)}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#546E63]">Akad Syariah</span>
              <span className="text-[#0D4A36] font-medium text-right">{transaction.akad}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#546E63]">{isTopUp ? 'Pemilik Akun' : 'Nama Penerima'}</span>
              <span className="text-[#10231C] font-medium text-right">{transaction.recipientName}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#546E63]">{isTopUp ? 'Kanal / Kode Bayar' : 'Tujuan / Akun'}</span>
              <span className="text-[#10231C] text-right">
                {transaction.institution} · {transaction.recipientAccount}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#546E63]">{isTopUp ? 'Nominal Masuk Saldo' : 'Nominal'}</span>
              <span className="font-mono-num text-[#10231C] text-right">{formatRupiah(transaction.amount)}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#546E63]">{isTopUp ? 'Biaya Layanan Mitra' : 'Biaya Administrasi'}</span>
              <span className="font-mono-num text-[#10231C] text-right">
                {transaction.adminFee > 0 ? formatRupiah(transaction.adminFee) : 'Rp0 (Gratis)'}
              </span>
            </div>
            <div className="flex justify-between gap-4 pt-2 border-t border-[#EDF3EF]">
              <span className="font-semibold text-[#10231C]">
                {isTopUp ? 'Total Dibayar di Mitra' : 'Total Transaksi'}
              </span>
              <span className="font-mono-num font-bold text-[#0D4A36] text-right">
                {formatRupiah(transaction.totalAmount)}
              </span>
            </div>
            {transaction.note && (
              <div className="flex justify-between gap-4">
                <span className="text-[#546E63]">Catatan</span>
                <span className="text-[#10231C] text-right max-w-[60%]">{transaction.note}</span>
              </div>
            )}
          </div>

          <p className="text-[11px] text-[#607A6E] leading-relaxed">
            Bukti transaksi ini dibuat otomatis dalam mode demonstrasi SAFINA dan bukan bukti pengiriman dana resmi antarlembaga berizin.
          </p>
        </div>

        <div className="px-6 py-4 bg-[#F7FAF8] border-t border-[#E4EDE8] flex items-center gap-3">
          <button
            type="button"
            onClick={() => downloadTransactionPdf(transaction)}
            className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0D4A36] hover:bg-[#093828] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Unduh Bukti PDF</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#CEDBD4] bg-white text-sm font-medium text-[#10231C] hover:bg-[#EFF5F2] cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
