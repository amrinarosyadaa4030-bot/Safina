import type {
  SafinaAppState,
  TransactionCategory,
  TransactionRecord,
  PrayerName,
  ChatMessage,
} from '../types/safina';

async function requestJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'SAFINA-SPA',
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers as Record<string, string> | undefined),
  };

  const res = await fetch(url, {
    credentials: 'include',
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || 'Terjadi kesalahan pada server SAFINA.');
  }
  return data as T;
}

export const safinaApi = {
  getSession: () => requestJson<{ authenticated: boolean; state?: SafinaAppState }>('/api/auth/session'),

  login: (password: string, username: string) =>
    requestJson<{ authenticated: boolean; state: SafinaAppState }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ password, username }),
    }),

  logout: () => requestJson<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  resetDemo: () => requestJson<SafinaAppState>('/api/demo/reset', { method: 'POST' }),

  executeTransaction: (payload: {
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
    donationType?: 'zakat' | 'infak' | 'sedekah' | 'wakaf' | 'program_sosial';
    isRoutine?: boolean;
  }) =>
    requestJson<{ transaction: TransactionRecord; state: SafinaAppState }>('/api/transactions/execute', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  demoTopup: (amount: number) =>
    requestJson<{ transaction: TransactionRecord; state: SafinaAppState }>('/api/wallet/demo-topup', {
      method: 'POST',
      body: JSON.stringify({ amount }),
    }),

  executeTopup: (payload: {
    idempotencyKey: string;
    channelCode: string;
    amount: number;
    paymentCode: string;
    note?: string;
  }) =>
    requestJson<{ transaction: TransactionRecord; state: SafinaAppState }>('/api/wallet/topup', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  createGoal: (payload: {
    name: string;
    category: string;
    targetAmount: number;
    targetDate: string;
    reminderEnabled: boolean;
    reminderFrequency: 'mingguan' | 'bulanan';
  }) =>
    requestJson<{ state: SafinaAppState }>('/api/goals', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  depositGoal: (id: string, payload: { amount: number; note: string; deductFromWallet: boolean }) =>
    requestJson<{ state: SafinaAppState }>(`/api/goals/${id}/deposit`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateGoalReminder: (id: string, payload: { reminderEnabled?: boolean; reminderFrequency?: 'mingguan' | 'bulanan' }) =>
    requestJson<{ state: SafinaAppState }>(`/api/goals/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  markAllNotificationsRead: () =>
    requestJson<{ state: SafinaAppState }>('/api/notifications/read-all', { method: 'POST' }),

  markNotificationRead: (id: string) =>
    requestJson<{ state: SafinaAppState }>(`/api/notifications/${id}/read`, { method: 'POST' }),

  updatePrayerSettings: (payload: {
    cityName?: string;
    latitude?: number;
    longitude?: number;
    timezoneOffset?: number;
    notificationsEnabled?: boolean;
    enabledPrayers?: Partial<Record<PrayerName, boolean>>;
  }) =>
    requestJson<{ state: SafinaAppState }>('/api/prayer/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  updateProfile: (payload: {
    fullName?: string;
    email?: string;
    phone?: string;
    biometricEnabled?: boolean;
    otpEnabled?: boolean;
    aiFinancialAccess?: boolean;
  }) =>
    requestJson<{ state: SafinaAppState }>('/api/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  changePassword: (currentPassword: string, newPassword: string) =>
    requestJson<{ ok: boolean; state: SafinaAppState }>('/api/security/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  changePin: (currentPin: string, newPin: string) =>
    requestJson<{ ok: boolean; state: SafinaAppState }>('/api/security/change-pin', {
      method: 'POST',
      body: JSON.stringify({ currentPin, newPin }),
    }),

  sendAiChat: (message: string) =>
    requestJson<{ reply: ChatMessage; chatHistory: ChatMessage[] }>('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ message }),
    }),

  clearAiChat: () => requestJson<{ chatHistory: ChatMessage[] }>('/api/ai/clear', { method: 'POST' }),
};
