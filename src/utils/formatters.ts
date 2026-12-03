import type { TransactionCategory, TransactionStatus } from '../types/safina';

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateTimeId(isoString: string): string {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatDateShortId(isoString: string): string {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function getCategoryLabel(category: TransactionCategory): string {
  const map: Record<TransactionCategory, string> = {
    top_up: 'Top Up Saldo',
    uang_masuk: 'Uang Masuk',
    uang_keluar: 'Uang Keluar',
    transfer_bank_syariah: 'Transfer Bank Syariah',
    transfer_bank_konvensional: 'Transfer Bank Konvensional',
    transfer_ewallet: 'Transfer Antar-E-Wallet',
    transfer_safina: 'Transfer Sesama SAFINA',
    qris: 'Pembayaran QRIS',
    tagihan: 'Pembayaran Tagihan',
    zakat: 'Zakat',
    infak: 'Infak',
    sedekah: 'Sedekah',
    wakaf: 'Wakaf',
  };
  return map[category] || category;
}

export function getStatusLabel(status: TransactionStatus): string {
  const map: Record<TransactionStatus, string> = {
    berhasil: 'Berhasil',
    menunggu: 'Menunggu',
    gagal: 'Gagal',
  };
  return map[status];
}
