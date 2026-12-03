import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import type {
  SafinaAppState,
  TransactionCategory,
  TransactionRecord,
  FinancialGoal,
  DonationRecord,
  NotificationItem,
  ChatMessage,
  PrayerName,
} from './src/types/safina.ts';

dotenv.config();

const PORT = 3000;
const STORE_PATH = '/tmp/safina-multiuser-store.json';
const SESSION_COOKIE_NAME = 'safina_demo_session';

interface UserAccountRecord {
  userKey: string;
  passwordHash: string;
  pinHash: string;
  processedKeys: string[];
  state: Omit<SafinaAppState, 'authenticated'>;
}

interface MultiUserStore {
  accounts: Record<string, UserAccountRecord>;
  sessions: Record<string, { id: string; userKey: string; createdAt: number }>;
}

interface AuthenticatedRequest extends Request {
  authAccount?: UserAccountRecord;
  sessionToken?: string;
}

function hashSecret(secret: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifySecret(secret: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(secret, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function normalizeUserKey(username: string): string {
  return username.trim().toLowerCase().replace(/\s+/g, ' ');
}

function deriveUserIdentifiers(userKey: string): {
  userId: string;
  safinaId: string;
  emailSlug: string;
} {
  const digest = crypto.createHash('sha256').update(userKey).digest('hex');
  const numPart1 = String(parseInt(digest.slice(0, 6), 16) % 9000 + 1000);
  const numPart2 = String(parseInt(digest.slice(6, 12), 16) % 9000 + 1000);
  const code = digest.slice(0, 4).toUpperCase();
  const slug = userKey.replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '') || 'pengguna';
  return {
    userId: `USR-SAFINA-${code}`,
    safinaId: `SAF-${numPart1}-${numPart2}`,
    emailSlug: `${slug}@demo.safina.id`,
  };
}

function createInitialAccount(displayName: string, userKey: string): UserAccountRecord {
  const now = new Date();
  const daysAgo = (d: number, hour = 10, min = 15) => {
    const dt = new Date(now);
    dt.setDate(dt.getDate() - d);
    dt.setHours(hour, min, 0, 0);
    return dt.toISOString();
  };

  const ids = deriveUserIdentifiers(userKey);

  const transactions: TransactionRecord[] = [
    {
      id: 'TRX-SAF-20261201-01',
      type: 'masuk',
      category: 'uang_masuk',
      title: 'Pemasukan Gaji Bulanan',
      recipientName: displayName,
      recipientAccount: ids.safinaId,
      institution: 'PT Amanah Digital Indonesia',
      amount: 3000000,
      adminFee: 0,
      totalAmount: 3000000,
      note: 'Gaji pokok & tunjangan bulan berjalan (Simulasi Demo)',
      status: 'berhasil',
      akad: 'Ujrah / Pendapatan Halal',
      isNonPriority: false,
      isDemo: true,
      createdAt: daysAgo(5, 9, 0),
    },
    {
      id: 'TRX-SAF-20261201-02',
      type: 'keluar',
      category: 'tagihan',
      title: 'Pembayaran Listrik & Internet Rumah',
      recipientName: 'PLN & Telkom IndiHome',
      recipientAccount: '53001928374',
      institution: 'PLN & Penyedia Internet',
      amount: 248500,
      adminFee: 1500,
      totalAmount: 250000,
      note: 'Tagihan utilitas rumah tangga rutin',
      status: 'berhasil',
      akad: 'Wakalah bil Ujrah',
      isNonPriority: false,
      isDemo: true,
      createdAt: daysAgo(4, 14, 20),
    },
    {
      id: 'TRX-SAF-20261201-03',
      type: 'keluar',
      category: 'transfer_safina',
      title: 'Transfer Sesama SAFINA — Ibu Siti',
      recipientName: 'Siti Aminah',
      recipientAccount: '081290001122',
      institution: 'SAFINA Dompet Syariah',
      amount: 150000,
      adminFee: 0,
      totalAmount: 150000,
      note: 'Uang belanja mingguan keluarga',
      status: 'berhasil',
      akad: 'Wakalah (Bebas Biaya)',
      isNonPriority: false,
      isDemo: true,
      createdAt: daysAgo(3, 11, 40),
    },
    {
      id: 'TRX-SAF-20261201-04',
      type: 'keluar',
      category: 'qris',
      title: 'Belanja Kebutuhan & Gaya Hidup (QRIS)',
      recipientName: 'Toko Serba Berkah',
      recipientAccount: 'QRIS-ID-992817',
      institution: 'Merchant QRIS Nasional',
      amount: 75000,
      adminFee: 0,
      totalAmount: 75000,
      note: 'Contoh transaksi belanja nonprioritas demo',
      status: 'berhasil',
      akad: 'Bai’ / Jual Beli Tunai',
      isNonPriority: true,
      isDemo: true,
      createdAt: daysAgo(1, 16, 35),
    },
    {
      id: 'TRX-SAF-20261201-05',
      type: 'keluar',
      category: 'sedekah',
      title: 'Sedekah Subuh Berkah',
      recipientName: 'LAZ Amanah Nusantara (Demo)',
      recipientAccount: 'ZISWAF-001',
      institution: 'Layanan Sosial SAFINA',
      amount: 25000,
      adminFee: 0,
      totalAmount: 25000,
      note: 'Contoh sedekah rutin harian',
      status: 'berhasil',
      akad: 'Sedekah / Tabarru’',
      isNonPriority: false,
      isDemo: true,
      createdAt: daysAgo(0, 5, 10),
    },
  ];

  const goals: FinancialGoal[] = [
    {
      id: 'goal-dana-darurat',
      name: 'Dana Darurat Keluarga',
      category: 'Dana Darurat',
      targetAmount: 5000000,
      currentAmount: 1500000,
      targetDate: '2027-06-30',
      reminderEnabled: true,
      reminderFrequency: 'bulanan',
      history: [
        { id: 'gh-1', amount: 1000000, note: 'Setoran awal pencatatan target', createdAt: daysAgo(30, 10, 0) },
        { id: 'gh-2', amount: 500000, note: 'Sisihan gaji bulan lalu', createdAt: daysAgo(5, 10, 0) },
      ],
      createdAt: daysAgo(30, 10, 0),
      isDemo: true,
    },
    {
      id: 'goal-umrah',
      name: 'Tabungan Umrah & Ibadah',
      category: 'Haji dan Umrah',
      targetAmount: 30000000,
      currentAmount: 4500000,
      targetDate: '2028-12-01',
      reminderEnabled: true,
      reminderFrequency: 'bulanan',
      history: [
        { id: 'gh-3', amount: 4500000, note: 'Catatan awal rencana umrah', createdAt: daysAgo(18, 9, 0) },
      ],
      createdAt: daysAgo(18, 9, 0),
      isDemo: true,
    },
  ];

  const donations: DonationRecord[] = [
    {
      id: 'DON-20261201-01',
      type: 'sedekah',
      programName: 'Sedekah Subuh Berkah',
      institution: 'LAZ Amanah Nusantara (Simulasi Demo)',
      amount: 25000,
      akad: 'Tabarru’ / Sedekah Sukarela',
      note: 'Sedekah subuh harian',
      isRoutine: true,
      createdAt: daysAgo(0, 5, 10),
      isDemo: true,
    },
  ];

  const notifications: NotificationItem[] = [
    {
      id: 'notif-anti-israf-1',
      category: 'anti_israf',
      title: 'Peringatan Anti-Israf',
      message:
        'Pengeluaran belanja nonprioritas Anda meningkat dibandingkan bulan sebelumnya. Yuk, pertimbangkan kembali kebutuhan sebelum melakukan pembelian.',
      isRead: false,
      createdAt: daysAgo(0, 18, 0),
    },
    {
      id: 'notif-trx-1',
      category: 'transaksi_berhasil',
      title: 'Sedekah Subuh Berhasil',
      message: 'Sedekah sebesar Rp25.000 kepada LAZ Amanah Nusantara telah dicatat dalam mode demo.',
      isRead: false,
      createdAt: daysAgo(0, 5, 11),
    },
    {
      id: 'notif-salat-1',
      category: 'waktu_salat',
      title: 'Pengingat Waktu Salat',
      message: 'Jadwal salat harian disesuaikan dengan lokasi Jakarta. Pastikan pengingat salat aktif sesuai preferensi Anda.',
      isRead: true,
      createdAt: daysAgo(1, 4, 30),
    },
    {
      id: 'notif-goal-1',
      category: 'target_keuangan',
      title: 'Pengingat Target Dana Darurat',
      message: 'Target Dana Darurat Keluarga telah mencapai 30% (Rp1.500.000 dari Rp5.000.000). Pertahankan konsistensi menabung.',
      isRead: true,
      createdAt: daysAgo(2, 9, 0),
    },
  ];

  const chatHistory: ChatMessage[] = [
    {
      id: 'chat-welcome-1',
      role: 'assistant',
      content:
        `Assalamu’alaikum, ${displayName}! Saya SAFINA AI, asisten keuangan syariah pribadi Anda. Anda dapat berkonsultasi mengenai perencanaan anggaran, perbandingan pengeluaran bulan ini, edukasi riba/gharar/maysir/israf/tabdzir, hingga perhitungan zakat dan kiat menabung bebas konsumtif.`,
      createdAt: daysAgo(0, 8, 0),
    },
  ];

  return {
    userKey,
    passwordHash: hashSecret('123456'),
    pinHash: hashSecret('123456'),
    processedKeys: [],
    state: {
      profile: {
        userId: ids.userId,
        fullName: displayName,
        email: ids.emailSlug,
        phone: '081234567890',
        safinaId: ids.safinaId,
        avatarUrl: '/src/assets/images/avatar_safina_user_1796280939831.jpg',
        biometricEnabled: false,
        otpEnabled: true,
        aiFinancialAccess: true,
      },
      wallet: {
        balance: 2500000,
        monthlyIncome: 3000000,
        monthlyExpense: 500000,
        previousMonthNonPriorityExpense: 45000,
        currentMonthNonPriorityExpense: 75000,
        antiIsrafTriggered: true,
        antiIsrafMessage:
          'Pengeluaran belanja nonprioritas Anda meningkat dibandingkan bulan sebelumnya. Yuk, pertimbangkan kembali kebutuhan sebelum melakukan pembelian.',
        nonPriorityIncreasePct: 67,
        isDemo: true,
      },
      transactions,
      goals,
      donations,
      notifications,
      chatHistory,
      loginSessions: [],
      prayerSettings: {
        cityName: 'Jakarta',
        latitude: -6.2088,
        longitude: 106.8456,
        timezoneOffset: 7,
        notificationsEnabled: true,
        enabledPrayers: {
          subuh: true,
          zuhur: true,
          asar: true,
          magrib: true,
          isya: true,
        },
      },
    },
  };
}

function loadStore(): MultiUserStore {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as MultiUserStore;
      if (parsed && typeof parsed.accounts === 'object' && typeof parsed.sessions === 'object') {
        return parsed;
      }
    }
  } catch {
    // Fallback to empty multi-user store
  }
  const initial: MultiUserStore = { accounts: {}, sessions: {} };
  saveStore(initial);
  return initial;
}

function saveStore(data: MultiUserStore): void {
  try {
    fs.writeFileSync(STORE_PATH, JSON.stringify(data), 'utf-8');
  } catch {
    // Ignore persistence write error in restricted environments
  }
}

const store = loadStore();

function recomputeAntiIsraf(account: UserAccountRecord) {
  const prev = account.state.wallet.previousMonthNonPriorityExpense;
  const curr = account.state.wallet.currentMonthNonPriorityExpense;
  if (curr > prev) {
    const pct = prev > 0 ? Math.round(((curr - prev) / prev) * 100) : 100;
    account.state.wallet.antiIsrafTriggered = true;
    account.state.wallet.nonPriorityIncreasePct = pct;
    account.state.wallet.antiIsrafMessage =
      'Pengeluaran belanja nonprioritas Anda meningkat dibandingkan bulan sebelumnya. Yuk, pertimbangkan kembali kebutuhan sebelum melakukan pembelian.';
  } else {
    account.state.wallet.antiIsrafTriggered = false;
    account.state.wallet.nonPriorityIncreasePct = 0;
  }
}

function parseCookies(cookieHeader?: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const pair of cookieHeader.split(';')) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

function getSessionToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[SESSION_COOKIE_NAME] || null;
}

function isRequestHttps(req: Request): boolean {
  return req.secure || req.headers['x-forwarded-proto'] === 'https';
}

function verifySameOriginOrHeader(req: Request, res: Response, next: NextFunction): void {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    next();
    return;
  }
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '') as string;
  const requestedWith = req.headers['x-requested-with'];
  if (origin) {
    try {
      const originHost = new URL(origin).host;
      if (host && originHost === host) {
        next();
        return;
      }
    } catch {
      // fall through
    }
  }
  if (requestedWith === 'SAFINA-SPA') {
    next();
    return;
  }
  res.status(403).json({ error: 'Permintaan tidak valid untuk keamanan sesi.' });
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const token = getSessionToken(req);
  const session = token ? store.sessions[token] : undefined;
  const account = session ? store.accounts[session.userKey] : undefined;
  if (!token || !session || !account) {
    res.status(401).json({ error: 'Sesi belum terautentikasi. Silakan masuk terlebih dahulu.' });
    return;
  }
  req.sessionToken = token;
  req.authAccount = account;
  next();
}

function formatRupiahServer(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function buildRuleBasedAiReply(account: UserAccountRecord, promptText: string): string {
  const q = promptText.toLowerCase();
  const { wallet, goals, profile } = account.state;
  const allowRead = profile.aiFinancialAccess;

  if (q.includes('riba') || q.includes('gharar') || q.includes('maysir') || q.includes('israf') || q.includes('tabdzir')) {
    return [
      'Berikut ringkasan prinsip larangan utama dalam ekonomi syariah:',
      '• Riba: Tambahan nilai yang disyaratkan dalam transaksi utang-piutang atau pertukaran harta sejenis tanpa imbalan sah. Dalam dompet digital, dana tidak boleh dijanjikan bunga tetap.',
      '• Gharar: Ketidakjelasan akad, objek, biaya, atau hasil transaksi yang merugikan salah satu pihak. SAFINA menampilkan biaya admin dan akad secara transparan sebelum konfirmasi.',
      '• Maysir: Unsur spekulasi atau untung-untungan yang menyerupai perjudian.',
      '• Israf: Sikap berlebih-lebihan melampaui batas kebutuhan wajar (misalnya belanja konsumtif melebihi anggaran).',
      '• Tabdzir: Menghambur-hamburkan harta untuk hal yang tidak membawa maslahah atau bertentangan dengan syariat.',
    ].join('\n');
  }

  if (q.includes('zakat') || q.includes('infak') || q.includes('sedekah') || q.includes('wakaf')) {
    return [
      'Perbedaan utama instrumen sosial Islam (ZISWAF):',
      '• Zakat: Kewajiban harta yang telah mencapai nisab dan haul (atau nisab penghasilan bulanan sebesar 2,5%) untuk 8 golongan mustahik.',
      '• Infak: Pengeluaran harta secara sukarela untuk kepentingan umum dan kebaikan di luar zakat wajib.',
      '• Sedekah: Kebaikan sukarela dalam bentuk harta maupun non-harta yang tidak dibatasi nominal atau waktu.',
      '• Wakaf: Menahan pokok harta dan menyalurkan manfaatnya secara berkelanjutan untuk kepentingan umat (seperti wakaf uang atau fasilitas masjid).',
      'Anda dapat menghitung kewajiban zakat langsung di menu Ibadah & Sosial.',
    ].join('\n');
  }

  if (q.includes('anggaran') || q.includes('menabung') || q.includes('israf') || q.includes('analisis') || q.includes('pengeluaran')) {
    if (!allowRead) {
      return 'Izin baca ringkasan keuangan sedang dinonaktifkan pada Profil & Keamanan. Secara prinsip syariah, alokasikan pendapatan dengan urutan: 1) Zakat/Kewajiban, 2) Dana Darurat & Kebutuhan Pokok (50–60%), 3) Tabungan Tujuan/Halal (20–30%), dan 4) Kebutuhan Sekunder secara terukur tanpa israf.';
    }
    const emergencyGoal = goals[0];
    const israfNote = wallet.antiIsrafTriggered
      ? `\n\nCatatan Anti-Israf: ${wallet.antiIsrafMessage} Pengeluaran nonprioritas bulan ini (${formatRupiahServer(wallet.currentMonthNonPriorityExpense)}) naik ${wallet.nonPriorityIncreasePct}% dibanding bulan lalu (${formatRupiahServer(wallet.previousMonthNonPriorityExpense)}).`
      : '\n\nPengeluaran nonprioritas Anda bulan ini masih terkendali dibanding bulan lalu.';

    return `Berdasarkan ringkasan demonstrasi akun ${profile.fullName} saat ini:\n• Saldo aktif: ${formatRupiahServer(wallet.balance)}\n• Pemasukan bulanan: ${formatRupiahServer(wallet.monthlyIncome)}\n• Pengeluaran bulanan: ${formatRupiahServer(wallet.monthlyExpense)}\n\nRekomendasi anggaran syariah bulan ini (basis pemasukan ${formatRupiahServer(wallet.monthlyIncome)}):\n1. Zakat Penghasilan & Sedekah (2,5% – 5%): ${formatRupiahServer(Math.round(wallet.monthlyIncome * 0.025))} – ${formatRupiahServer(Math.round(wallet.monthlyIncome * 0.05))}\n2. Kebutuhan Pokok & Utilitas (maks. 55%): ${formatRupiahServer(Math.round(wallet.monthlyIncome * 0.55))}\n3. Tabungan & Target (${emergencyGoal ? emergencyGoal.name : 'Dana Darurat'}): minimal 25% (${formatRupiahServer(Math.round(wallet.monthlyIncome * 0.25))})\n4. Belanja Sekunder Terkendali (maks. 15%): ${formatRupiahServer(Math.round(wallet.monthlyIncome * 0.15))}${israfNote}`;
  }

  return `Terima kasih telah menghubungi SAFINA AI, ${profile.fullName}. ${
    allowRead
      ? `Saat ini saldo demo Anda tercatat ${formatRupiahServer(wallet.balance)} dengan pemasukan ${formatRupiahServer(wallet.monthlyIncome)} dan pengeluaran ${formatRupiahServer(wallet.monthlyExpense)}.`
      : 'Akses ringkasan saldo sedang dimatikan.'
  } Anda dapat menanyakan analisis pengeluaran Anti-Israf, simulasi pembagian anggaran bulanan syariah, cara menabung untuk target dana darurat, atau penjelasan akad dan ZISWAF.`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));
  app.use('/api', verifySameOriginOrHeader);

  // Health & Auth Status
  app.get('/api/auth/session', (req, res) => {
    const token = getSessionToken(req);
    const session = token ? store.sessions[token] : undefined;
    const account = session ? store.accounts[session.userKey] : undefined;
    if (!token || !session || !account) {
      res.json({ authenticated: false });
      return;
    }
    res.json({
      authenticated: true,
      state: {
        authenticated: true,
        ...account.state,
      },
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const { password, username } = req.body as { password?: string; username?: string };
    if (typeof username !== 'string' || username.trim().length < 2) {
      res.status(400).json({ error: 'Nama pengguna wajib diisi (minimal 2 karakter) agar setiap akun terpisah.' });
      return;
    }
    if (typeof password !== 'string' || !password.trim()) {
      res.status(400).json({ error: 'Kata sandi wajib diisi.' });
      return;
    }

    const displayName = username.trim().slice(0, 60);
    const userKey = normalizeUserKey(displayName);
    let account = store.accounts[userKey];

    if (!account) {
      // First login for this independent username: must match demo password 123456
      if (password.trim() !== '123456') {
        res.status(401).json({
          error: `Kata sandi salah untuk pengguna baru "${displayName}". Gunakan kata sandi demo 123456.`,
        });
        return;
      }
      account = createInitialAccount(displayName, userKey);
      store.accounts[userKey] = account;
    } else {
      if (!verifySecret(password.trim(), account.passwordHash)) {
        res.status(401).json({
          error: `Kata sandi salah untuk akun "${account.state.profile.fullName}".`,
        });
        return;
      }
    }

    const token = crypto.randomBytes(32).toString('hex');
    store.sessions[token] = { id: token, userKey, createdAt: Date.now() };

    const ua = String(req.headers['user-agent'] || 'Perangkat Web');
    const browserLabel = ua.includes('Chrome')
      ? 'Google Chrome'
      : ua.includes('Firefox')
        ? 'Mozilla Firefox'
        : ua.includes('Safari')
          ? 'Safari'
          : 'Web Browser';
    const deviceLabel = ua.includes('Mobile') || ua.includes('Android') || ua.includes('iPhone')
      ? 'Smartphone'
      : 'Desktop / Laptop';

    account.state.loginSessions = account.state.loginSessions.map((s) => ({ ...s, current: false }));
    account.state.loginSessions.unshift({
      id: `sess-${Date.now()}`,
      device: deviceLabel,
      browser: browserLabel,
      location: `${account.state.prayerSettings.cityName}, Indonesia`,
      loginAt: new Date().toISOString(),
      current: true,
    });
    account.state.loginSessions = account.state.loginSessions.slice(0, 10);

    saveStore(store);

    const httpsMode = isRequestHttps(req);
    res.cookie(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: httpsMode,
      sameSite: httpsMode ? 'none' : 'lax',
      partitioned: httpsMode,
      maxAge: 24 * 60 * 60 * 1000,
      path: '/',
    });

    res.json({
      authenticated: true,
      state: {
        authenticated: true,
        ...account.state,
      },
    });
  });

  app.post('/api/auth/logout', (req, res) => {
    const token = getSessionToken(req);
    if (token && store.sessions[token]) {
      delete store.sessions[token];
      saveStore(store);
    }
    const httpsMode = isRequestHttps(req);
    res.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      secure: httpsMode,
      sameSite: httpsMode ? 'none' : 'lax',
      partitioned: httpsMode,
      path: '/',
    });
    res.json({ ok: true });
  });

  // Protected App State (per user account)
  app.get('/api/state', requireAuth, (req: AuthenticatedRequest, res) => {
    const account = req.authAccount!;
    res.json({
      authenticated: true,
      ...account.state,
    });
  });

  // Reset Demo Data (only resets the currently logged-in user's account)
  app.post('/api/demo/reset', requireAuth, (req: AuthenticatedRequest, res) => {
    const account = req.authAccount!;
    const currentName = account.state.profile.fullName;
    const resetAccount = createInitialAccount(currentName, account.userKey);
    resetAccount.state.loginSessions = account.state.loginSessions.slice(0, 1);
    store.accounts[account.userKey] = resetAccount;
    saveStore(store);
    res.json({
      authenticated: true,
      ...resetAccount.state,
    });
  });

  // Verify PIN & Execute Transfer / Payment / QRIS / Bill / Social
  app.post('/api/transactions/execute', requireAuth, (req: AuthenticatedRequest, res) => {
    const account = req.authAccount!;
    const {
      idempotencyKey,
      pin,
      otpCode,
      category,
      title,
      recipientName,
      recipientAccount,
      institution,
      amount,
      adminFee = 0,
      note = '',
      akad = 'Wakalah bil Ujrah',
      isNonPriority = false,
      donationType,
      isRoutine = false,
    } = req.body as {
      idempotencyKey?: string;
      pin?: string;
      otpCode?: string;
      category?: TransactionCategory;
      title?: string;
      recipientName?: string;
      recipientAccount?: string;
      institution?: string;
      amount?: number;
      adminFee?: number;
      note?: string;
      akad?: string;
      isNonPriority?: boolean;
      donationType?: 'zakat' | 'infak' | 'sedekah' | 'wakaf' | 'program_sosial';
      isRoutine?: boolean;
    };

    if (!idempotencyKey || typeof idempotencyKey !== 'string') {
      res.status(400).json({ error: 'Kunci transaksi tidak valid.' });
      return;
    }
    if (account.processedKeys.includes(idempotencyKey)) {
      res.status(409).json({ error: 'Transaksi ganda dicegah: permintaan ini sudah diproses.' });
      return;
    }
    if (typeof pin !== 'string' || !/^\d{6}$/.test(pin)) {
      res.status(400).json({ error: 'PIN transaksi harus terdiri dari 6 digit angka.' });
      return;
    }
    if (!verifySecret(pin, account.pinHash)) {
      res.status(403).json({ error: 'PIN transaksi salah. Periksa kembali PIN 6 digit Anda (demo default: 123456).' });
      return;
    }
    if (account.state.profile.otpEnabled && otpCode !== undefined) {
      if (!/^\d{6}$/.test(otpCode)) {
        res.status(400).json({ error: 'Kode verifikasi OTP simulasi harus 6 digit angka.' });
        return;
      }
    }

    const numericAmount = Number(amount);
    const numericFee = Number(adminFee) || 0;
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      res.status(400).json({ error: 'Nominal transaksi harus lebih besar dari Rp0.' });
      return;
    }
    if (numericFee < 0) {
      res.status(400).json({ error: 'Biaya administrasi tidak valid.' });
      return;
    }
    const totalAmount = numericAmount + numericFee;

    if (account.state.wallet.balance < totalAmount) {
      const failedTrx: TransactionRecord = {
        id: `TRX-SAF-${Date.now().toString().slice(-8)}`,
        type: 'keluar',
        category: category || 'uang_keluar',
        title: title || 'Transaksi Gagal',
        recipientName: recipientName || 'Penerima',
        recipientAccount: recipientAccount || '-',
        institution: institution || 'SAFINA Demo',
        amount: numericAmount,
        adminFee: numericFee,
        totalAmount,
        note: 'Saldo tidak mencukupi (Simulasi Demo)',
        status: 'gagal',
        akad,
        isNonPriority: Boolean(isNonPriority),
        isDemo: true,
        createdAt: new Date().toISOString(),
      };
      account.state.transactions.unshift(failedTrx);
      account.state.notifications.unshift({
        id: `notif-${Date.now()}`,
        category: 'transaksi_gagal',
        title: 'Transaksi Gagal — Saldo Tidak Cukup',
        message: `${failedTrx.title} senilai ${formatRupiahServer(totalAmount)} gagal karena saldo aktif tidak mencukupi.`,
        isRead: false,
        createdAt: new Date().toISOString(),
      });
      saveStore(store);
      res.status(400).json({
        error: `Saldo tidak mencukupi. Saldo Anda ${formatRupiahServer(account.state.wallet.balance)}, total dibutuhkan ${formatRupiahServer(totalAmount)}.`,
      });
      return;
    }

    // Atomic state update on this user's account
    account.processedKeys.push(idempotencyKey);
    if (account.processedKeys.length > 200) account.processedKeys.shift();

    account.state.wallet.balance -= totalAmount;
    account.state.wallet.monthlyExpense += totalAmount;
    if (isNonPriority) {
      account.state.wallet.currentMonthNonPriorityExpense += totalAmount;
      recomputeAntiIsraf(account);
    }

    const trx: TransactionRecord = {
      id: `TRX-SAF-${Date.now().toString().slice(-8)}-${Math.floor(Math.random() * 90 + 10)}`,
      type: 'keluar',
      category: category || 'uang_keluar',
      title: (title || 'Transaksi Keluar').trim(),
      recipientName: (recipientName || 'Penerima Demo').trim(),
      recipientAccount: (recipientAccount || '-').trim(),
      institution: (institution || 'SAFINA Demo').trim(),
      amount: numericAmount,
      adminFee: numericFee,
      totalAmount,
      note: (note || '').trim() || 'Transaksi simulasi demonstrasi SAFINA',
      status: 'berhasil',
      akad,
      isNonPriority: Boolean(isNonPriority),
      isDemo: true,
      createdAt: new Date().toISOString(),
    };

    account.state.transactions.unshift(trx);

    if (donationType) {
      const donation: DonationRecord = {
        id: `DON-${Date.now().toString().slice(-8)}`,
        type: donationType,
        programName: trx.title,
        institution: trx.institution,
        amount: numericAmount,
        akad,
        note: trx.note,
        isRoutine: Boolean(isRoutine),
        createdAt: trx.createdAt,
        isDemo: true,
      };
      account.state.donations.unshift(donation);
    }

    account.state.notifications.unshift({
      id: `notif-${Date.now()}`,
      category: 'transaksi_berhasil',
      title: `${trx.title} Berhasil`,
      message: `Transaksi demo sebesar ${formatRupiahServer(trx.totalAmount)} kepada ${trx.recipientName} berhasil dicatat.`,
      isRead: false,
      createdAt: trx.createdAt,
    });

    if (isNonPriority && account.state.wallet.antiIsrafTriggered) {
      account.state.notifications.unshift({
        id: `notif-israf-${Date.now()}`,
        category: 'anti_israf',
        title: 'Peringatan Anti-Israf',
        message: account.state.wallet.antiIsrafMessage,
        isRead: false,
        createdAt: new Date().toISOString(),
      });
    }

    saveStore(store);

    res.json({
      transaction: trx,
      state: {
        authenticated: true,
        ...account.state,
      },
    });
  });

  // Top-up Demo Balance
  app.post('/api/wallet/demo-topup', requireAuth, (req: AuthenticatedRequest, res) => {
    const account = req.authAccount!;
    const { amount } = req.body as { amount?: number };
    const val = Number(amount);
    if (!Number.isFinite(val) || val <= 0 || val > 50000000) {
      res.status(400).json({ error: 'Nominal isi ulang demo harus antara Rp1 dan Rp50.000.000.' });
      return;
    }
    account.state.wallet.balance += val;
    account.state.wallet.monthlyIncome += val;

    const trx: TransactionRecord = {
      id: `TRX-SAF-${Date.now().toString().slice(-8)}`,
      type: 'masuk',
      category: 'uang_masuk',
      title: 'Tambah Dana Simulasi Demo',
      recipientName: account.state.profile.fullName,
      recipientAccount: account.state.profile.safinaId,
      institution: 'Simulasi Isi Saldo SAFINA',
      amount: val,
      adminFee: 0,
      totalAmount: val,
      note: 'Dana simulasi untuk pengujian fitur transfer & ibadah',
      status: 'berhasil',
      akad: 'Wadi’ah Yad Amanah (Simulasi Demo)',
      isNonPriority: false,
      isDemo: true,
      createdAt: new Date().toISOString(),
    };
    account.state.transactions.unshift(trx);
    account.state.notifications.unshift({
      id: `notif-${Date.now()}`,
      category: 'transaksi_berhasil',
      title: 'Dana Demo Ditambahkan',
      message: `Saldo demo bertambah ${formatRupiahServer(val)}.`,
      isRead: false,
      createdAt: trx.createdAt,
    });
    saveStore(store);
    res.json({
      transaction: trx,
      state: { authenticated: true, ...account.state },
    });
  });

  // Top-up Saldo via Indomaret, Alfamart, Bank Virtual Account, dan Lainnya
  const TOPUP_CHANNEL_ALLOWLIST: Record<
    string,
    { name: string; adminFee: number; minAmount: number; maxAmount: number; akad: string }
  > = {
    INDOMARET: {
      name: 'Indomaret / Ceriamart',
      adminFee: 2500,
      minAmount: 20000,
      maxAmount: 5000000,
      akad: 'Wadi’ah Yad Amanah · Ujrah Layanan Ritel',
    },
    ALFAMART: {
      name: 'Alfamart / Alfamidi Express',
      adminFee: 2500,
      minAmount: 20000,
      maxAmount: 5000000,
      akad: 'Wadi’ah Yad Amanah · Ujrah Layanan Ritel',
    },
    ALFAMIDI: {
      name: 'Alfamidi / Lawson / DAN+DAN',
      adminFee: 2500,
      minAmount: 20000,
      maxAmount: 5000000,
      akad: 'Wadi’ah Yad Amanah · Ujrah Layanan Ritel',
    },
    VA_BSI: {
      name: 'Bank Syariah Indonesia (BSI) Virtual Account',
      adminFee: 0,
      minAmount: 10000,
      maxAmount: 20000000,
      akad: 'Wadi’ah Yad Amanah · Bebas Biaya Admin',
    },
    VA_MUAMALAT: {
      name: 'Bank Muamalat Virtual Account',
      adminFee: 0,
      minAmount: 10000,
      maxAmount: 20000000,
      akad: 'Wadi’ah Yad Amanah · Bebas Biaya Admin',
    },
    VA_BCA: {
      name: 'BCA Virtual Account (m-BCA / ATM)',
      adminFee: 1000,
      minAmount: 10000,
      maxAmount: 20000000,
      akad: 'Wadi’ah Yad Amanah · Ujrah Jasa Transfer VA',
    },
    VA_BRI: {
      name: 'BRI Virtual Account (BRIVA / BRImo)',
      adminFee: 1000,
      minAmount: 10000,
      maxAmount: 20000000,
      akad: 'Wadi’ah Yad Amanah · Ujrah Jasa Transfer VA',
    },
    VA_BNI: {
      name: 'BNI Virtual Account (wondr / Mobile)',
      adminFee: 1000,
      minAmount: 10000,
      maxAmount: 20000000,
      akad: 'Wadi’ah Yad Amanah · Ujrah Jasa Transfer VA',
    },
    VA_MANDIRI: {
      name: 'Mandiri Virtual Account (Livin’ by Mandiri)',
      adminFee: 1000,
      minAmount: 10000,
      maxAmount: 20000000,
      akad: 'Wadi’ah Yad Amanah · Ujrah Jasa Transfer VA',
    },
    VA_BANK_LAIN: {
      name: 'Bank Lainnya (BI-FAST / ATM Bersama)',
      adminFee: 1500,
      minAmount: 10000,
      maxAmount: 20000000,
      akad: 'Wadi’ah Yad Amanah · Ujrah Jaringan Kliring',
    },
    POSPAY: {
      name: 'Kantor Pos / Agen PosPay Indonesia',
      adminFee: 2000,
      minAmount: 20000,
      maxAmount: 5000000,
      akad: 'Wadi’ah Yad Amanah · Ujrah Layanan Agen',
    },
    PEGADAIAN_SYARIAH: {
      name: 'Pegadaian Syariah / Agen Resmi SAFINA',
      adminFee: 0,
      minAmount: 20000,
      maxAmount: 10000000,
      akad: 'Wadi’ah Yad Amanah · Bebas Biaya Mitra Syariah',
    },
    KARTU_DEBIT: {
      name: 'Kartu Debit Syariah / Jaringan ATM Link',
      adminFee: 1000,
      minAmount: 50000,
      maxAmount: 10000000,
      akad: 'Wadi’ah Yad Amanah · Ujrah Gerbang Pembayaran',
    },
  };

  app.post('/api/wallet/topup', requireAuth, (req: AuthenticatedRequest, res) => {
    const account = req.authAccount!;
    const { idempotencyKey, channelCode, amount, paymentCode, note } = req.body as {
      idempotencyKey?: string;
      channelCode?: string;
      amount?: number;
      paymentCode?: string;
      note?: string;
    };

    if (!idempotencyKey || typeof idempotencyKey !== 'string') {
      res.status(400).json({ error: 'Kunci transaksi top up tidak valid.' });
      return;
    }
    if (account.processedKeys.includes(idempotencyKey)) {
      res.status(409).json({ error: 'Top up ganda dicegah: permintaan ini sudah diproses.' });
      return;
    }

    const channel = typeof channelCode === 'string' ? TOPUP_CHANNEL_ALLOWLIST[channelCode] : undefined;
    if (!channel) {
      res.status(400).json({ error: 'Kanal top up tidak dikenali.' });
      return;
    }

    const val = Number(amount);
    if (!Number.isFinite(val) || !Number.isInteger(val) || val < channel.minAmount || val > channel.maxAmount) {
      res.status(400).json({
        error: `Nominal top up untuk ${channel.name} harus antara ${formatRupiahServer(channel.minAmount)} dan ${formatRupiahServer(channel.maxAmount)}.`,
      });
      return;
    }

    const cleanCode = typeof paymentCode === 'string' ? paymentCode.trim().slice(0, 40) : '';
    if (cleanCode.length < 6) {
      res.status(400).json({ error: 'Kode pembayaran atau nomor Virtual Account tidak valid.' });
      return;
    }

    account.processedKeys.push(idempotencyKey);
    if (account.processedKeys.length > 200) account.processedKeys.shift();

    account.state.wallet.balance += val;
    account.state.wallet.monthlyIncome += val;

    const cleanNote = typeof note === 'string' ? note.trim().slice(0, 140) : '';

    const trx: TransactionRecord = {
      id: `TRX-TOP-${Date.now().toString().slice(-8)}-${Math.floor(Math.random() * 90 + 10)}`,
      type: 'masuk',
      category: 'top_up',
      title: `Top Up via ${channel.name}`,
      recipientName: account.state.profile.fullName,
      recipientAccount: cleanCode,
      institution: channel.name,
      amount: val,
      adminFee: channel.adminFee,
      totalAmount: val + channel.adminFee,
      note: cleanNote || `Top up saldo SAFINA melalui ${channel.name} (Simulasi Demo)`,
      status: 'berhasil',
      akad: channel.akad,
      isNonPriority: false,
      isDemo: true,
      createdAt: new Date().toISOString(),
    };

    account.state.transactions.unshift(trx);
    account.state.notifications.unshift({
      id: `notif-${Date.now()}`,
      category: 'transaksi_berhasil',
      title: `Top Up Saldo Berhasil · ${channel.name}`,
      message: `Saldo SAFINA bertambah ${formatRupiahServer(val)} melalui ${channel.name} (Kode: ${cleanCode}).`,
      isRead: false,
      createdAt: trx.createdAt,
    });

    saveStore(store);
    res.json({
      transaction: trx,
      state: { authenticated: true, ...account.state },
    });
  });

  // Financial Goals
  app.post('/api/goals', requireAuth, (req: AuthenticatedRequest, res) => {
    const account = req.authAccount!;
    const { name, category, targetAmount, targetDate, reminderEnabled, reminderFrequency } = req.body as {
      name?: string;
      category?: string;
      targetAmount?: number;
      targetDate?: string;
      reminderEnabled?: boolean;
      reminderFrequency?: 'mingguan' | 'bulanan';
    };
    if (!name?.trim() || !targetDate) {
      res.status(400).json({ error: 'Nama target dan tanggal pencapaian wajib diisi.' });
      return;
    }
    const targetVal = Number(targetAmount);
    if (!Number.isFinite(targetVal) || targetVal <= 0) {
      res.status(400).json({ error: 'Nominal target harus lebih besar dari Rp0.' });
      return;
    }
    const newGoal: FinancialGoal = {
      id: `goal-${Date.now()}`,
      name: name.trim(),
      category: category?.trim() || 'Lainnya',
      targetAmount: targetVal,
      currentAmount: 0,
      targetDate,
      reminderEnabled: Boolean(reminderEnabled),
      reminderFrequency: reminderFrequency === 'mingguan' ? 'mingguan' : 'bulanan',
      history: [],
      createdAt: new Date().toISOString(),
      isDemo: true,
    };
    account.state.goals.unshift(newGoal);
    account.state.notifications.unshift({
      id: `notif-${Date.now()}`,
      category: 'target_keuangan',
      title: 'Target Keuangan Baru Dibuat',
      message: `Target "${newGoal.name}" sebesar ${formatRupiahServer(newGoal.targetAmount)} mulai dicatat.`,
      isRead: false,
      createdAt: newGoal.createdAt,
    });
    saveStore(store);
    res.json({ goal: newGoal, state: { authenticated: true, ...account.state } });
  });

  app.post('/api/goals/:id/deposit', requireAuth, (req: AuthenticatedRequest, res) => {
    const account = req.authAccount!;
    const { id } = req.params;
    const { amount, note, deductFromWallet } = req.body as {
      amount?: number;
      note?: string;
      deductFromWallet?: boolean;
    };
    const goal = account.state.goals.find((g) => g.id === id);
    if (!goal) {
      res.status(404).json({ error: 'Target keuangan tidak ditemukan.' });
      return;
    }
    const val = Number(amount);
    if (!Number.isFinite(val) || val <= 0) {
      res.status(400).json({ error: 'Nominal setoran harus lebih dari Rp0.' });
      return;
    }
    if (deductFromWallet && account.state.wallet.balance < val) {
      res.status(400).json({ error: 'Saldo dompet utama tidak mencukupi untuk alokasi ini.' });
      return;
    }
    if (deductFromWallet) {
      account.state.wallet.balance -= val;
    }
    goal.currentAmount += val;
    goal.history.unshift({
      id: `gh-${Date.now()}`,
      amount: val,
      note: note?.trim() || (deductFromWallet ? 'Alokasi dari saldo SAFINA' : 'Catatan tabungan terpisah'),
      createdAt: new Date().toISOString(),
    });
    const achieved = goal.currentAmount >= goal.targetAmount;
    account.state.notifications.unshift({
      id: `notif-${Date.now()}`,
      category: 'target_keuangan',
      title: achieved ? `Target "${goal.name}" Tercapai!` : `Progres Target "${goal.name}" Diperbarui`,
      message: achieved
        ? `Alhamdulillah, target ${goal.name} telah mencapai ${formatRupiahServer(goal.currentAmount)}.`
        : `Penambahan ${formatRupiahServer(val)} dicatat ke target ${goal.name}.`,
      isRead: false,
      createdAt: new Date().toISOString(),
    });
    saveStore(store);
    res.json({ goal, state: { authenticated: true, ...account.state } });
  });

  app.patch('/api/goals/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const account = req.authAccount!;
    const { id } = req.params;
    const { reminderEnabled, reminderFrequency } = req.body as {
      reminderEnabled?: boolean;
      reminderFrequency?: 'mingguan' | 'bulanan';
    };
    const goal = account.state.goals.find((g) => g.id === id);
    if (!goal) {
      res.status(404).json({ error: 'Target tidak ditemukan.' });
      return;
    }
    if (typeof reminderEnabled === 'boolean') goal.reminderEnabled = reminderEnabled;
    if (reminderFrequency === 'mingguan' || reminderFrequency === 'bulanan') {
      goal.reminderFrequency = reminderFrequency;
    }
    saveStore(store);
    res.json({ state: { authenticated: true, ...account.state } });
  });

  // Notifications
  app.post('/api/notifications/read-all', requireAuth, (req: AuthenticatedRequest, res) => {
    const account = req.authAccount!;
    account.state.notifications = account.state.notifications.map((n) => ({ ...n, isRead: true }));
    saveStore(store);
    res.json({ state: { authenticated: true, ...account.state } });
  });

  app.post('/api/notifications/:id/read', requireAuth, (req: AuthenticatedRequest, res) => {
    const account = req.authAccount!;
    const { id } = req.params;
    account.state.notifications = account.state.notifications.map((n) =>
      n.id === id ? { ...n, isRead: true } : n
    );
    saveStore(store);
    res.json({ state: { authenticated: true, ...account.state } });
  });

  // Prayer Settings
  app.put('/api/prayer/settings', requireAuth, (req: AuthenticatedRequest, res) => {
    const account = req.authAccount!;
    const { cityName, latitude, longitude, timezoneOffset, notificationsEnabled, enabledPrayers } = req.body as {
      cityName?: string;
      latitude?: number;
      longitude?: number;
      timezoneOffset?: number;
      notificationsEnabled?: boolean;
      enabledPrayers?: Partial<Record<PrayerName, boolean>>;
    };
    if (cityName) account.state.prayerSettings.cityName = cityName;
    if (typeof latitude === 'number' && typeof longitude === 'number') {
      account.state.prayerSettings.latitude = latitude;
      account.state.prayerSettings.longitude = longitude;
    }
    if (typeof timezoneOffset === 'number' && (timezoneOffset === 7 || timezoneOffset === 8 || timezoneOffset === 9)) {
      account.state.prayerSettings.timezoneOffset = timezoneOffset;
    }
    if (typeof notificationsEnabled === 'boolean') {
      account.state.prayerSettings.notificationsEnabled = notificationsEnabled;
    }
    if (enabledPrayers) {
      account.state.prayerSettings.enabledPrayers = {
        ...account.state.prayerSettings.enabledPrayers,
        ...enabledPrayers,
      };
    }
    saveStore(store);
    res.json({ state: { authenticated: true, ...account.state } });
  });

  // Profile & Security
  app.put('/api/profile', requireAuth, (req: AuthenticatedRequest, res) => {
    const account = req.authAccount!;
    const { fullName, email, phone, biometricEnabled, otpEnabled, aiFinancialAccess } = req.body as {
      fullName?: string;
      email?: string;
      phone?: string;
      biometricEnabled?: boolean;
      otpEnabled?: boolean;
      aiFinancialAccess?: boolean;
    };
    if (fullName?.trim()) account.state.profile.fullName = fullName.trim().slice(0, 60);
    if (email?.trim()) account.state.profile.email = email.trim();
    if (phone?.trim()) account.state.profile.phone = phone.trim();
    if (typeof biometricEnabled === 'boolean') account.state.profile.biometricEnabled = biometricEnabled;
    if (typeof otpEnabled === 'boolean') account.state.profile.otpEnabled = otpEnabled;
    if (typeof aiFinancialAccess === 'boolean') account.state.profile.aiFinancialAccess = aiFinancialAccess;
    saveStore(store);
    res.json({ state: { authenticated: true, ...account.state } });
  });

  app.post('/api/security/change-password', requireAuth, (req: AuthenticatedRequest, res) => {
    const account = req.authAccount!;
    const { currentPassword, newPassword } = req.body as {
      currentPassword?: string;
      newPassword?: string;
    };
    if (!currentPassword || !verifySecret(currentPassword, account.passwordHash)) {
      res.status(403).json({ error: 'Kata sandi saat ini tidak sesuai.' });
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      res.status(400).json({ error: 'Kata sandi baru minimal 6 karakter.' });
      return;
    }
    account.passwordHash = hashSecret(newPassword);
    account.state.notifications.unshift({
      id: `notif-${Date.now()}`,
      category: 'aktivitas_akun',
      title: 'Kata Sandi Diperbarui',
      message: 'Kata sandi akun SAFINA Anda berhasil diperbarui pada sesi ini.',
      isRead: false,
      createdAt: new Date().toISOString(),
    });
    saveStore(store);
    res.json({ ok: true, state: { authenticated: true, ...account.state } });
  });

  app.post('/api/security/change-pin', requireAuth, (req: AuthenticatedRequest, res) => {
    const account = req.authAccount!;
    const { currentPin, newPin } = req.body as {
      currentPin?: string;
      newPin?: string;
    };
    if (!currentPin || !verifySecret(currentPin, account.pinHash)) {
      res.status(403).json({ error: 'PIN transaksi saat ini tidak sesuai.' });
      return;
    }
    if (!newPin || !/^\d{6}$/.test(newPin)) {
      res.status(400).json({ error: 'PIN transaksi baru harus 6 digit angka.' });
      return;
    }
    account.pinHash = hashSecret(newPin);
    account.state.notifications.unshift({
      id: `notif-${Date.now()}`,
      category: 'aktivitas_akun',
      title: 'PIN Transaksi Diperbarui',
      message: 'PIN transaksi 6 digit Anda berhasil diperbarui dan disimpan dalam bentuk hash aman.',
      isRead: false,
      createdAt: new Date().toISOString(),
    });
    saveStore(store);
    res.json({ ok: true, state: { authenticated: true, ...account.state } });
  });

  // SAFINA AI Chat (Server-side @google/genai + Gemini API)
  app.post('/api/ai/chat', requireAuth, async (req: AuthenticatedRequest, res) => {
    const account = req.authAccount!;
    const { message } = req.body as { message?: string };
    if (!message || !message.trim()) {
      res.status(400).json({ error: 'Pertanyaan tidak boleh kosong.' });
      return;
    }
    const userMsg: ChatMessage = {
      id: `chat-u-${Date.now()}`,
      role: 'user',
      content: message.trim(),
      createdAt: new Date().toISOString(),
    };
    account.state.chatHistory.push(userMsg);

    const apiKey = process.env.GEMINI_API_KEY;
    let assistantText = '';

    if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
      try {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });

        const financialContext = account.state.profile.aiFinancialAccess
          ? `Data Keuangan Pengguna ${account.state.profile.fullName} (Mode Demo): Saldo=${formatRupiahServer(account.state.wallet.balance)}, Pemasukan Bulanan=${formatRupiahServer(account.state.wallet.monthlyIncome)}, Pengeluaran Bulanan=${formatRupiahServer(account.state.wallet.monthlyExpense)}, Pengeluaran Nonprioritas Bulan Ini=${formatRupiahServer(account.state.wallet.currentMonthNonPriorityExpense)}, Bulan Lalu=${formatRupiahServer(account.state.wallet.previousMonthNonPriorityExpense)}, Anti-Israf Aktif=${account.state.wallet.antiIsrafTriggered ? 'Ya' : 'Tidak'}, Target Keuangan=${account.state.goals.map((g) => `${g.name} (${formatRupiahServer(g.currentAmount)}/${formatRupiahServer(g.targetAmount)})`).join(', ')}.`
          : 'Pengguna tidak mengizinkan pembacaan ringkasan saldo/transaksi; jawab secara edukatif dan umum tanpa menyebut angka pribadi.';

        const recentHistory = account.state.chatHistory
          .slice(-8, -1)
          .map((c) => `${c.role === 'user' ? 'Pengguna' : 'SAFINA AI'}: ${c.content}`)
          .join('\n');

        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `${recentHistory ? `Riwayat singkat:\n${recentHistory}\n\n` : ''}Pertanyaan pengguna saat ini: ${message.trim()}`,
          config: {
            systemInstruction: `Anda adalah SAFINA AI, asisten keuangan syariah resmi di dalam aplikasi e-wallet SAFINA (Sahabat Finansial Syariah).
Aturan WAJIB:
1. Gunakan bahasa Indonesia yang ramah, sopan, jelas, ringkas, dan praktis.
2. Berikan edukasi ekonomi Islam & keuangan syariah yang akurat (riba, gharar, maysir, israf, tabdzir, zakat, infak, sedekah, wakaf, prinsip akad DSN-MUI) serta konsultasi anggaran pribadi & cara menghindari perilaku konsumtif.
3. DILARANG KERAS membuat, menyebutkan, atau menghitung skor "Financial Health Score" dalam bentuk angka atau huruf apa pun.
4. Jangan mengklaim sertifikasi syariah resmi dari otoritas tanpa penelaahan; jelaskan bahwa panduan bersifat edukatif berdasarkan prinsip syariah & acuan fatwa DSN-MUI.
5. ${financialContext}`,
          },
        });
        assistantText = (response.text || '').trim();
        if (!assistantText) {
          throw new Error('Respons AI kosong dari server.');
        }
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : 'Gagal menghubungi layanan Gemini AI.';
        account.state.chatHistory.pop();
        res.status(502).json({ error: `Layanan SAFINA AI mengalami kendala: ${errMsg}` });
        return;
      }
    } else {
      assistantText = buildRuleBasedAiReply(account, message.trim());
    }

    const botMsg: ChatMessage = {
      id: `chat-a-${Date.now()}`,
      role: 'assistant',
      content: assistantText,
      createdAt: new Date().toISOString(),
    };
    account.state.chatHistory.push(botMsg);
    if (account.state.chatHistory.length > 60) {
      account.state.chatHistory = account.state.chatHistory.slice(-60);
    }
    saveStore(store);

    res.json({
      reply: botMsg,
      chatHistory: account.state.chatHistory,
    });
  });

  app.post('/api/ai/clear', requireAuth, (req: AuthenticatedRequest, res) => {
    const account = req.authAccount!;
    account.state.chatHistory = [
      {
        id: `chat-welcome-${Date.now()}`,
        role: 'assistant',
        content:
          'Percakapan telah dimulai ulang. Silakan tanyakan apa saja seputar anggaran syariah, pengendalian israf, ZISWAF, atau perencanaan tabungan Anda.',
        createdAt: new Date().toISOString(),
      },
    ];
    saveStore(store);
    res.json({ chatHistory: account.state.chatHistory });
  });

  // Vite / Static Serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SAFINA server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
