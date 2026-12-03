import { jsPDF } from 'jspdf';
import type { TransactionRecord } from '../types/safina';
import { formatDateTimeId, formatRupiah, getCategoryLabel, getStatusLabel } from './formatters';

export function downloadTransactionPdf(trx: TransactionRecord): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a5' });
  const width = doc.internal.pageSize.getWidth();

  // Header band
  doc.setFillColor(13, 74, 54); // Hijau Tua SAFINA
  doc.rect(0, 0, width, 34, 'F');

  // Gold accent hairline
  doc.setFillColor(197, 155, 56);
  doc.rect(0, 34, width, 1.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('SAFINA', 14, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('Sahabat Finansial Syariah', 14, 21);
  doc.text('Kelola Keuangan, Berkah dalam Setiap Transaksi', 14, 26);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('BUKTI TRANSAKSI (DEMO)', width - 14, 18, { align: 'right' });

  // Body
  doc.setTextColor(16, 35, 28);
  let y = 46;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(trx.title, 14, y);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(84, 108, 98);
  doc.text(`Status: ${getStatusLabel(trx.status).toUpperCase()}  |  Mode Demonstrasi`, 14, y);
  y += 8;

  doc.setDrawColor(220, 230, 225);
  doc.line(14, y, width - 14, y);
  y += 8;

  const isTopUp = trx.category === 'top_up';

  const rows: [string, string][] = [
    ['ID Transaksi', trx.id],
    ['Tanggal & Waktu', formatDateTimeId(trx.createdAt)],
    ['Jenis Transaksi', getCategoryLabel(trx.category)],
    ['Akad Syariah', trx.akad],
    [isTopUp ? 'Pemilik Akun' : 'Nama Penerima', trx.recipientName],
    [isTopUp ? 'Kanal / Kode Bayar' : 'Rekening / Tujuan', `${trx.institution} (${trx.recipientAccount})`],
    [isTopUp ? 'Saldo Masuk SAFINA' : 'Nominal Transaksi', formatRupiah(trx.amount)],
    [isTopUp ? 'Biaya Layanan Mitra' : 'Biaya Administrasi', trx.adminFee > 0 ? formatRupiah(trx.adminFee) : 'Rp0 (Gratis)'],
  ];

  doc.setFontSize(9.5);
  for (const [label, value] of rows) {
    doc.setTextColor(92, 112, 103);
    doc.setFont('helvetica', 'normal');
    doc.text(label, 14, y);

    doc.setTextColor(16, 35, 28);
    doc.setFont('helvetica', 'bold');
    const splitVal = doc.splitTextToSize(value, width - 72);
    doc.text(splitVal, width - 14, y, { align: 'right' });
    y += Math.max(7, splitVal.length * 5);
  }

  y += 2;
  doc.setDrawColor(13, 74, 54);
  doc.line(14, y, width - 14, y);
  y += 8;

  doc.setFontSize(11);
  doc.setTextColor(13, 74, 54);
  doc.setFont('helvetica', 'bold');
  doc.text(isTopUp ? 'Total Dibayar di Mitra' : 'Total Transaksi', 14, y);
  doc.text(formatRupiah(trx.totalAmount), width - 14, y, { align: 'right' });
  y += 9;

  if (trx.note) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(84, 108, 98);
    const noteLines = doc.splitTextToSize(`Catatan: ${trx.note}`, width - 28);
    doc.text(noteLines, 14, y);
    y += noteLines.length * 4.5 + 4;
  }

  // Footer disclaimer
  const footerY = doc.internal.pageSize.getHeight() - 16;
  doc.setDrawColor(226, 232, 229);
  doc.line(14, footerY - 5, width - 14, footerY - 5);
  doc.setFontSize(7.5);
  doc.setTextColor(110, 128, 120);
  doc.text(
    'Dokumen ini dihasilkan otomatis oleh prototipe SAFINA dalam mode demonstrasi dan bukan bukti transfer perbankan resmi.',
    14,
    footerY,
    { maxWidth: width - 28 }
  );

  doc.save(`Bukti_SAFINA_${trx.id}.pdf`);
}
