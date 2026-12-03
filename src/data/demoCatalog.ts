export interface BankOption {
  code: string;
  name: string;
  shortName: string;
  type: 'syariah' | 'konvensional';
  adminFee: number;
  akadNote: string;
}

export interface EwalletOption {
  code: string;
  name: string;
  adminFee: number;
  prefixHint: string;
}

export interface BillServiceOption {
  code: string;
  name: string;
  category: 'listrik' | 'air' | 'internet' | 'pulsa' | 'paket_data' | 'bpjs';
  adminFee: number;
  customerIdLabel: string;
  placeholder: string;
  presets?: { label: string; amount: number }[];
}

export interface SocialProgram {
  id: string;
  category: 'pendidikan' | 'kemanusiaan' | 'ibadah' | 'ekonomi' | 'masyarakat';
  categoryLabel: string;
  title: string;
  institution: string;
  purpose: string;
  targetAmount: number;
  collectedAmount: number;
  status: 'Aktif · Tersalurkan Berkala' | 'Aktif · Penggalangan Berjalan';
  imageUrl?: string;
  akad: string;
}

export {
  INDONESIAN_CITIES,
  INDONESIAN_PROVINCES,
  type CityCoordinate,
} from './indonesiaRegions';

export interface TopUpChannelOption {
  code: string;
  name: string;
  shortName: string;
  group: 'ritel' | 'bank' | 'lainnya';
  groupLabel: string;
  adminFee: number;
  minAmount: number;
  maxAmount: number;
  codePrefix: string;
  codeLabel: string;
  akad: string;
  instructions: string[];
}

export const TOPUP_CHANNELS: TopUpChannelOption[] = [
  {
    code: 'INDOMARET',
    name: 'Indomaret / Ceriamart',
    shortName: 'Indomaret',
    group: 'ritel',
    groupLabel: 'Gerai Ritel',
    adminFee: 2500,
    minAmount: 20000,
    maxAmount: 5000000,
    codePrefix: 'IDM-SAF',
    codeLabel: 'Kode Pembayaran Kasir Indomaret',
    akad: 'Wadi’ah Yad Amanah · Ujrah Layanan Ritel',
    instructions: [
      'Datangi kasir Indomaret atau Ceriamart terdekat.',
      'Sampaikan kepada kasir ingin melakukan "Top Up Saldo E-Wallet SAFINA".',
      'Tunjukkan kode pembayaran di atas dan bayar sesuai total tagihan.',
      'Simpan struk fisik dari kasir hingga saldo masuk otomatis ke akun SAFINA.',
    ],
  },
  {
    code: 'ALFAMART',
    name: 'Alfamart / Alfamidi Express',
    shortName: 'Alfamart',
    group: 'ritel',
    groupLabel: 'Gerai Ritel',
    adminFee: 2500,
    minAmount: 20000,
    maxAmount: 5000000,
    codePrefix: 'ALF-SAF',
    codeLabel: 'Kode Pembayaran Kasir Alfamart',
    akad: 'Wadi’ah Yad Amanah · Ujrah Layanan Ritel',
    instructions: [
      'Kunjungi gerai Alfamart terdekat dan temui kasir.',
      'Informasikan transaksi "Isi Saldo SAFINA" beserta kode pembayaran Anda.',
      'Lakukan pembayaran tunai atau kartu debit sesuai total yang tertera.',
      'Saldo SAFINA akan bertambah segera setelah transaksi terkonfirmasi.',
    ],
  },
  {
    code: 'ALFAMIDI',
    name: 'Alfamidi / Lawson / DAN+DAN',
    shortName: 'Alfamidi & Mitra',
    group: 'ritel',
    groupLabel: 'Gerai Ritel',
    adminFee: 2500,
    minAmount: 20000,
    maxAmount: 5000000,
    codePrefix: 'AMD-SAF',
    codeLabel: 'Kode Pembayaran Kasir Mitra',
    akad: 'Wadi’ah Yad Amanah · Ujrah Layanan Ritel',
    instructions: [
      'Kunjungi kasir Alfamidi, Lawson, atau DAN+DAN terdekat.',
      'Sebutkan layanan "Top Up Dompet Digital SAFINA" dan tunjukkan kode pembayaran.',
      'Bayar sesuai total pembayaran kasir dan simpan bukti struk.',
    ],
  },
  {
    code: 'VA_BSI',
    name: 'Bank Syariah Indonesia (BSI) Virtual Account',
    shortName: 'BSI Virtual Account',
    group: 'bank',
    groupLabel: 'Transfer Bank / VA',
    adminFee: 0,
    minAmount: 10000,
    maxAmount: 20000000,
    codePrefix: '88010',
    codeLabel: 'Nomor Virtual Account BSI',
    akad: 'Wadi’ah Yad Amanah · Bebas Biaya Admin',
    instructions: [
      'Buka aplikasi BYOND / BSI Mobile atau ATM BSI.',
      'Pilih menu Top Up e-Wallet / Virtual Account, lalu masukkan nomor VA di atas.',
      'Periksa nama pemilik akun SAFINA dan nominal top up, lalu konfirmasi PIN BSI.',
    ],
  },
  {
    code: 'VA_MUAMALAT',
    name: 'Bank Muamalat Virtual Account',
    shortName: 'Muamalat VA',
    group: 'bank',
    groupLabel: 'Transfer Bank / VA',
    adminFee: 0,
    minAmount: 10000,
    maxAmount: 20000000,
    codePrefix: '88020',
    codeLabel: 'Nomor Virtual Account Muamalat',
    akad: 'Wadi’ah Yad Amanah · Bebas Biaya Admin',
    instructions: [
      'Masuk ke aplikasi Muamalat DIN atau ATM Bank Muamalat.',
      'Pilih menu Pembayaran > Virtual Account dan masukkan nomor VA tujuan.',
      'Konfirmasi detail nominal dan selesaikan otorisasi transaksi.',
    ],
  },
  {
    code: 'VA_BCA',
    name: 'BCA Virtual Account (m-BCA / ATM)',
    shortName: 'BCA Virtual Account',
    group: 'bank',
    groupLabel: 'Transfer Bank / VA',
    adminFee: 1000,
    minAmount: 10000,
    maxAmount: 20000000,
    codePrefix: '39010',
    codeLabel: 'Nomor BCA Virtual Account',
    akad: 'Wadi’ah Yad Amanah · Ujrah Jasa Transfer VA',
    instructions: [
      'Buka aplikasi myBCA / BCA mobile, pilih m-Transfer > BCA Virtual Account.',
      'Masukkan nomor Virtual Account di atas dan periksa rincian akun SAFINA.',
      'Masukkan nominal top up dan konfirmasi dengan PIN m-BCA.',
    ],
  },
  {
    code: 'VA_BRI',
    name: 'BRI Virtual Account (BRIVA / BRImo)',
    shortName: 'BRI (BRIVA)',
    group: 'bank',
    groupLabel: 'Transfer Bank / VA',
    adminFee: 1000,
    minAmount: 10000,
    maxAmount: 20000000,
    codePrefix: '88810',
    codeLabel: 'Nomor BRIVA Tujuan',
    akad: 'Wadi’ah Yad Amanah · Ujrah Jasa Transfer VA',
    instructions: [
      'Buka aplikasi BRImo dan pilih menu Dompet Digital atau BRIVA.',
      'Masukkan nomor BRIVA yang tampil di atas.',
      'Periksa nama akun penerima SAFINA dan konfirmasi pembayaran dengan PIN BRImo.',
    ],
  },
  {
    code: 'VA_BNI',
    name: 'BNI Virtual Account (wondr / Mobile)',
    shortName: 'BNI Virtual Account',
    group: 'bank',
    groupLabel: 'Transfer Bank / VA',
    adminFee: 1000,
    minAmount: 10000,
    maxAmount: 20000000,
    codePrefix: '88100',
    codeLabel: 'Nomor Virtual Account BNI',
    akad: 'Wadi’ah Yad Amanah · Ujrah Jasa Transfer VA',
    instructions: [
      'Buka aplikasi wondr by BNI / BNI Mobile Banking, pilih menu Virtual Account Billing.',
      'Input nomor Virtual Account BNI di atas dan verifikasi tagihan top up.',
      'Selesaikan pembayaran dengan memasukkan Password Transaksi / PIN.',
    ],
  },
  {
    code: 'VA_MANDIRI',
    name: 'Mandiri Virtual Account (Livin’ by Mandiri)',
    shortName: 'Mandiri VA',
    group: 'bank',
    groupLabel: 'Transfer Bank / VA',
    adminFee: 1000,
    minAmount: 10000,
    maxAmount: 20000000,
    codePrefix: '89508',
    codeLabel: 'Nomor Virtual Account Mandiri',
    akad: 'Wadi’ah Yad Amanah · Ujrah Jasa Transfer VA',
    instructions: [
      'Buka aplikasi Livin’ by Mandiri dan pilih menu Top Up / Multipayment.',
      'Cari penyedia jasa "SAFINA Syariah" atau masukkan nomor VA Mandiri di atas.',
      'Periksa nominal dan konfirmasi pembayaran dengan PIN Livin’.',
    ],
  },
  {
    code: 'VA_BANK_LAIN',
    name: 'Bank Lainnya (BI-FAST / ATM Bersama)',
    shortName: 'Bank Lainnya',
    group: 'bank',
    groupLabel: 'Transfer Bank / VA',
    adminFee: 1500,
    minAmount: 10000,
    maxAmount: 20000000,
    codePrefix: '98801',
    codeLabel: 'Nomor Rekening Tujuan Antarbank',
    akad: 'Wadi’ah Yad Amanah · Ujrah Jaringan Kliring',
    instructions: [
      'Pilih menu Transfer Antarbank Online / BI-FAST dari mobile banking atau ATM bank Anda.',
      'Pilih bank tujuan Bank Syariah Indonesia (kode 451) dan masukkan nomor tujuan di atas.',
      'Pastikan nominal sesuai hingga digit terakhir agar saldo masuk otomatis.',
    ],
  },
  {
    code: 'POSPAY',
    name: 'Kantor Pos / Agen PosPay Indonesia',
    shortName: 'Kantor Pos / PosPay',
    group: 'lainnya',
    groupLabel: 'Metode Lainnya',
    adminFee: 2000,
    minAmount: 20000,
    maxAmount: 5000000,
    codePrefix: 'POS-SAF',
    codeLabel: 'Kode Bayar Loket Kantor Pos',
    akad: 'Wadi’ah Yad Amanah · Ujrah Layanan Agen',
    instructions: [
      'Kunjungi loket Kantor Pos atau buka aplikasi PosPay.',
      'Pilih pembayaran E-Wallet SAFINA dan masukkan kode bayar di atas.',
      'Bayar sesuai total tagihan untuk menambah saldo SAFINA secara instan.',
    ],
  },
  {
    code: 'PEGADAIAN_SYARIAH',
    name: 'Pegadaian Syariah / Agen Resmi SAFINA',
    shortName: 'Pegadaian & Agen Syariah',
    group: 'lainnya',
    groupLabel: 'Metode Lainnya',
    adminFee: 0,
    minAmount: 20000,
    maxAmount: 10000000,
    codePrefix: 'AGN-SAF',
    codeLabel: 'Kode Setoran Agen Syariah',
    akad: 'Wadi’ah Yad Amanah · Bebas Biaya Mitra Syariah',
    instructions: [
      'Kunjungi outlet Pegadaian Syariah atau Agen Resmi SAFINA terdekat.',
      'Serahkan kode setoran dan dana tunai sesuai nominal top up Anda.',
      'Agen memproses setoran langsung tanpa biaya admin tambahan.',
    ],
  },
  {
    code: 'KARTU_DEBIT',
    name: 'Kartu Debit Syariah / Jaringan ATM Link',
    shortName: 'Kartu Debit Syariah',
    group: 'lainnya',
    groupLabel: 'Metode Lainnya',
    adminFee: 1000,
    minAmount: 50000,
    maxAmount: 10000000,
    codePrefix: 'ATM-SAF',
    codeLabel: 'Kode Referensi ATM Link / Debit',
    akad: 'Wadi’ah Yad Amanah · Ujrah Gerbang Pembayaran',
    instructions: [
      'Gunakan kartu debit syariah berlogo GPN / ATM Link di mesin ATM terdekat atau portal 3DS.',
      'Pilih menu Uang Elektronik > Isi Ulang SAFINA lalu masukkan kode referensi.',
      'Selesaikan otorisasi OTP bank penerbit kartu debit Anda.',
    ],
  },
];

export const BANK_LIST: BankOption[] = [
  {
    code: 'BSI',
    name: 'Bank Syariah Indonesia (BSI)',
    shortName: 'BSI',
    type: 'syariah',
    adminFee: 0,
    akadNote: 'Wakalah bil Ujrah · Bebas biaya antarbank syariah demo',
  },
  {
    code: 'MUAMALAT',
    name: 'Bank Muamalat Indonesia',
    shortName: 'Muamalat',
    type: 'syariah',
    adminFee: 0,
    akadNote: 'Wakalah · Transfer sesama ekosistem perbankan syariah',
  },
  {
    code: 'MEGA_SYARIAH',
    name: 'Bank Mega Syariah',
    shortName: 'Mega Syariah',
    type: 'syariah',
    adminFee: 2500,
    akadNote: 'Wakalah bil Ujrah · Biaya layanan transfer kliring',
  },
  {
    code: 'BCA_SYARIAH',
    name: 'BCA Syariah',
    shortName: 'BCA Syariah',
    type: 'syariah',
    adminFee: 2500,
    akadNote: 'Wakalah bil Ujrah · Transparan dan bebas riba',
  },
  {
    code: 'PANIN_SYARIAH',
    name: 'Bank Panin Dubai Syariah',
    shortName: 'Panin Dubai Syariah',
    type: 'syariah',
    adminFee: 2500,
    akadNote: 'Wakalah bil Ujrah · Jaringan transfer syariah',
  },
  {
    code: 'BTPN_SYARIAH',
    name: 'Bank BTPN Syariah',
    shortName: 'BTPN Syariah',
    type: 'syariah',
    adminFee: 2500,
    akadNote: 'Wakalah bil Ujrah · Jaringan transfer syariah',
  },
  {
    code: 'BCA',
    name: 'Bank Central Asia (BCA)',
    shortName: 'BCA',
    type: 'konvensional',
    adminFee: 2500,
    akadNote: 'Wakalah bil Ujrah · Biaya jasa transfer antarbank BI-FAST',
  },
  {
    code: 'BRI',
    name: 'Bank Rakyat Indonesia (BRI)',
    shortName: 'BRI',
    type: 'konvensional',
    adminFee: 2500,
    akadNote: 'Wakalah bil Ujrah · Biaya jasa transfer antarbank BI-FAST',
  },
  {
    code: 'BNI',
    name: 'Bank Negara Indonesia (BNI)',
    shortName: 'BNI',
    type: 'konvensional',
    adminFee: 2500,
    akadNote: 'Wakalah bil Ujrah · Biaya jasa transfer antarbank BI-FAST',
  },
  {
    code: 'MANDIRI',
    name: 'Bank Mandiri',
    shortName: 'Mandiri',
    type: 'konvensional',
    adminFee: 2500,
    akadNote: 'Wakalah bil Ujrah · Biaya jasa transfer antarbank BI-FAST',
  },
  {
    code: 'BTN',
    name: 'Bank Tabungan Negara (BTN)',
    shortName: 'BTN',
    type: 'konvensional',
    adminFee: 2500,
    akadNote: 'Wakalah bil Ujrah · Biaya jasa transfer antarbank',
  },
  {
    code: 'CIMB',
    name: 'CIMB Niaga',
    shortName: 'CIMB Niaga',
    type: 'konvensional',
    adminFee: 2500,
    akadNote: 'Wakalah bil Ujrah · Biaya jasa transfer antarbank',
  },
  {
    code: 'DANAMON',
    name: 'Bank Danamon',
    shortName: 'Danamon',
    type: 'konvensional',
    adminFee: 2500,
    akadNote: 'Wakalah bil Ujrah · Biaya jasa transfer antarbank',
  },
  {
    code: 'PERMATA',
    name: 'Permata Bank',
    shortName: 'Permata',
    type: 'konvensional',
    adminFee: 2500,
    akadNote: 'Wakalah bil Ujrah · Biaya jasa transfer antarbank',
  },
];

export const EWALLET_LIST: EwalletOption[] = [
  { code: 'GOPAY', name: 'GoPay', adminFee: 1000, prefixHint: '0812 / ID GoPay' },
  { code: 'DANA', name: 'DANA', adminFee: 1000, prefixHint: '0813 / Nomor HP Terdaftar' },
  { code: 'OVO', name: 'OVO', adminFee: 1000, prefixHint: '0811 / Nomor HP OVO' },
  { code: 'SHOPEEPAY', name: 'ShopeePay', adminFee: 1000, prefixHint: '0852 / Username ShopeePay' },
  { code: 'LINKAJA', name: 'LinkAja Syariah', adminFee: 0, prefixHint: '0815 / Layanan Syariah' },
  { code: 'ISAKU', name: 'i.saku', adminFee: 1000, prefixHint: '0856 / Nomor HP i.saku' },
];

export const BILL_SERVICES: BillServiceOption[] = [
  {
    code: 'PLN_TOKEN',
    name: 'Listrik PLN (Token / Tagihan)',
    category: 'listrik',
    adminFee: 1500,
    customerIdLabel: 'ID Pelanggan / Nomor Meter',
    placeholder: 'Contoh: 53001928374',
    presets: [
      { label: 'Token Rp50.000', amount: 50000 },
      { label: 'Token Rp100.000', amount: 100000 },
      { label: 'Token Rp200.000', amount: 200000 },
      { label: 'Tagihan Pascabayar', amount: 165000 },
    ],
  },
  {
    code: 'PDAM',
    name: 'Air Minum PDAM',
    category: 'air',
    adminFee: 1500,
    customerIdLabel: 'Nomor Pelanggan PDAM',
    placeholder: 'Contoh: 0029184710',
    presets: [
      { label: 'Tagihan Standar', amount: 85000 },
      { label: 'Tagihan Rumah Tangga', amount: 120000 },
    ],
  },
  {
    code: 'INTERNET',
    name: 'Internet & TV Kabel',
    category: 'internet',
    adminFee: 1500,
    customerIdLabel: 'Nomor Layanan Internet',
    placeholder: 'Contoh: 122809123412',
    presets: [
      { label: 'Paket 30 Mbps', amount: 275000 },
      { label: 'Paket 50 Mbps', amount: 345000 },
    ],
  },
  {
    code: 'PULSA',
    name: 'Pulsa Seluler',
    category: 'pulsa',
    adminFee: 500,
    customerIdLabel: 'Nomor Handphone',
    placeholder: 'Contoh: 081234567890',
    presets: [
      { label: 'Pulsa Rp25.000', amount: 25000 },
      { label: 'Pulsa Rp50.000', amount: 50000 },
      { label: 'Pulsa Rp100.000', amount: 100000 },
    ],
  },
  {
    code: 'PAKET_DATA',
    name: 'Paket Data Internet',
    category: 'paket_data',
    adminFee: 500,
    customerIdLabel: 'Nomor Handphone',
    placeholder: 'Contoh: 081234567890',
    presets: [
      { label: 'Kuota 15 GB / 30 Hari', amount: 55000 },
      { label: 'Kuota 35 GB / 30 Hari', amount: 85000 },
      { label: 'Kuota 75 GB / 30 Hari', amount: 135000 },
    ],
  },
  {
    code: 'BPJS',
    name: 'BPJS Kesehatan',
    category: 'bpjs',
    adminFee: 1500,
    customerIdLabel: 'Nomor Virtual Account Keluarga',
    placeholder: 'Contoh: 8888801234567890',
    presets: [
      { label: 'Kelas 3 (1 Jiwa)', amount: 35000 },
      { label: 'Kelas 2 (1 Jiwa)', amount: 100000 },
      { label: 'Kelas 1 (1 Jiwa)', amount: 150000 },
    ],
  },
];

export const SOCIAL_PROGRAMS: SocialProgram[] = [
  {
    id: 'prog-edu-1',
    category: 'pendidikan',
    categoryLabel: 'Bantuan Pendidikan',
    title: 'Beasiswa Santri & Mahasiswa Prasejahtera',
    institution: 'LAZ Amanah Nusantara (Simulasi Demo)',
    purpose: 'Mendukung biaya kuliah, buku ajar, dan asrama bagi mahasiswa berprestasi dari keluarga prasejahtera.',
    targetAmount: 150000000,
    collectedAmount: 98500000,
    status: 'Aktif · Tersalurkan Berkala',
    imageUrl: '/src/assets/images/program_pendidikan_umat_1796280941268.jpg',
    akad: 'Hibah / Sedekah Terikat (Muqayyadah)',
  },
  {
    id: 'prog-ibadah-1',
    category: 'ibadah',
    categoryLabel: 'Pembangunan Fasilitas Ibadah',
    title: 'Renovasi Masjid & Penyediaan Air Bersih Wudu',
    institution: 'Badan Wakaf Masjid Pelosok (Simulasi Demo)',
    purpose: 'Pengadaan sumur bor air bersih, tempat wudu ramah lansia, dan perbaikan atap masjid desa.',
    targetAmount: 200000000,
    collectedAmount: 142000000,
    status: 'Aktif · Penggalangan Berjalan',
    imageUrl: '/src/assets/images/program_masjid_ibadah_1796280939766.jpg',
    akad: 'Wakaf Tunai / Infak Infrastruktur Ibadah',
  },
  {
    id: 'prog-ekonomi-1',
    category: 'ekonomi',
    categoryLabel: 'Pemberdayaan Ekonomi Umat',
    title: 'Modal Kerja Qardhul Hasan UMKM Mikro',
    institution: 'Baitul Maal SAFINA Peduli (Simulasi Demo)',
    purpose: 'Pembiayaan bergulir tanpa bunga (0% riba) untuk pedagang kecil, perajin, dan kedai rumahan.',
    targetAmount: 120000000,
    collectedAmount: 84250000,
    status: 'Aktif · Tersalurkan Berkala',
    imageUrl: '/src/assets/images/program_ekonomi_syariah_1796280941260.jpg',
    akad: 'Qardhul Hasan & Zakat Produktif',
  },
  {
    id: 'prog-kemanusiaan-1',
    category: 'kemanusiaan',
    categoryLabel: 'Bantuan Kemanusiaan',
    title: 'Tanggap Darurat Pangan & Obat Wilayah Terdampak',
    institution: 'Relawan Kemanusiaan Sinergi (Simulasi Demo)',
    purpose: 'Distribusi paket sembako bergizi, air mineral, dan perlengkapan medis untuk penyintas bencana.',
    targetAmount: 100000000,
    collectedAmount: 76400000,
    status: 'Aktif · Tersalurkan Berkala',
    akad: 'Sedekah Kemanusiaan',
  },
  {
    id: 'prog-masyarakat-1',
    category: 'masyarakat',
    categoryLabel: 'Bantuan Masyarakat Membutuhkan',
    title: 'Paket Sembako Lansia & Pekerja Harian',
    institution: 'Komunitas Berbagi Jakarta (Simulasi Demo)',
    purpose: 'Penyaluran beras dan kebutuhan pokok bulanan bagi keluarga dhuafa dan lansia sebatang kara.',
    targetAmount: 75000000,
    collectedAmount: 53800000,
    status: 'Aktif · Penggalangan Berjalan',
    akad: 'Infak & Sedekah Pangan',
  },
];
