import { useState, useEffect } from 'react';
import {
  Building2,
  Wallet,
  Users,
  QrCode,
  Receipt,
  Search,
  CheckCircle2,
  Camera,
  ArrowRight,
  Info,
  PlusCircle,
  Copy,
  Check,
  Store,
  Landmark,
  CreditCard,
} from 'lucide-react';
import {
  BANK_LIST,
  EWALLET_LIST,
  BILL_SERVICES,
  TOPUP_CHANNELS,
  type BankOption,
  type EwalletOption,
  type BillServiceOption,
  type TopUpChannelOption,
} from '../data/demoCatalog';
import type { SafinaAppState, TransactionCategory, TransactionRecord } from '../types/safina';
import { formatRupiah } from '../utils/formatters';
import { PinVerificationModal } from './PinVerificationModal';

type PaySubmenu = 'topup' | 'bank' | 'ewallet' | 'safina' | 'qris' | 'tagihan' | 'pulsa';

interface PayTransferViewProps {
  state: SafinaAppState;
  initialSubmenu?: string;
  onExecuteTransaction: (payload: {
    idempotencyKey: string;
    pin: string;
    otpCode?: string;
    category: TransactionCategory;
    title: string;
    recipientName: string;
    recipientAccount: string;
    institution: string;
    amount: number;
    adminFee: number;
    note: string;
    akad: string;
    isNonPriority?: boolean;
  }) => Promise<TransactionRecord>;
  onExecuteTopup: (payload: {
    idempotencyKey: string;
    channelCode: string;
    amount: number;
    paymentCode: string;
    note?: string;
  }) => Promise<TransactionRecord>;
  onTransactionSuccess: (trx: TransactionRecord) => void;
}

const DEMO_RECIPIENT_DIRECTORY: Record<string, string> = {
  '081290001122': 'Siti Aminah',
  '081345678901': 'Ahmad Fauzan',
  'SAF-8801-3310': 'Nadia Rahmawati',
  'SAF-8801-7721': 'Budi Santoso',
  '1234567890': 'Hendra Wijaya',
  '7001234567': 'Koperasi Amanah Sejahtera',
};

const QRIS_MERCHANTS = [
  {
    id: 'QRIS-WARUNG-01',
    name: 'Warung Kopi & Roti Halalan',
    category: 'Kuliner & Gaya Hidup',
    suggestedAmount: 35000,
    isNonPriority: true,
  },
  {
    id: 'QRIS-TOKO-02',
    name: 'Minimarket Berkah Mart',
    category: 'Kebutuhan Harian',
    suggestedAmount: 65000,
    isNonPriority: false,
  },
  {
    id: 'QRIS-FASHION-03',
    name: 'Butik Busana Muslimah Al-Huda',
    category: 'Belanja Nonprioritas',
    suggestedAmount: 185000,
    isNonPriority: true,
  },
];

function resolveDemoRecipientName(account: string, prefix: string): string {
  const clean = account.trim();
  if (DEMO_RECIPIENT_DIRECTORY[clean]) return DEMO_RECIPIENT_DIRECTORY[clean];
  const digits = clean.replace(/\D/g, '');
  if (digits.length < 6) return '';
  const sampleNames = [
    'Muhammad Rizky Pratama',
    'Nurul Hidayah',
    'Fajar Kurniawan',
    'Dewi Kartika Sari',
    'Abdullah Hakim',
  ];
  const idx = Number(digits.slice(-2)) % sampleNames.length;
  return `${sampleNames[idx]} (${prefix} Demo)`;
}

export function PayTransferView({
  state,
  initialSubmenu,
  onExecuteTransaction,
  onExecuteTopup,
  onTransactionSuccess,
}: PayTransferViewProps) {
  const [submenu, setSubmenu] = useState<'topup' | 'bank' | 'ewallet' | 'safina' | 'qris' | 'tagihan'>(() =>
    initialSubmenu === 'pulsa'
      ? 'tagihan'
      : initialSubmenu === 'topup' ||
          initialSubmenu === 'ewallet' ||
          initialSubmenu === 'safina' ||
          initialSubmenu === 'qris' ||
          initialSubmenu === 'tagihan'
        ? initialSubmenu
        : 'bank'
  );

  // Top up state
  const [topupGroupFilter, setTopupGroupFilter] = useState<'semua' | 'ritel' | 'bank' | 'lainnya'>('semua');
  const [topupSearch, setTopupSearch] = useState('');
  const [selectedTopupChannel, setSelectedTopupChannel] = useState<TopUpChannelOption>(TOPUP_CHANNELS[0]);
  const [generatedTopupCode, setGeneratedTopupCode] = useState<string>('');
  const [topupIdempotencyKey, setTopupIdempotencyKey] = useState<string>('');
  const [topupSubmitting, setTopupSubmitting] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Bank transfer state
  const [bankFilter, setBankFilter] = useState<'semua' | 'syariah' | 'konvensional'>('semua');
  const [bankSearch, setBankSearch] = useState('');
  const [selectedBank, setSelectedBank] = useState<BankOption>(BANK_LIST[0]);

  // E-Wallet transfer state
  const [selectedEwallet, setSelectedEwallet] = useState<EwalletOption>(EWALLET_LIST[0]);

  // Bill & Pulsa state
  const [selectedBill, setSelectedBill] = useState<BillServiceOption>(
    initialSubmenu === 'pulsa'
      ? BILL_SERVICES.find((b) => b.code === 'PULSA') || BILL_SERVICES[0]
      : BILL_SERVICES[0]
  );

  // QRIS state
  const [qrisScanning, setQrisScanning] = useState(false);
  const [selectedMerchant, setSelectedMerchant] = useState(QRIS_MERCHANTS[0]);
  const [qrisNonPriority, setQrisNonPriority] = useState(true);

  // Shared form fields
  const [accountNumber, setAccountNumber] = useState('');
  const [validatedName, setValidatedName] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [stepReview, setStepReview] = useState(false);

  // PIN modal state
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState('');

  useEffect(() => {
    if (initialSubmenu === 'pulsa') {
      setSubmenu('tagihan');
      setSelectedBill(BILL_SERVICES.find((b) => b.code === 'PULSA') || BILL_SERVICES[0]);
    } else if (
      initialSubmenu === 'topup' ||
      initialSubmenu === 'bank' ||
      initialSubmenu === 'ewallet' ||
      initialSubmenu === 'safina' ||
      initialSubmenu === 'qris' ||
      initialSubmenu === 'tagihan'
    ) {
      setSubmenu(initialSubmenu);
    }
    setStepReview(false);
    setGeneratedTopupCode('');
    setFormError(null);
  }, [initialSubmenu]);

  const switchSubmenu = (next: Exclude<PaySubmenu, 'pulsa'>) => {
    setSubmenu(next);
    setAccountNumber('');
    setValidatedName('');
    setAmountInput('');
    setNote('');
    setFormError(null);
    setStepReview(false);
    setGeneratedTopupCode('');
    setCopiedCode(false);
  };

  const filteredBanks = BANK_LIST.filter((b) => {
    const matchType = bankFilter === 'semua' || b.type === bankFilter;
    const matchQuery =
      !bankSearch.trim() ||
      b.name.toLowerCase().includes(bankSearch.toLowerCase()) ||
      b.shortName.toLowerCase().includes(bankSearch.toLowerCase());
    return matchType && matchQuery;
  });

  const handleValidateRecipient = () => {
    setFormError(null);
    const trimmed = accountNumber.trim();
    if (trimmed.length < 6) {
      setFormError('Masukkan minimal 6 digit nomor rekening, nomor HP, atau ID akun.');
      return;
    }
    const prefix =
      submenu === 'bank'
        ? selectedBank.shortName
        : submenu === 'ewallet'
          ? selectedEwallet.name
          : submenu === 'safina'
            ? 'SAFINA'
            : selectedBill.name;
    const found = resolveDemoRecipientName(trimmed, prefix);
    if (!found) {
      setFormError('Format nomor tujuan tidak dikenali untuk validasi demo.');
      return;
    }
    setValidatedName(found);
  };

  const filteredTopupChannels = TOPUP_CHANNELS.filter((ch) => {
    const matchGroup = topupGroupFilter === 'semua' || ch.group === topupGroupFilter;
    const matchQuery =
      !topupSearch.trim() ||
      ch.name.toLowerCase().includes(topupSearch.toLowerCase()) ||
      ch.shortName.toLowerCase().includes(topupSearch.toLowerCase()) ||
      ch.groupLabel.toLowerCase().includes(topupSearch.toLowerCase());
    return matchGroup && matchQuery;
  });

  const parsedAmount = Number(amountInput.replace(/\D/g, '')) || 0;

  const currentAdminFee =
    submenu === 'topup'
      ? selectedTopupChannel.adminFee
      : submenu === 'bank'
        ? selectedBank.adminFee
        : submenu === 'ewallet'
          ? selectedEwallet.adminFee
          : submenu === 'tagihan'
            ? selectedBill.adminFee
            : 0;

  const totalAmount = parsedAmount + currentAdminFee;

  const getTransactionMeta = (): {
    category: TransactionCategory;
    title: string;
    recipientName: string;
    recipientAccount: string;
    institution: string;
    akad: string;
    isNonPriority: boolean;
  } => {
    if (submenu === 'bank') {
      return {
        category:
          selectedBank.type === 'syariah'
            ? 'transfer_bank_syariah'
            : 'transfer_bank_konvensional',
        title: `Transfer ke ${selectedBank.shortName}`,
        recipientName: validatedName || 'Penerima Bank Demo',
        recipientAccount: accountNumber.trim(),
        institution: selectedBank.name,
        akad: selectedBank.akadNote.split('·')[0].trim(),
        isNonPriority: false,
      };
    }
    if (submenu === 'ewallet') {
      return {
        category: 'transfer_ewallet',
        title: `Top Up ${selectedEwallet.name}`,
        recipientName: validatedName || `Akun ${selectedEwallet.name}`,
        recipientAccount: accountNumber.trim(),
        institution: selectedEwallet.name,
        akad: 'Wakalah bil Ujrah',
        isNonPriority: false,
      };
    }
    if (submenu === 'safina') {
      return {
        category: 'transfer_safina',
        title: `Transfer Sesama SAFINA`,
        recipientName: validatedName || 'Pengguna SAFINA',
        recipientAccount: accountNumber.trim(),
        institution: 'SAFINA Dompet Syariah',
        akad: 'Wakalah (Bebas Biaya)',
        isNonPriority: false,
      };
    }
    if (submenu === 'qris') {
      return {
        category: 'qris',
        title: `QRIS — ${selectedMerchant.name}`,
        recipientName: selectedMerchant.name,
        recipientAccount: selectedMerchant.id,
        institution: 'QRIS Merchant Nasional (Demo)',
        akad: 'Bai’ / Jual Beli Tunai',
        isNonPriority: qrisNonPriority,
      };
    }
    return {
      category: 'tagihan',
      title: `Bayar ${selectedBill.name}`,
      recipientName: validatedName || `Pelanggan ${selectedBill.name}`,
      recipientAccount: accountNumber.trim(),
      institution: selectedBill.name,
      akad: 'Wakalah bil Ujrah',
      isNonPriority: false,
    };
  };

  const handleProceedReview = () => {
    setFormError(null);
    if (submenu !== 'qris') {
      if (!accountNumber.trim() || accountNumber.trim().length < 6) {
        setFormError('Nomor rekening, HP, atau ID pelanggan wajib diisi (minimal 6 karakter).');
        return;
      }
      if (!validatedName) {
        const autoName = resolveDemoRecipientName(
          accountNumber.trim(),
          submenu === 'bank'
            ? selectedBank.shortName
            : submenu === 'ewallet'
              ? selectedEwallet.name
              : submenu === 'safina'
                ? 'SAFINA'
                : selectedBill.name
        );
        if (!autoName) {
          setFormError('Validasi penerima gagal. Periksa nomor tujuan Anda.');
          return;
        }
        setValidatedName(autoName);
      }
    }
    if (parsedAmount < 1000) {
      setFormError('Minimal nominal transaksi adalah Rp1.000.');
      return;
    }
    if (totalAmount > state.wallet.balance) {
      setFormError(
        `Saldo tidak mencukupi. Saldo aktif ${formatRupiah(state.wallet.balance)}, total dibutuhkan ${formatRupiah(totalAmount)}.`
      );
      return;
    }
    setStepReview(true);
  };

  const handleOpenPin = () => {
    setIdempotencyKey(`trx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
    setPinModalOpen(true);
  };

  const handlePinConfirm = async (pin: string, otpCode?: string) => {
    const meta = getTransactionMeta();
    const trx = await onExecuteTransaction({
      idempotencyKey,
      pin,
      otpCode,
      category: meta.category,
      title: meta.title,
      recipientName: meta.recipientName,
      recipientAccount: meta.recipientAccount,
      institution: meta.institution,
      amount: parsedAmount,
      adminFee: currentAdminFee,
      note: note.trim(),
      akad: meta.akad,
      isNonPriority: meta.isNonPriority,
    });
    setPinModalOpen(false);
    setStepReview(false);
    setAccountNumber('');
    setValidatedName('');
    setAmountInput('');
    setNote('');
    onTransactionSuccess(trx);
  };

  const handleGenerateTopupCode = () => {
    setFormError(null);
    if (
      parsedAmount < selectedTopupChannel.minAmount ||
      parsedAmount > selectedTopupChannel.maxAmount
    ) {
      setFormError(
        `Nominal top up untuk ${selectedTopupChannel.shortName} harus antara ${formatRupiah(selectedTopupChannel.minAmount)} dan ${formatRupiah(selectedTopupChannel.maxAmount)}.`
      );
      return;
    }
    const phoneDigits = state.profile.phone.replace(/\D/g, '').slice(-8) || '81234567';
    const rand4 = String(Math.floor(1000 + Math.random() * 9000));
    const code =
      selectedTopupChannel.group === 'bank'
        ? `${selectedTopupChannel.codePrefix}${phoneDigits}${rand4.slice(0, 2)}`
        : `${selectedTopupChannel.codePrefix}-${phoneDigits.slice(-4)}-${rand4}`;
    setGeneratedTopupCode(code);
    setTopupIdempotencyKey(`topup-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
    setCopiedCode(false);
  };

  const handleConfirmTopupDemo = async () => {
    if (!generatedTopupCode || parsedAmount <= 0) return;
    setFormError(null);
    setTopupSubmitting(true);
    try {
      const trx = await onExecuteTopup({
        idempotencyKey: topupIdempotencyKey,
        channelCode: selectedTopupChannel.code,
        amount: parsedAmount,
        paymentCode: generatedTopupCode,
        note: note.trim(),
      });
      setGeneratedTopupCode('');
      setAmountInput('');
      setNote('');
      setCopiedCode(false);
      onTransactionSuccess(trx);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal memproses top up saldo.');
    } finally {
      setTopupSubmitting(false);
    }
  };

  const handleCopyTopupCode = async () => {
    if (!generatedTopupCode) return;
    try {
      await navigator.clipboard.writeText(generatedTopupCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setCopiedCode(false);
    }
  };

  const metaPreview = getTransactionMeta();

  const submenuItems: { id: Exclude<PaySubmenu, 'pulsa'>; label: string; icon: typeof Building2 }[] = [
    { id: 'topup', label: 'Top Up Saldo', icon: PlusCircle },
    { id: 'bank', label: 'Transfer Bank', icon: Building2 },
    { id: 'ewallet', label: 'Transfer E-Wallet', icon: Wallet },
    { id: 'safina', label: 'Sesama SAFINA', icon: Users },
    { id: 'qris', label: 'QRIS', icon: QrCode },
    { id: 'tagihan', label: 'Tagihan & Pulsa', icon: Receipt },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#4A7C66]">
            Layanan Isi Saldo, Pembayaran & Transfer · Mode Demonstrasi (DEMO)
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#10231C]">
            {submenu === 'topup' ? 'Top Up Saldo SAFINA' : 'Bayar & Transfer'}
          </h1>
        </div>
        <div className="text-sm text-[#4F685D]">
          Saldo Tersedia:{' '}
          <strong className="font-mono-num text-[#0D4A36]">
            {formatRupiah(state.wallet.balance)}
          </strong>
        </div>
      </div>

      {/* Submenu Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-[#EAF2ED] rounded-2xl">
        {submenuItems.map((item) => {
          const Icon = item.icon;
          const active = submenu === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => switchSubmenu(item.id)}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0D4A36] text-white shadow-xs'
                  : 'text-[#39554A] hover:bg-white/70 hover:text-[#0D4A36]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Area */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#DCE6E0] p-6 space-y-5">
          {/* Submenu 0: Top Up Saldo */}
          {submenu === 'topup' && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#10231C]">
                    Pilih Kanal Top Up Saldo
                  </h2>
                  <p className="text-xs text-[#546E63] mt-0.5">
                    Isi saldo melalui gerai Indomaret, Alfamart, Virtual Account Bank, atau metode lainnya
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F2F7F4] rounded-xl">
                {(
                  [
                    { id: 'semua', label: 'Semua' },
                    { id: 'ritel', label: 'Indomaret & Alfamart' },
                    { id: 'bank', label: 'Bank (VA)' },
                    { id: 'lainnya', label: 'Lainnya' },
                  ] as const
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setTopupGroupFilter(g.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                      topupGroupFilter === g.id
                        ? 'bg-white text-[#0D4A36] shadow-xs'
                        : 'text-[#546E63] hover:text-[#10231C]'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-[#5D786C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={topupSearch}
                  onChange={(e) => setTopupSearch(e.target.value)}
                  placeholder="Cari metode top up (mis. Indomaret, Alfamart, BSI, BCA, BRI, PosPay)..."
                  className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl border border-[#CEDBD4] text-sm focus:outline-none focus:border-[#0D4A36]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
                {filteredTopupChannels.map((ch) => {
                  const selected = selectedTopupChannel.code === ch.code;
                  const ChannelIcon =
                    ch.group === 'ritel'
                      ? Store
                      : ch.group === 'bank'
                        ? Landmark
                        : CreditCard;
                  return (
                    <button
                      key={ch.code}
                      type="button"
                      onClick={() => {
                        setSelectedTopupChannel(ch);
                        setGeneratedTopupCode('');
                        setFormError(null);
                      }}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#0D4A36] bg-[#EFF5F2]'
                          : 'border-[#E2EBE6] hover:bg-[#F7FAF8]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#10231C] flex items-center gap-1.5 truncate">
                          <ChannelIcon className="w-3.5 h-3.5 text-[#0D4A36] shrink-0" />
                          <span className="truncate">{ch.shortName}</span>
                        </span>
                        <span className="text-[11px] font-medium text-[#4A7C66] whitespace-nowrap">
                          {ch.groupLabel}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#546E63] truncate">{ch.name}</p>
                      <p className="mt-1 text-[11px] font-mono-num text-[#0D4A36]">
                        Biaya Admin: {ch.adminFee === 0 ? 'Gratis' : formatRupiah(ch.adminFee)}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div>
                <p className="text-xs font-medium text-[#4F685D] mb-2">Pilihan Nominal Cepat:</p>
                <div className="flex flex-wrap gap-2">
                  {[50000, 100000, 200000, 500000, 1000000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setAmountInput(String(preset));
                        setGeneratedTopupCode('');
                        setFormError(null);
                      }}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-mono-num font-semibold cursor-pointer ${
                        parsedAmount === preset
                          ? 'border-[#0D4A36] bg-[#EFF5F2] text-[#0D4A36]'
                          : 'border-[#CEDBD4] hover:border-[#0D4A36] hover:bg-[#EFF5F2] text-[#10231C]'
                      }`}
                    >
                      {formatRupiah(preset)}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
          {/* Submenu 1: Bank Transfer */}
          {submenu === 'bank' && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-[#10231C]">
                  Transfer Antar Bank (Syariah & Konvensional)
                </h2>
                <div className="flex items-center gap-1 p-1 bg-[#F2F7F4] rounded-xl">
                  {(['semua', 'syariah', 'konvensional'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setBankFilter(f)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize whitespace-nowrap cursor-pointer ${
                        bankFilter === f
                          ? 'bg-white text-[#0D4A36] shadow-xs'
                          : 'text-[#546E63] hover:text-[#10231C]'
                      }`}
                    >
                      {f === 'semua' ? 'Semua' : f === 'syariah' ? 'Bank Syariah' : 'Konvensional'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-[#5D786C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={bankSearch}
                  onChange={(e) => setBankSearch(e.target.value)}
                  placeholder="Cari nama bank tujuan (mis. BSI, BCA, BRI, Muamalat)..."
                  className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl border border-[#CEDBD4] text-sm focus:outline-none focus:border-[#0D4A36]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
                {filteredBanks.map((bank) => {
                  const selected = selectedBank.code === bank.code;
                  return (
                    <button
                      key={bank.code}
                      type="button"
                      onClick={() => {
                        setSelectedBank(bank);
                        setValidatedName('');
                      }}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#0D4A36] bg-[#EFF5F2]'
                          : 'border-[#E2EBE6] hover:bg-[#F7FAF8]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#10231C] truncate">
                          {bank.shortName}
                        </span>
                        <span className="text-[11px] font-medium text-[#4A7C66] whitespace-nowrap">
                          {bank.type === 'syariah' ? 'Syariah' : 'Konvensional'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#546E63] truncate">{bank.name}</p>
                      <p className="mt-1 text-[11px] font-mono-num text-[#0D4A36]">
                        Biaya Admin: {bank.adminFee === 0 ? 'Gratis' : formatRupiah(bank.adminFee)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* Submenu 2: E-Wallet Transfer */}
          {submenu === 'ewallet' && (
            <>
              <h2 className="font-display text-lg font-bold text-[#10231C]">
                Transfer Antar E-Wallet
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {EWALLET_LIST.map((ew) => {
                  const selected = selectedEwallet.code === ew.code;
                  return (
                    <button
                      key={ew.code}
                      type="button"
                      onClick={() => {
                        setSelectedEwallet(ew);
                        setValidatedName('');
                      }}
                      className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#0D4A36] bg-[#EFF5F2]'
                          : 'border-[#E2EBE6] hover:bg-[#F7FAF8]'
                      }`}
                    >
                      <p className="text-sm font-bold text-[#10231C]">{ew.name}</p>
                      <p className="mt-1 text-[11px] font-mono-num text-[#0D4A36]">
                        Admin: {ew.adminFee === 0 ? 'Gratis' : formatRupiah(ew.adminFee)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* Submenu 3: Sesama SAFINA */}
          {submenu === 'safina' && (
            <>
              <h2 className="font-display text-lg font-bold text-[#10231C]">
                Transfer Sesama SAFINA (Bebas Biaya)
              </h2>
              <p className="text-xs text-[#546E63]">
                Gunakan nomor HP atau ID pengguna SAFINA (contoh coba: <span className="font-mono-num font-semibold text-[#0D4A36]">081290001122</span> atau <span className="font-mono-num font-semibold text-[#0D4A36]">SAF-8801-3310</span>).
              </p>
            </>
          )}

          {/* Submenu 4: QRIS */}
          {submenu === 'qris' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-[#10231C]">
                  Pembayaran QRIS (Simulasi)
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setQrisScanning(true);
                    setTimeout(() => {
                      const next = QRIS_MERCHANTS[Math.floor(Math.random() * QRIS_MERCHANTS.length)];
                      setSelectedMerchant(next);
                      setAmountInput(String(next.suggestedAmount));
                      setQrisNonPriority(next.isNonPriority);
                      setQrisScanning(false);
                    }, 700);
                  }}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#EFF5F2] hover:bg-[#DCEAE3] text-xs font-semibold text-[#0D4A36] flex items-center gap-1.5 cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>{qrisScanning ? 'Memindai QR...' : 'Simulasi Pindai QRIS'}</span>
                </button>
              </div>

              {/* Stylized QRIS Frame */}
              <div className="rounded-2xl bg-[#F7FAF8] border border-[#DCE6E0] p-5 flex flex-col sm:flex-row items-center gap-5">
                <div className="w-32 h-32 rounded-xl bg-white border border-[#CEDBD4] p-3 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 80 80" className="w-full h-full text-[#0D4A36]" aria-hidden="true">
                    <rect x="4" y="4" width="22" height="22" rx="3" fill="none" stroke="currentColor" strokeWidth="4" />
                    <rect x="11" y="11" width="8" height="8" fill="currentColor" />
                    <rect x="54" y="4" width="22" height="22" rx="3" fill="none" stroke="currentColor" strokeWidth="4" />
                    <rect x="61" y="11" width="8" height="8" fill="currentColor" />
                    <rect x="4" y="54" width="22" height="22" rx="3" fill="none" stroke="currentColor" strokeWidth="4" />
                    <rect x="11" y="61" width="8" height="8" fill="currentColor" />
                    <rect x="34" y="8" width="6" height="6" fill="currentColor" />
                    <rect x="34" y="20" width="12" height="6" fill="currentColor" />
                    <rect x="8" y="34" width="12" height="6" fill="currentColor" />
                    <rect x="28" y="34" width="24" height="12" fill="#C59B38" />
                    <rect x="58" y="34" width="14" height="6" fill="currentColor" />
                    <rect x="34" y="54" width="8" height="22" fill="currentColor" />
                    <rect x="48" y="54" width="24" height="8" fill="currentColor" />
                    <rect x="54" y="68" width="18" height="8" fill="currentColor" />
                  </svg>
                </div>
                <div className="flex-1 space-y-2 text-sm">
                  <p className="text-xs font-medium text-[#4A7C66]">Pilih Merchant QRIS Simulasi:</p>
                  <div className="space-y-1.5">
                    {QRIS_MERCHANTS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setSelectedMerchant(m);
                          setAmountInput(String(m.suggestedAmount));
                          setQrisNonPriority(m.isNonPriority);
                        }}
                        className={`w-full px-3 py-2 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                          selectedMerchant.id === m.id
                            ? 'border-[#0D4A36] bg-white font-semibold text-[#0D4A36]'
                            : 'border-transparent hover:bg-white/70 text-[#39554A]'
                        }`}
                      >
                        {m.name} · {m.category} ({formatRupiah(m.suggestedAmount)})
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-[#39554A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={qrisNonPriority}
                  onChange={(e) => setQrisNonPriority(e.target.checked)}
                  className="w-4 h-4 accent-[#0D4A36] rounded"
                />
                <span>Tandai sebagai belanja nonprioritas (memperbarui pemantauan Anti-Israf)</span>
              </label>
            </div>
          )}

          {/* Submenu 5: Tagihan & Pulsa */}
          {submenu === 'tagihan' && (
            <>
              <h2 className="font-display text-lg font-bold text-[#10231C]">
                Pembayaran Tagihan, Pulsa & Paket Data
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {BILL_SERVICES.map((svc) => {
                  const selected = selectedBill.code === svc.code;
                  return (
                    <button
                      key={svc.code}
                      type="button"
                      onClick={() => {
                        setSelectedBill(svc);
                        setValidatedName('');
                        setAmountInput(svc.presets?.[0] ? String(svc.presets[0].amount) : '');
                      }}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#0D4A36] bg-[#EFF5F2]'
                          : 'border-[#E2EBE6] hover:bg-[#F7FAF8]'
                      }`}
                    >
                      <p className="text-xs font-bold text-[#10231C]">{svc.name}</p>
                      <p className="mt-1 text-[11px] font-mono-num text-[#546E63]">
                        Admin: {formatRupiah(svc.adminFee)}
                      </p>
                    </button>
                  );
                })}
              </div>
              {selectedBill.presets && (
                <div>
                  <p className="text-xs font-medium text-[#4F685D] mb-2">Pilihan Nominal Cepat:</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedBill.presets.map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => setAmountInput(String(p.amount))}
                        className="px-3 py-1.5 rounded-lg border border-[#CEDBD4] hover:border-[#0D4A36] hover:bg-[#EFF5F2] text-xs font-medium text-[#10231C] cursor-pointer"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* Recipient Account & Validation */}
          {submenu !== 'qris' && submenu !== 'topup' && (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-[#10231C]">
                {submenu === 'bank'
                  ? 'Nomor Rekening Tujuan'
                  : submenu === 'ewallet'
                    ? `Nomor HP / ID Akun ${selectedEwallet.name}`
                    : submenu === 'safina'
                      ? 'Nomor HP atau ID Pengguna SAFINA'
                      : selectedBill.customerIdLabel}
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => {
                    setAccountNumber(e.target.value);
                    setValidatedName('');
                    setStepReview(false);
                  }}
                  placeholder={
                    submenu === 'bank'
                      ? 'Contoh: 7001234567'
                      : submenu === 'ewallet'
                        ? selectedEwallet.prefixHint
                        : submenu === 'safina'
                          ? 'Contoh: 081290001122 / SAF-8801-3310'
                          : selectedBill.placeholder
                  }
                  className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] font-mono-num text-sm focus:outline-none focus:border-[#0D4A36]"
                />
                <button
                  type="button"
                  onClick={handleValidateRecipient}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-[#0D4A36] text-xs font-semibold text-[#0D4A36] hover:bg-[#EFF5F2] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Cek Tujuan
                </button>
              </div>
              {validatedName && (
                <div className="flex items-center gap-2 text-xs text-[#15803D] font-medium pt-1">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Nama Penerima Tervalidasi (Demo): {validatedName}</span>
                </div>
              )}
            </div>
          )}

          {/* Nominal & Catatan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#10231C] mb-1.5">
                {submenu === 'topup' ? 'Nominal Top Up (Rp)' : 'Nominal Transaksi (Rp)'}
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={amountInput}
                onChange={(e) => {
                  setAmountInput(e.target.value.replace(/\D/g, ''));
                  setStepReview(false);
                  setGeneratedTopupCode('');
                }}
                placeholder={submenu === 'topup' ? 'Contoh: 100000' : 'Contoh: 100000'}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] font-mono-num text-sm focus:outline-none focus:border-[#0D4A36]"
              />
              {submenu === 'topup' && (
                <p className="mt-1 text-[11px] text-[#546E63]">
                  Min {formatRupiah(selectedTopupChannel.minAmount)} · Maks{' '}
                  {formatRupiah(selectedTopupChannel.maxAmount)}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-[#10231C] mb-1.5">
                Catatan (Opsional)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  submenu === 'topup'
                    ? 'Contoh: Dana kebutuhan pekan ini'
                    : 'Contoh: Pembayaran keluarga'
                }
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] text-sm focus:outline-none focus:border-[#0D4A36]"
              />
            </div>
          </div>

          {formError && (
            <div role="alert" className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-xs text-[#B91C1C]">
              {formError}
            </div>
          )}

          {submenu === 'topup' ? (
            <button
              type="button"
              onClick={handleGenerateTopupCode}
              className="w-full min-h-[46px] px-5 py-3 rounded-xl bg-[#0D4A36] hover:bg-[#093828] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                {selectedTopupChannel.group === 'bank'
                  ? 'Buat Nomor Virtual Account'
                  : 'Buat Kode Pembayaran'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleProceedReview}
              className="w-full min-h-[46px] px-5 py-3 rounded-xl bg-[#0D4A36] hover:bg-[#093828] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Tinjau Ringkasan Transaksi</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Summary & Confirmation Card */}
        {submenu === 'topup' ? (
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#DCE6E0] p-6 space-y-5">
            <div>
              <h3 className="font-display text-base font-bold text-[#10231C]">
                Rincian & Instruksi Top Up
              </h3>
              <p className="text-xs text-[#546E63] mt-0.5">
                {selectedTopupChannel.name} · {selectedTopupChannel.groupLabel}
              </p>
            </div>

            {generatedTopupCode && (
              <div className="rounded-xl bg-[#EFF5F2] border border-[#BFD3C8] p-4 space-y-2">
                <p className="text-xs font-medium text-[#4A7C66]">
                  {selectedTopupChannel.codeLabel}
                </p>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-num text-lg font-bold text-[#0D4A36] tracking-wide break-all">
                    {generatedTopupCode}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyTopupCode}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white border border-[#CEDBD4] hover:border-[#0D4A36] text-xs font-semibold text-[#0D4A36] flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCode ? 'Tersalin' : 'Salin'}</span>
                  </button>
                </div>
                <p className="text-[11px] text-[#546E63]">
                  Akun tujuan: {state.profile.fullName} ({state.profile.safinaId})
                </p>
              </div>
            )}

            <div className="space-y-3 text-sm border-t border-b border-[#E6EFEA] py-4">
              <div className="flex justify-between gap-3">
                <span className="text-[#546E63]">Metode Top Up</span>
                <span className="font-semibold text-[#10231C] text-right">
                  {selectedTopupChannel.shortName}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#546E63]">Akad Syariah</span>
                <span className="font-medium text-[#0D4A36] text-right">
                  {selectedTopupChannel.akad.split('·')[0].trim()}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#546E63]">Saldo Masuk SAFINA</span>
                <span className="font-mono-num font-semibold text-[#15803D]">
                  +{formatRupiah(parsedAmount)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#546E63]">Biaya Layanan Mitra</span>
                <span className="font-mono-num text-[#10231C]">
                  {currentAdminFee === 0 ? 'Rp0 (Gratis)' : formatRupiah(currentAdminFee)}
                </span>
              </div>
              <div className="flex justify-between gap-3 pt-2 border-t border-[#EDF3EF]">
                <span className="font-bold text-[#10231C]">Total Pembayaran di Mitra</span>
                <span className="font-mono-num text-lg font-bold text-[#0D4A36]">
                  {formatRupiah(parsedAmount > 0 ? totalAmount : 0)}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#10231C]">Cara Pembayaran:</p>
              <ol className="space-y-1.5 text-xs text-[#4F685D] list-decimal pl-4 leading-relaxed">
                {selectedTopupChannel.instructions.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </div>

            {generatedTopupCode ? (
              <button
                type="button"
                disabled={topupSubmitting}
                onClick={handleConfirmTopupDemo}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#C59B38] hover:bg-[#B28A2E] disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>
                  {topupSubmitting
                    ? 'Memproses Penambahan Saldo...'
                    : 'Simulasikan Pembayaran Berhasil'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <p className="text-xs text-[#546E63]">
                Pilih kanal (Indomaret, Alfamart, Bank, atau lainnya) dan isi nominal lalu klik{' '}
                <strong>
                  {selectedTopupChannel.group === 'bank'
                    ? 'Buat Nomor Virtual Account'
                    : 'Buat Kode Pembayaran'}
                </strong>
                .
              </p>
            )}

            <div className="rounded-xl bg-[#F7FAF8] border border-[#E2EBE6] p-3.5 flex items-start gap-2.5 text-xs text-[#4F685D] leading-relaxed">
              <Info className="w-4 h-4 text-[#0D4A36] shrink-0 mt-0.5" />
              <span>
                <strong>Simulasi Demonstrasi (DEMO):</strong> Pembayaran melalui kasir atau Virtual Account disimulasikan secara lokal untuk menguji penambahan saldo, riwayat mutasi, notifikasi, dan bukti PDF.
              </span>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#DCE6E0] p-6 space-y-5">
            <div>
              <h3 className="font-display text-base font-bold text-[#10231C]">
                Ringkasan & Akad Transaksi
              </h3>
              <p className="text-xs text-[#546E63] mt-0.5">
                Transparansi biaya dan akad sebelum memasukkan PIN 6 digit
              </p>
            </div>

            <div className="space-y-3 text-sm border-t border-b border-[#E6EFEA] py-4">
              <div className="flex justify-between gap-3">
                <span className="text-[#546E63]">Jenis Layanan</span>
                <span className="font-semibold text-[#10231C] text-right">{metaPreview.title}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#546E63]">Lembaga / Jaringan</span>
                <span className="text-[#10231C] text-right">{metaPreview.institution}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#546E63]">Penerima</span>
                <span className="font-medium text-[#10231C] text-right">
                  {metaPreview.recipientName || '-'}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#546E63]">Nomor Tujuan</span>
                <span className="font-mono-num text-[#10231C] text-right">
                  {metaPreview.recipientAccount || '-'}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#546E63]">Akad Syariah</span>
                <span className="font-medium text-[#0D4A36] text-right">{metaPreview.akad}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#546E63]">Nominal</span>
                <span className="font-mono-num text-[#10231C]">{formatRupiah(parsedAmount)}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#546E63]">Biaya Administrasi</span>
                <span className="font-mono-num text-[#10231C]">
                  {currentAdminFee === 0 ? 'Rp0 (Gratis)' : formatRupiah(currentAdminFee)}
                </span>
              </div>
              <div className="flex justify-between gap-3 pt-2 border-t border-[#EDF3EF]">
                <span className="font-bold text-[#10231C]">Total Transaksi</span>
                <span className="font-mono-num text-lg font-bold text-[#0D4A36]">
                  {formatRupiah(totalAmount)}
                </span>
              </div>
            </div>

            {stepReview ? (
              <button
                type="button"
                onClick={handleOpenPin}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#C59B38] hover:bg-[#B28A2E] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Konfirmasi & Masukkan PIN</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <p className="text-xs text-[#546E63]">
                Lengkapi tujuan dan nominal lalu klik <strong>Tinjau Ringkasan Transaksi</strong> untuk melanjutkan ke verifikasi PIN.
              </p>
            )}

            <div className="rounded-xl bg-[#F7FAF8] border border-[#E2EBE6] p-3.5 flex items-start gap-2.5 text-xs text-[#4F685D] leading-relaxed">
              <Info className="w-4 h-4 text-[#0D4A36] shrink-0 mt-0.5" />
              <span>
                <strong>Simulasi Demonstrasi (DEMO):</strong> Transaksi ini menguji alur verifikasi PIN, pembaruan saldo, dan pencatatan riwayat secara lokal tanpa mengirim dana sungguhan ke bank atau e-wallet eksternal.
              </span>
            </div>
          </div>
        )}
      </div>

      <PinVerificationModal
        open={pinModalOpen}
        title={metaPreview.title}
        recipientLabel={`${metaPreview.recipientName} (${metaPreview.recipientAccount})`}
        totalAmount={totalAmount}
        akad={metaPreview.akad}
        otpRequired={state.profile.otpEnabled}
        onClose={() => setPinModalOpen(false)}
        onConfirm={handlePinConfirm}
      />
    </div>
  );
}
