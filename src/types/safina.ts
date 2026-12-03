export type TransactionStatus = 'berhasil' | 'menunggu' | 'gagal';

export type TransactionCategory =
  | 'top_up'
  | 'uang_masuk'
  | 'uang_keluar'
  | 'transfer_bank_syariah'
  | 'transfer_bank_konvensional'
  | 'transfer_ewallet'
  | 'transfer_safina'
  | 'qris'
  | 'tagihan'
  | 'zakat'
  | 'infak'
  | 'sedekah'
  | 'wakaf';

export interface UserProfile {
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  safinaId: string;
  avatarUrl: string;
  biometricEnabled: boolean;
  otpEnabled: boolean;
  aiFinancialAccess: boolean;
}

export interface WalletSummary {
  balance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  previousMonthNonPriorityExpense: number;
  currentMonthNonPriorityExpense: number;
  antiIsrafTriggered: boolean;
  antiIsrafMessage: string;
  nonPriorityIncreasePct: number;
  isDemo: boolean;
}

export interface TransactionRecord {
  id: string;
  type: 'masuk' | 'keluar';
  category: TransactionCategory;
  title: string;
  recipientName: string;
  recipientAccount: string;
  institution: string;
  amount: number;
  adminFee: number;
  totalAmount: number;
  note: string;
  status: TransactionStatus;
  akad: string;
  isNonPriority: boolean;
  isDemo: boolean;
  createdAt: string;
}

export interface GoalDepositHistory {
  id: string;
  amount: number;
  note: string;
  createdAt: string;
}

export interface FinancialGoal {
  id: string;
  name: string;
  category: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  reminderEnabled: boolean;
  reminderFrequency: 'mingguan' | 'bulanan';
  history: GoalDepositHistory[];
  createdAt: string;
  isDemo: boolean;
}

export interface DonationRecord {
  id: string;
  type: 'zakat' | 'infak' | 'sedekah' | 'wakaf' | 'program_sosial';
  programName: string;
  institution: string;
  amount: number;
  akad: string;
  note: string;
  isRoutine: boolean;
  createdAt: string;
  isDemo: boolean;
}

export type NotificationCategory =
  | 'transaksi_berhasil'
  | 'transaksi_gagal'
  | 'target_keuangan'
  | 'zakat'
  | 'sedekah_rutin'
  | 'waktu_salat'
  | 'anti_israf'
  | 'aktivitas_akun';

export interface NotificationItem {
  id: string;
  category: NotificationCategory;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface LoginSession {
  id: string;
  device: string;
  browser: string;
  location: string;
  loginAt: string;
  current: boolean;
}

export type PrayerName = 'subuh' | 'zuhur' | 'asar' | 'magrib' | 'isya';

export interface PrayerSettings {
  cityName: string;
  latitude: number;
  longitude: number;
  timezoneOffset?: number;
  notificationsEnabled: boolean;
  enabledPrayers: Record<PrayerName, boolean>;
}

export interface SafinaAppState {
  authenticated: boolean;
  profile: UserProfile;
  wallet: WalletSummary;
  transactions: TransactionRecord[];
  goals: FinancialGoal[];
  donations: DonationRecord[];
  notifications: NotificationItem[];
  chatHistory: ChatMessage[];
  loginSessions: LoginSession[];
  prayerSettings: PrayerSettings;
}
