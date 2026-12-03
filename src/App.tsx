import { useState, useEffect, useCallback } from 'react';
import {
  Home,
  ArrowLeftRight,
  Sparkles,
  Compass,
  Target,
  FileText,
  UserCheck,
  Bell,
  Menu,
  X,
} from 'lucide-react';
import { safinaApi } from './services/api';
import type { SafinaAppState, TransactionRecord, PrayerName } from './types/safina';
import { SafinaLogo } from './components/SafinaLogo';
import { LoginView } from './components/LoginView';
import { DashboardView } from './components/DashboardView';
import { PayTransferView } from './components/PayTransferView';
import { SafinaAiView } from './components/SafinaAiView';
import { WorshipSocialView } from './components/WorshipSocialView';
import { GoalsView } from './components/GoalsView';
import { HistoryView } from './components/HistoryView';
import { ProfileSecurityView } from './components/ProfileSecurityView';
import { ReceiptModal } from './components/ReceiptModal';
import { NotificationDrawer } from './components/NotificationDrawer';

type MainTab = 'beranda' | 'transfer' | 'ai' | 'ibadah' | 'target' | 'riwayat' | 'profil';

export default function App() {
  const [booting, setBooting] = useState(true);
  const [appState, setAppState] = useState<SafinaAppState | null>(null);
  const [activeTab, setActiveTab] = useState<MainTab>('beranda');
  const [submenuHint, setSubmenuHint] = useState<string | undefined>(undefined);
  const [selectedReceipt, setSelectedReceipt] = useState<TransactionRecord | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const checkSession = useCallback(async () => {
    try {
      const res = await safinaApi.getSession();
      if (res.authenticated && res.state) {
        setAppState(res.state);
      } else {
        setAppState(null);
      }
    } catch {
      setAppState(null);
    } finally {
      setBooting(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const handleLogin = async (password: string, username: string) => {
    const res = await safinaApi.login(password, username);
    if (res.authenticated && res.state) {
      setAppState(res.state);
      setActiveTab('beranda');
    }
  };

  const handleLogout = async () => {
    await safinaApi.logout();
    setAppState(null);
    setSelectedReceipt(null);
    setNotificationsOpen(false);
    setMobileMenuOpen(false);
  };

  const handleNavigate = (tab: string, subtab?: string) => {
    const validTabs: MainTab[] = [
      'beranda',
      'transfer',
      'ai',
      'ibadah',
      'target',
      'riwayat',
      'profil',
    ];
    if (validTabs.includes(tab as MainTab)) {
      setActiveTab(tab as MainTab);
      setSubmenuHint(subtab);
      setMobileMenuOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (booting) {
    return (
      <div className="min-h-screen bg-[#F7FAF8] flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="inline-block">
            <SafinaLogo size="lg" />
          </div>
          <p className="text-sm text-[#4F685D]">Memuat sesi SAFINA...</p>
        </div>
      </div>
    );
  }

  // Lock all pages until authenticated
  if (!appState || !appState.authenticated) {
    return <LoginView onLogin={handleLogin} />;
  }

  const unreadCount = appState.notifications.filter((n) => !n.isRead).length;

  const navItems: { id: MainTab; label: string; shortLabel: string; icon: typeof Home }[] = [
    { id: 'beranda', label: 'Beranda', shortLabel: 'Beranda', icon: Home },
    { id: 'transfer', label: 'Bayar & Transfer', shortLabel: 'Transfer', icon: ArrowLeftRight },
    { id: 'ai', label: 'SAFINA AI', shortLabel: 'SAFINA AI', icon: Sparkles },
    { id: 'ibadah', label: 'Ibadah & Sosial', shortLabel: 'Ibadah', icon: Compass },
    { id: 'target', label: 'Target Keuangan', shortLabel: 'Target', icon: Target },
    { id: 'riwayat', label: 'Riwayat & Bukti Transaksi', shortLabel: 'Riwayat', icon: FileText },
    { id: 'profil', label: 'Profil & Keamanan', shortLabel: 'Profil', icon: UserCheck },
  ];

  const handleExecuteTransaction = async (
    payload: Parameters<typeof safinaApi.executeTransaction>[0]
  ) => {
    const res = await safinaApi.executeTransaction(payload);
    setAppState(res.state);
    return res.transaction;
  };

  const handleDemoTopup = async (amount: number) => {
    const res = await safinaApi.demoTopup(amount);
    setAppState(res.state);
  };

  const handleExecuteTopup = async (
    payload: Parameters<typeof safinaApi.executeTopup>[0]
  ) => {
    const res = await safinaApi.executeTopup(payload);
    setAppState(res.state);
    return res.transaction;
  };

  const handleSendAiChat = async (message: string) => {
    const res = await safinaApi.sendAiChat(message);
    setAppState((prev) => (prev ? { ...prev, chatHistory: res.chatHistory } : prev));
  };

  const handleClearAiChat = async () => {
    const res = await safinaApi.clearAiChat();
    setAppState((prev) => (prev ? { ...prev, chatHistory: res.chatHistory } : prev));
  };

  const handleUpdatePrayerSettings = async (payload: {
    cityName?: string;
    latitude?: number;
    longitude?: number;
    timezoneOffset?: number;
    notificationsEnabled?: boolean;
    enabledPrayers?: Partial<Record<PrayerName, boolean>>;
  }) => {
    const res = await safinaApi.updatePrayerSettings(payload);
    setAppState(res.state);
  };

  return (
    <div className="min-h-screen bg-[#F7FAF8] text-[#10231C] flex">
      {/* Desktop Sidebar Navigation */}
      <aside className="hidden lg:flex lg:w-[270px] lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-[#DCE6E0] z-30">
        <div className="px-6 py-6 border-b border-[#EDF3EF]">
          <SafinaLogo size="md" />
          <p className="mt-2 text-xs text-[#546E63]">
            Sahabat Finansial Syariah
          </p>
        </div>

        <nav aria-label="Menu Utama" className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-3 transition-colors text-left cursor-pointer ${
                  active
                    ? 'bg-[#0D4A36] text-white'
                    : 'text-[#39554A] hover:bg-[#EFF5F2] hover:text-[#0D4A36]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#EDF3EF]">
          <button
            type="button"
            onClick={() => handleNavigate('profil')}
            className="w-full p-2.5 rounded-xl hover:bg-[#F7FAF8] flex items-center gap-3 text-left cursor-pointer"
          >
            <img
              src={appState.profile.avatarUrl}
              alt={appState.profile.fullName}
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-xl object-cover border border-[#CEDBD4] shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#10231C] truncate">
                {appState.profile.fullName}
              </p>
              <p className="text-[11px] font-mono-num text-[#546E63] truncate">
                {appState.profile.safinaId}
              </p>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-[270px] flex flex-col min-w-0">
        {/* Compact Top Header */}
        <header className="sticky top-0 z-20 h-14 bg-white/95 backdrop-blur-sm border-b border-[#DCE6E0] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="lg:hidden">
              <SafinaLogo size="sm" />
            </div>
            <span className="hidden lg:inline text-xs font-medium text-[#4F685D] truncate">
              Kelola Keuangan, Berkah dalam Setiap Transaksi · Mode Demonstrasi
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setNotificationsOpen(true)}
              aria-label="Buka pusat notifikasi"
              className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#DCE6E0] bg-white hover:bg-[#EFF5F2] text-xs font-semibold text-[#10231C] flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Bell className="w-4 h-4 text-[#0D4A36]" />
              <span className="hidden sm:inline">Notifikasi</span>
              {unreadCount > 0 && (
                <span className="font-mono-num text-[11px] font-bold text-[#0D4A36]">
                  ({unreadCount})
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Active View Viewport */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 pb-24 lg:pb-10">
          {activeTab === 'beranda' && (
            <DashboardView
              state={appState}
              onNavigate={handleNavigate}
              onSelectTransaction={(trx) => setSelectedReceipt(trx)}
              onDemoTopup={handleDemoTopup}
              onOpenNotifications={() => setNotificationsOpen(true)}
            />
          )}

          {activeTab === 'transfer' && (
            <PayTransferView
              state={appState}
              initialSubmenu={submenuHint}
              onExecuteTransaction={handleExecuteTransaction}
              onExecuteTopup={handleExecuteTopup}
              onTransactionSuccess={(trx) => setSelectedReceipt(trx)}
            />
          )}

          {activeTab === 'ai' && (
            <SafinaAiView
              state={appState}
              onSendChat={handleSendAiChat}
              onClearChat={handleClearAiChat}
              onToggleAiAccess={async (enabled) => {
                const res = await safinaApi.updateProfile({ aiFinancialAccess: enabled });
                setAppState(res.state);
              }}
            />
          )}

          {activeTab === 'ibadah' && (
            <WorshipSocialView
              state={appState}
              initialSubmenu={submenuHint}
              onUpdatePrayerSettings={handleUpdatePrayerSettings}
              onExecuteTransaction={handleExecuteTransaction}
              onTransactionSuccess={(trx) => setSelectedReceipt(trx)}
            />
          )}

          {activeTab === 'target' && (
            <GoalsView
              goals={appState.goals}
              walletBalance={appState.wallet.balance}
              onCreateGoal={async (payload) => {
                const res = await safinaApi.createGoal(payload);
                setAppState(res.state);
              }}
              onDepositGoal={async (id, payload) => {
                const res = await safinaApi.depositGoal(id, payload);
                setAppState(res.state);
              }}
              onUpdateReminder={async (id, payload) => {
                const res = await safinaApi.updateGoalReminder(id, payload);
                setAppState(res.state);
              }}
            />
          )}

          {activeTab === 'riwayat' && (
            <HistoryView
              transactions={appState.transactions}
              onSelectTransaction={(trx) => setSelectedReceipt(trx)}
            />
          )}

          {activeTab === 'profil' && (
            <ProfileSecurityView
              state={appState}
              onUpdateProfile={async (payload) => {
                const res = await safinaApi.updateProfile(payload);
                setAppState(res.state);
              }}
              onChangePassword={async (cur, next) => {
                const res = await safinaApi.changePassword(cur, next);
                setAppState(res.state);
              }}
              onChangePin={async (cur, next) => {
                const res = await safinaApi.changePin(cur, next);
                setAppState(res.state);
              }}
              onLogout={handleLogout}
              onResetDemo={async () => {
                const res = await safinaApi.resetDemo();
                setAppState(res);
              }}
            />
          )}

          {/* Sharia Principles Disclaimer Footer */}
          <footer className="mt-12 pt-6 border-t border-[#DCE6E0] text-xs text-[#546E63] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p>
              SAFINA (Sahabat Finansial Syariah) · Prinsip bebas riba, gharar, maysir, amanah, transparansi, keadilan, dan maslahah dengan acuan fatwa DSN-MUI.
            </p>
            <p className="font-mono-num shrink-0">Prototipe Demonstrasi (DEMO)</p>
          </footer>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi Smartphone"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-[60px] bg-white/95 backdrop-blur-md border-t border-[#DCE6E0] grid grid-cols-5 items-center"
      >
        {[
          { id: 'beranda' as MainTab, label: 'Beranda', icon: Home },
          { id: 'transfer' as MainTab, label: 'Transfer', icon: ArrowLeftRight },
          { id: 'ai' as MainTab, label: 'SAFINA AI', icon: Sparkles },
          { id: 'ibadah' as MainTab, label: 'Ibadah', icon: Compass },
        ].map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
                active ? 'text-[#0D4A36]' : 'text-[#546E63]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className={`h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
            activeTab === 'target' || activeTab === 'riwayat' || activeTab === 'profil'
              ? 'text-[#0D4A36]'
              : 'text-[#546E63]'
          }`}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          <span>Lainnya</span>
        </button>
      </nav>

      {/* Mobile Extra Menu Drawer */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-[#0D211A]/45 flex items-end"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-full bg-white rounded-t-3xl p-6 pb-8 space-y-2 border-t border-[#DCE6E0]"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs font-semibold text-[#4A7C66] mb-3">Menu Lainnya</p>
            {[
              { id: 'target' as MainTab, label: 'Target Keuangan', icon: Target },
              { id: 'riwayat' as MainTab, label: 'Riwayat & Bukti Transaksi', icon: FileText },
              { id: 'profil' as MainTab, label: 'Profil & Keamanan', icon: UserCheck },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`w-full min-h-[48px] px-4 py-3 rounded-xl flex items-center gap-3 text-sm font-semibold cursor-pointer ${
                    activeTab === item.id
                      ? 'bg-[#0D4A36] text-white'
                      : 'bg-[#F7FAF8] text-[#10231C]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Transaction Receipt Modal */}
      <ReceiptModal
        transaction={selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
      />

      {/* Notifications Drawer */}
      <NotificationDrawer
        open={notificationsOpen}
        notifications={appState.notifications}
        onClose={() => setNotificationsOpen(false)}
        onMarkRead={async (id) => {
          const res = await safinaApi.markNotificationRead(id);
          setAppState(res.state);
        }}
        onMarkAllRead={async () => {
          const res = await safinaApi.markAllNotificationsRead();
          setAppState(res.state);
        }}
      />
    </div>
  );
}
