import { useState, useEffect } from 'react';
import {
  Clock,
  Compass,
  Calculator,
  HeartHandshake,
  HandHeart,
  Landmark,
  Users,
  MapPin,
  Bell,
  CheckCircle2,
  Navigation,
  ExternalLink,
  Search,
} from 'lucide-react';
import {
  INDONESIAN_CITIES,
  INDONESIAN_PROVINCES,
  SOCIAL_PROGRAMS,
  type SocialProgram,
} from '../data/demoCatalog';
import type {
  PrayerName,
  SafinaAppState,
  TransactionCategory,
  TransactionRecord,
} from '../types/safina';
import {
  computeQiblaBearing,
  formatCountdown,
  getCardinalDirectionId,
  getHijriDateIndonesian,
  getPrayerScheduleList,
  getTimezoneLabel,
  inferIndonesianTimezone,
} from '../utils/islamicUtils';
import { formatDateShortId, formatRupiah } from '../utils/formatters';
import { PinVerificationModal } from './PinVerificationModal';

type IbadahSubmenu = 'salat' | 'kiblat' | 'zakat' | 'infak' | 'sedekah' | 'wakaf' | 'program';

interface WorshipSocialViewProps {
  state: SafinaAppState;
  initialSubmenu?: string;
  onUpdatePrayerSettings: (payload: {
    cityName?: string;
    latitude?: number;
    longitude?: number;
    timezoneOffset?: number;
    notificationsEnabled?: boolean;
    enabledPrayers?: Partial<Record<PrayerName, boolean>>;
  }) => Promise<void>;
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
    donationType: 'zakat' | 'infak' | 'sedekah' | 'wakaf' | 'program_sosial';
    isRoutine?: boolean;
  }) => Promise<TransactionRecord>;
  onTransactionSuccess: (trx: TransactionRecord) => void;
}

interface PendingDonation {
  category: TransactionCategory;
  donationType: 'zakat' | 'infak' | 'sedekah' | 'wakaf' | 'program_sosial';
  title: string;
  institution: string;
  amount: number;
  akad: string;
  note: string;
  isRoutine: boolean;
}

export function WorshipSocialView({
  state,
  initialSubmenu,
  onUpdatePrayerSettings,
  onExecuteTransaction,
  onTransactionSuccess,
}: WorshipSocialViewProps) {
  const [submenu, setSubmenu] = useState<IbadahSubmenu>(() => {
    const valid: IbadahSubmenu[] = ['salat', 'kiblat', 'zakat', 'infak', 'sedekah', 'wakaf', 'program'];
    return valid.includes(initialSubmenu as IbadahSubmenu) ? (initialSubmenu as IbadahSubmenu) : 'salat';
  });

  useEffect(() => {
    const valid: IbadahSubmenu[] = ['salat', 'kiblat', 'zakat', 'infak', 'sedekah', 'wakaf', 'program'];
    if (initialSubmenu && valid.includes(initialSubmenu as IbadahSubmenu)) {
      setSubmenu(initialSubmenu as IbadahSubmenu);
    }
  }, [initialSubmenu]);

  // Live clock for prayer countdown
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Geolocation & region search state
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [selectedProvince, setSelectedProvince] = useState<string>('semua');
  const [citySearchQuery, setCitySearchQuery] = useState<string>('');

  // Qibla sensor state
  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);
  const [sensorStatus, setSensorStatus] = useState<'idle' | 'active' | 'unsupported' | 'denied'>('idle');

  // Zakat calculator state
  const [zakatType, setZakatType] = useState<'penghasilan' | 'maal'>('penghasilan');
  const [monthlySalaryInput, setMonthlySalaryInput] = useState('3000000');
  const [otherIncomeInput, setOtherIncomeInput] = useState('0');
  const [maalAssetsInput, setMaalAssetsInput] = useState('120000000');
  const [maalDebtInput, setMaalDebtInput] = useState('0');
  const [goldPricePerGram] = useState(1450000); // Reference demo gold price Rp1.450.000/g

  // Infak, Sedekah, Wakaf state
  const [infakAmount, setInfakAmount] = useState('50000');
  const [infakPurpose, setInfakPurpose] = useState('Infak Masjid & Pendidikan Yatim');
  const [sedekahAmount, setSedekahAmount] = useState('25000');
  const [sedekahProgram, setSedekahProgram] = useState('Sedekah Subuh Berkah');
  const [sedekahRoutine, setSedekahRoutine] = useState(true);
  const [wakafAmount, setWakafAmount] = useState('100000');
  const [wakafProgram, setWakafProgram] = useState('Wakaf Sumur Air Bersih & Tempat Wudu');

  // Social program filter
  const [programCategory, setProgramCategory] = useState<string>('semua');
  const [customProgramAmounts, setCustomProgramAmounts] = useState<Record<string, string>>({});

  // PIN verification state
  const [pendingDonation, setPendingDonation] = useState<PendingDonation | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const { prayerSettings, donations } = state;
  const schedule = getPrayerScheduleList(
    now,
    prayerSettings.latitude,
    prayerSettings.longitude,
    prayerSettings.timezoneOffset
  );
  const hijriDate = getHijriDateIndonesian(now);
  const qiblaBearing = computeQiblaBearing(prayerSettings.latitude, prayerSettings.longitude);
  const cardinalLabel = getCardinalDirectionId(qiblaBearing);

  const filteredCities = INDONESIAN_CITIES.filter((c) => {
    const matchProvince = selectedProvince === 'semua' || c.province === selectedProvince;
    const q = citySearchQuery.trim().toLowerCase();
    const matchSearch =
      !q || c.name.toLowerCase().includes(q) || c.province.toLowerCase().includes(q);
    return matchProvince && matchSearch;
  });

  // Zakat calculation
  const nisabMaal = 85 * goldPricePerGram;
  const nisabPenghasilanBulanan = Math.round(nisabMaal / 12);

  const totalPenghasilan =
    (Number(monthlySalaryInput.replace(/\D/g, '')) || 0) +
    (Number(otherIncomeInput.replace(/\D/g, '')) || 0);
  const wajibZakatPenghasilan = totalPenghasilan >= nisabPenghasilanBulanan;
  const zakatPenghasilanNominal = Math.round(totalPenghasilan * 0.025);

  const netMaal = Math.max(
    0,
    (Number(maalAssetsInput.replace(/\D/g, '')) || 0) -
      (Number(maalDebtInput.replace(/\D/g, '')) || 0)
  );
  const wajibZakatMaal = netMaal >= nisabMaal;
  const zakatMaalNominal = Math.round(netMaal * 0.025);

  const requestUserLocation = () => {
    setGeoStatus('Meminta izin lokasi perangkat...');
    if (!navigator.geolocation) {
      setGeoStatus('Browser tidak mendukung geolokasi. Gunakan pilihan kota manual.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        const inferredTz = inferIndonesianTimezone(lon, lat);
        await onUpdatePrayerSettings({
          cityName: `Koordinat (${lat}, ${lon})`,
          latitude: lat,
          longitude: lon,
          timezoneOffset: inferredTz,
        });
        setGeoStatus(
          `Lokasi diperbarui ke koordinat ${lat}, ${lon} (${getTimezoneLabel(inferredTz)}).`
        );
      },
      () => {
        setGeoStatus('Akses lokasi ditolak. Silakan pilih kota secara manual di bawah.');
      },
      { timeout: 8000 }
    );
  };

  useEffect(() => {
    if (submenu !== 'kiblat') return;
    const handleOrientation = (event: DeviceOrientationEvent) => {
      const webkitHeading = (event as DeviceOrientationEvent & { webkitCompassHeading?: number })
        .webkitCompassHeading;
      if (typeof webkitHeading === 'number') {
        setDeviceHeading(webkitHeading);
        setSensorStatus('active');
      } else if (typeof event.alpha === 'number') {
        setDeviceHeading((360 - event.alpha) % 360);
        setSensorStatus('active');
      }
    };

    if (typeof window !== 'undefined' && 'DeviceOrientationEvent' in window) {
      window.addEventListener('deviceorientation', handleOrientation);
      return () => window.removeEventListener('deviceorientation', handleOrientation);
    }
    setSensorStatus('unsupported');
    return undefined;
  }, [submenu]);

  const activateCompassSensor = async () => {
    const DevOrient = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (!DevOrient) {
      setSensorStatus('unsupported');
      return;
    }
    if (typeof DevOrient.requestPermission === 'function') {
      try {
        const perm = await DevOrient.requestPermission();
        if (perm !== 'granted') {
          setSensorStatus('denied');
          return;
        }
        setSensorStatus('active');
      } catch {
        setSensorStatus('denied');
      }
    } else {
      setSensorStatus('active');
    }
  };

  const triggerDonationPin = (payload: PendingDonation) => {
    setLocalError(null);
    if (payload.amount < 1000) {
      setLocalError('Minimal nominal penyaluran adalah Rp1.000.');
      return;
    }
    if (payload.amount > state.wallet.balance) {
      setLocalError(
        `Saldo tidak mencukupi. Saldo aktif Anda ${formatRupiah(state.wallet.balance)}.`
      );
      return;
    }
    setIdempotencyKey(`zis-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
    setPendingDonation(payload);
  };

  const handleConfirmPin = async (pin: string, otpCode?: string) => {
    if (!pendingDonation) return;
    const trx = await onExecuteTransaction({
      idempotencyKey,
      pin,
      otpCode,
      category: pendingDonation.category,
      title: pendingDonation.title,
      recipientName: pendingDonation.institution,
      recipientAccount: 'ZISWAF-SAFINA',
      institution: pendingDonation.institution,
      amount: pendingDonation.amount,
      adminFee: 0,
      note: pendingDonation.note,
      akad: pendingDonation.akad,
      donationType: pendingDonation.donationType,
      isRoutine: pendingDonation.isRoutine,
    });
    setPendingDonation(null);
    onTransactionSuccess(trx);
  };

  const submenuItems: { id: IbadahSubmenu; label: string; group: string; icon: typeof Clock }[] = [
    { id: 'salat', label: 'Pengingat Salat', group: 'Ibadah', icon: Clock },
    { id: 'kiblat', label: 'Arah Kiblat', group: 'Ibadah', icon: Compass },
    { id: 'zakat', label: 'Zakat', group: 'Sosial', icon: Calculator },
    { id: 'infak', label: 'Infak', group: 'Sosial', icon: HeartHandshake },
    { id: 'sedekah', label: 'Sedekah', group: 'Sosial', icon: HandHeart },
    { id: 'wakaf', label: 'Wakaf', group: 'Sosial', icon: Landmark },
    { id: 'program', label: 'Program Sosial', group: 'Sosial', icon: Users },
  ];

  const compassNeedleRotation =
    deviceHeading !== null ? (qiblaBearing - deviceHeading + 360) % 360 : qiblaBearing;

  const filteredPrograms =
    programCategory === 'semua'
      ? SOCIAL_PROGRAMS
      : SOCIAL_PROGRAMS.filter((p) => p.category === programCategory);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#4A7C66]">
            Ibadah Harian & Keuangan Sosial Islam (ZISWAF) · Mode Demonstrasi
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#10231C]">
            Ibadah & Sosial
          </h1>
        </div>
        <div className="text-xs text-[#4F685D]">
          Tanggal Hijriah: <strong className="text-[#0D4A36]">{hijriDate}</strong>
        </div>
      </div>

      {/* Submenu Navigation */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-[#EAF2ED] rounded-2xl">
        {submenuItems.map((item) => {
          const Icon = item.icon;
          const active = submenu === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSubmenu(item.id);
                setLocalError(null);
              }}
              className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0D4A36] text-white shadow-xs'
                  : 'text-[#39554A] hover:bg-white/70 hover:text-[#0D4A36]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {localError && (
        <div role="alert" className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-xs text-[#B91C1C]">
          {localError}
        </div>
      )}

      {/* BAGIAN 1A: PENGINGAT WAKTU SALAT */}
      {submenu === 'salat' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-5">
            {/* Next Prayer Countdown */}
            <div className="bg-[#0D4A36] text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#CBE0D6]">
                  Menuju Waktu Salat Berikutnya · {prayerSettings.cityName} ({schedule.timezoneLabel})
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold">
                  {schedule.nextPrayer.label}
                </h2>
                <p className="mt-1 text-xs text-[#D6E7DF]">{hijriDate}</p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs text-[#CBE0D6]">Hitung Mundur</p>
                <p className="font-mono-num text-3xl font-bold text-[#F6DF9F]">
                  {formatCountdown(schedule.nextPrayer.remainingSeconds)}
                </p>
              </div>
            </div>

            {/* Five Daily Prayer Times */}
            <div className="bg-white rounded-2xl border border-[#DCE6E0] divide-y divide-[#EDF3EF]">
              {schedule.items.map((item) => {
                const isNext = item.key === schedule.nextPrayer.key && !item.passed;
                const enabled = prayerSettings.enabledPrayers[item.key];
                return (
                  <div
                    key={item.key}
                    className={`p-4 sm:px-6 flex items-center justify-between gap-4 ${
                      isNext ? 'bg-[#F2F8F4]' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-display font-bold text-base text-[#10231C]">
                          {item.label}
                        </span>
                        <span className="text-xs text-[#546E63]">
                          {item.passed ? 'Sudah lewat' : isNext ? 'Berikutnya' : 'Akan datang'}
                        </span>
                      </div>
                      <p className="text-xs text-[#546E63] mt-0.5">
                        Pengingat {enabled ? 'Aktif' : 'Nonaktif'}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="font-mono-num text-lg font-bold text-[#0D4A36]">
                        {item.timeFormatted}{' '}
                        <span className="text-xs font-medium text-[#4A7C66]">
                          {schedule.timezoneLabel}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdatePrayerSettings({
                            enabledPrayers: { [item.key]: !enabled },
                          })
                        }
                        aria-label={`Ubah pengingat salat ${item.label}`}
                        className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                          enabled
                            ? 'bg-[#0D4A36] border-[#0D4A36] text-white'
                            : 'bg-white border-[#CEDBD4] text-[#546E63]'
                        }`}
                      >
                        {enabled ? 'Aktif' : 'Mati'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Location & Notification Preferences */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#DCE6E0] p-6 space-y-5">
            <div>
              <h3 className="font-display text-base font-bold text-[#10231C]">
                Pengaturan Wilayah Indonesia & Pengingat
              </h3>
              <p className="text-xs text-[#546E63] mt-0.5">
                Mencakup seluruh 38 provinsi di Indonesia (WIB, WITA, WIT)
              </p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={requestUserLocation}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#0D4A36] text-xs font-semibold text-[#0D4A36] hover:bg-[#EFF5F2] flex items-center justify-center gap-2 cursor-pointer"
              >
                <MapPin className="w-4 h-4" />
                <span>Gunakan Lokasi GPS Perangkat</span>
              </button>

              {geoStatus && <p className="text-xs text-[#4A7C66]">{geoStatus}</p>}

              <div>
                <label className="block text-xs font-medium text-[#4F685D] mb-1.5">
                  Filter Provinsi ({INDONESIAN_PROVINCES.length} Provinsi)
                </label>
                <select
                  aria-label="Filter provinsi di Indonesia"
                  value={selectedProvince}
                  onChange={(e) => setSelectedProvince(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] bg-white text-sm"
                >
                  <option value="semua">Semua Provinsi di Indonesia ({INDONESIAN_CITIES.length} Daerah)</option>
                  {INDONESIAN_PROVINCES.map((prov) => (
                    <option key={prov} value={prov}>
                      {prov}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4F685D] mb-1.5">
                  Cari Kota / Kabupaten
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-[#5D786C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={citySearchQuery}
                    onChange={(e) => setCitySearchQuery(e.target.value)}
                    placeholder="Ketik nama kota/kabupaten (mis. Aceh, Makassar, Merauke)..."
                    className="w-full min-h-[42px] pl-9 pr-3.5 py-2 rounded-xl border border-[#CEDBD4] text-sm focus:outline-none focus:border-[#0D4A36]"
                  />
                </div>
              </div>

              <div className="border border-[#DCE6E0] rounded-xl max-h-56 overflow-y-auto divide-y divide-[#EDF3EF]">
                {filteredCities.length === 0 ? (
                  <p className="p-4 text-xs text-[#546E63] text-center">
                    Daerah tidak ditemukan. Coba kata kunci kota atau provinsi lain.
                  </p>
                ) : (
                  filteredCities.map((city) => {
                    const isSelected = prayerSettings.cityName === city.name;
                    const tzLabel = getTimezoneLabel(city.timezoneOffset);
                    return (
                      <button
                        key={`${city.province}-${city.name}`}
                        type="button"
                        onClick={() =>
                          onUpdatePrayerSettings({
                            cityName: city.name,
                            latitude: city.latitude,
                            longitude: city.longitude,
                            timezoneOffset: city.timezoneOffset,
                          })
                        }
                        className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#EFF5F2] text-[#0D4A36]'
                            : 'bg-white hover:bg-[#F7FAF8] text-[#10231C]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">{city.name}</p>
                          <p className="text-[11px] text-[#546E63] truncate">{city.province}</p>
                        </div>
                        <span className="text-[11px] font-mono-num font-semibold text-[#4A7C66] whitespace-nowrap shrink-0">
                          {tzLabel} {isSelected ? '· Aktif' : ''}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-[#E6EFEA]">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <Bell className="w-4 h-4 text-[#0D4A36]" />
                  <div>
                    <p className="text-sm font-semibold text-[#10231C]">
                      Notifikasi Pengingat Salat
                    </p>
                    <p className="text-xs text-[#546E63]">
                      Tampilkan pengingat sebelum waktu salat masuk
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={prayerSettings.notificationsEnabled}
                  onChange={(e) =>
                    onUpdatePrayerSettings({ notificationsEnabled: e.target.checked })
                  }
                  className="w-5 h-5 accent-[#0D4A36]"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* BAGIAN 1B: ARAH KIBLAT */}
      {submenu === 'kiblat' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 bg-white rounded-2xl border border-[#DCE6E0] p-6 flex flex-col items-center text-center space-y-5">
            <div>
              <h2 className="font-display text-lg font-bold text-[#10231C]">
                Kompas Arah Kiblat
              </h2>
              <p className="text-xs text-[#546E63] mt-1">
                Lokasi acuan: {prayerSettings.cityName} ({prayerSettings.latitude.toFixed(3)},{' '}
                {prayerSettings.longitude.toFixed(3)})
              </p>
            </div>

            {/* Interactive SVG Qibla Compass */}
            <div className="relative w-64 h-64 flex items-center justify-center">
              <svg viewBox="0 0 240 240" className="w-full h-full">
                <circle
                  cx="120"
                  cy="120"
                  r="108"
                  fill="#F7FAF8"
                  stroke="#CEDBD4"
                  strokeWidth="2"
                />
                <circle
                  cx="120"
                  cy="120"
                  r="90"
                  fill="none"
                  stroke="#E2EBE6"
                  strokeDasharray="4 4"
                  strokeWidth="1.5"
                />
                {/* Cardinal markers */}
                <text x="120" y="28" textAnchor="middle" className="text-xs font-bold fill-[#0D4A36]">
                  U
                </text>
                <text x="212" y="124" textAnchor="middle" className="text-xs font-semibold fill-[#546E63]">
                  T
                </text>
                <text x="120" y="220" textAnchor="middle" className="text-xs font-semibold fill-[#546E63]">
                  S
                </text>
                <text x="28" y="124" textAnchor="middle" className="text-xs font-semibold fill-[#546E63]">
                  B
                </text>

                {/* Qibla Pointer Group */}
                <g transform={`rotate(${compassNeedleRotation} 120 120)`}>
                  <line
                    x1="120"
                    y1="120"
                    x2="120"
                    y2="34"
                    stroke="#0D4A36"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <polygon points="120,24 111,46 129,46" fill="#C59B38" />
                  <circle cx="120" cy="120" r="8" fill="#0D4A36" stroke="#D4AF37" strokeWidth="2.5" />
                </g>
              </svg>
            </div>

            <div className="space-y-1">
              <p className="font-mono-num text-2xl font-bold text-[#0D4A36]">
                {qiblaBearing.toFixed(1)}° ({cardinalLabel})
              </p>
              <p className="text-xs text-[#546E63]">
                {deviceHeading !== null
                  ? `Sensor kompas aktif · Orientasi perangkat ${Math.round(deviceHeading)}°`
                  : 'Menampilkan arah geografis menuju Ka’bah (21.422° LU, 39.826° BT)'}
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-3 w-full">
              <button
                type="button"
                onClick={activateCompassSensor}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0D4A36] hover:bg-[#093828] text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Navigation className="w-4 h-4" />
                <span>Aktifkan Sensor Kompas</span>
              </button>
              <button
                type="button"
                onClick={requestUserLocation}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-[#CEDBD4] hover:bg-[#EFF5F2] text-xs font-semibold text-[#0D4A36] flex items-center gap-2 cursor-pointer"
              >
                <MapPin className="w-4 h-4" />
                <span>Perbarui Koordinat</span>
              </button>
            </div>

            {sensorStatus === 'unsupported' && (
              <p className="text-xs text-[#B45309]">
                Perangkat atau browser Anda tidak mendukung sensor orientasi. Gunakan panduan sudut derajat dan alternatif peta di samping.
              </p>
            )}
            {sensorStatus === 'denied' && (
              <p className="text-xs text-[#B91C1C]">
                Izin sensor kompas ditolak oleh browser. Gunakan alternatif peta arah kiblat.
              </p>
            )}
          </div>

          {/* Calibration & Map Alternative */}
          <div className="lg:col-span-6 space-y-5">
            <div className="bg-white rounded-2xl border border-[#DCE6E0] p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-[#10231C]">
                Petunjuk Kalibrasi Kompas
              </h3>
              <ul className="text-sm text-[#4F685D] space-y-2 leading-relaxed">
                <li>1. Jauhkan ponsel dari benda bermagnet kuat (casing magnetik, laptop, speaker).</li>
                <li>2. Gerakkan ponsel membentuk pola angka 8 secara perlahan selama 5 detik.</li>
                <li>3. Pegang perangkat secara datar sejajar permukaan lantai untuk akurasi optimal.</li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl border border-[#DCE6E0] p-6 space-y-4">
              <h3 className="font-display text-base font-bold text-[#10231C]">
                Alternatif Arah Kiblat (Tanpa Sensor)
              </h3>
              <p className="text-sm text-[#4F685D] leading-relaxed">
                Dari {prayerSettings.cityName}, arah kiblat berada pada sudut{' '}
                <strong className="font-mono-num text-[#0D4A36]">{qiblaBearing.toFixed(1)}°</strong>{' '}
                searah jarum jam dari Utara sejati ({cardinalLabel} — sedikit serong ke Utara dari arah Barat).
              </p>
              <a
                href={`https://www.openstreetmap.org/?mlat=21.4225&mlon=39.8262#map=5/${prayerSettings.latitude}/${prayerSettings.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] px-4 py-2 rounded-xl border border-[#0D4A36] text-xs font-semibold text-[#0D4A36] hover:bg-[#EFF5F2] items-center gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Buka Peta Koordinat Lokasi & Mekah</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* BAGIAN 2A: ZAKAT */}
      {submenu === 'zakat' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#DCE6E0] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-[#10231C]">
                Kalkulator & Pembayaran Zakat
              </h2>
              <div className="flex items-center gap-1 p-1 bg-[#F2F7F4] rounded-xl">
                <button
                  type="button"
                  onClick={() => setZakatType('penghasilan')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    zakatType === 'penghasilan'
                      ? 'bg-white text-[#0D4A36] shadow-xs'
                      : 'text-[#546E63]'
                  }`}
                >
                  Zakat Penghasilan
                </button>
                <button
                  type="button"
                  onClick={() => setZakatType('maal')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    zakatType === 'maal' ? 'bg-white text-[#0D4A36] shadow-xs' : 'text-[#546E63]'
                  }`}
                >
                  Zakat Maal
                </button>
              </div>
            </div>

            {zakatType === 'penghasilan' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#4F685D] mb-1.5">
                      Penghasilan Bulanan (Rp)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={monthlySalaryInput}
                      onChange={(e) => setMonthlySalaryInput(e.target.value.replace(/\D/g, ''))}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] font-mono-num text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4F685D] mb-1.5">
                      Pendapatan Tambahan / Bonus (Rp)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={otherIncomeInput}
                      onChange={(e) => setOtherIncomeInput(e.target.value.replace(/\D/g, ''))}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] font-mono-num text-sm"
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-[#F7FAF8] border border-[#E2EBE6] p-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#546E63]">Acuan Nisab Bulanan (setara 85g emas / 12)</span>
                    <span className="font-mono-num font-semibold text-[#10231C]">
                      {formatRupiah(nisabPenghasilanBulanan)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#546E63]">Total Penghasilan</span>
                    <span className="font-mono-num font-semibold text-[#10231C]">
                      {formatRupiah(totalPenghasilan)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#546E63]">Status Kewajiban</span>
                    <span className="font-semibold text-[#0D4A36]">
                      {wajibZakatPenghasilan
                        ? 'Mencapai Nisab (Wajib Zakat 2,5%)'
                        : 'Belum Mencapai Nisab (Dapat diniatkan Infak/Sedekah)'}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#E2EBE6] flex justify-between items-center">
                    <span className="font-bold text-[#10231C]">Estimasi Zakat (2,5%)</span>
                    <span className="font-mono-num text-xl font-bold text-[#0D4A36]">
                      {formatRupiah(zakatPenghasilanNominal)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    triggerDonationPin({
                      category: 'zakat',
                      donationType: 'zakat',
                      title: 'Pembayaran Zakat Penghasilan',
                      institution: 'BAZNAS / LAZ Mitra SAFINA (Simulasi Demo)',
                      amount: zakatPenghasilanNominal,
                      akad: 'Zakat Mal / Penghasilan (2,5%)',
                      note: `Zakat penghasilan atas pendapatan ${formatRupiah(totalPenghasilan)}`,
                      isRoutine: false,
                    })
                  }
                  className="w-full min-h-[46px] px-5 py-3 rounded-xl bg-[#0D4A36] hover:bg-[#093828] text-white text-sm font-semibold cursor-pointer"
                >
                  Bayar Zakat Penghasilan ({formatRupiah(zakatPenghasilanNominal)})
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#4F685D] mb-1.5">
                      Total Harta / Tabungan / Emas (1 Haul) (Rp)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={maalAssetsInput}
                      onChange={(e) => setMaalAssetsInput(e.target.value.replace(/\D/g, ''))}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] font-mono-num text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4F685D] mb-1.5">
                      Utang Jatuh Tempo (Rp)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={maalDebtInput}
                      onChange={(e) => setMaalDebtInput(e.target.value.replace(/\D/g, ''))}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] font-mono-num text-sm"
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-[#F7FAF8] border border-[#E2EBE6] p-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#546E63]">Nisab Zakat Maal (85 gram emas)</span>
                    <span className="font-mono-num font-semibold text-[#10231C]">
                      {formatRupiah(nisabMaal)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#546E63]">Harta Bersih</span>
                    <span className="font-mono-num font-semibold text-[#10231C]">
                      {formatRupiah(netMaal)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#546E63]">Status Nisab</span>
                    <span className="font-semibold text-[#0D4A36]">
                      {wajibZakatMaal ? 'Mencapai Nisab (Wajib Zakat 2,5%)' : 'Belum Mencapai Nisab'}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#E2EBE6] flex justify-between items-center">
                    <span className="font-bold text-[#10231C]">Estimasi Zakat Maal (2,5%)</span>
                    <span className="font-mono-num text-xl font-bold text-[#0D4A36]">
                      {formatRupiah(zakatMaalNominal)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!wajibZakatMaal || zakatMaalNominal <= 0}
                  onClick={() =>
                    triggerDonationPin({
                      category: 'zakat',
                      donationType: 'zakat',
                      title: 'Pembayaran Zakat Maal',
                      institution: 'BAZNAS / LAZ Mitra SAFINA (Simulasi Demo)',
                      amount: zakatMaalNominal,
                      akad: 'Zakat Maal (2,5%)',
                      note: `Zakat maal atas harta bersih ${formatRupiah(netMaal)}`,
                      isRoutine: false,
                    })
                  }
                  className="w-full min-h-[46px] px-5 py-3 rounded-xl bg-[#0D4A36] hover:bg-[#093828] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
                >
                  Bayar Zakat Maal ({formatRupiah(zakatMaalNominal)})
                </button>
              </div>
            )}
          </div>

          <DonationHistoryCard
            title="Riwayat Pembayaran Zakat"
            items={donations.filter((d) => d.type === 'zakat')}
          />
        </div>
      )}

      {/* BAGIAN 2B: INFAK */}
      {submenu === 'infak' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#DCE6E0] p-6 space-y-5">
            <h2 className="font-display text-lg font-bold text-[#10231C]">Tunaikan Infak</h2>
            <div className="flex flex-wrap gap-2">
              {[25000, 50000, 100000, 250000].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setInfakAmount(String(v))}
                  className={`px-4 py-2 rounded-xl border text-xs font-mono-num font-semibold cursor-pointer ${
                    infakAmount === String(v)
                      ? 'border-[#0D4A36] bg-[#EFF5F2] text-[#0D4A36]'
                      : 'border-[#CEDBD4] text-[#10231C]'
                  }`}
                >
                  {formatRupiah(v)}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#4F685D] mb-1.5">
                  Nominal Infak Sendiri (Rp)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={infakAmount}
                  onChange={(e) => setInfakAmount(e.target.value.replace(/\D/g, ''))}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] font-mono-num text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4F685D] mb-1.5">
                  Tujuan Infak
                </label>
                <select
                  value={infakPurpose}
                  onChange={(e) => setInfakPurpose(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] bg-white text-sm"
                >
                  <option value="Infak Masjid & Pendidikan Yatim">Infak Masjid & Pendidikan Yatim</option>
                  <option value="Infak Operasional Dakwah & Sosial">Infak Operasional Dakwah & Sosial</option>
                  <option value="Infak Santunan Keluarga Dhuafa">Infak Santunan Keluarga Dhuafa</option>
                </select>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                triggerDonationPin({
                  category: 'infak',
                  donationType: 'infak',
                  title: infakPurpose,
                  institution: 'LAZ Amanah Nusantara (Simulasi Demo)',
                  amount: Number(infakAmount) || 0,
                  akad: 'Infak / Tabarru’',
                  note: infakPurpose,
                  isRoutine: false,
                })
              }
              className="w-full min-h-[46px] px-5 py-3 rounded-xl bg-[#0D4A36] hover:bg-[#093828] text-white text-sm font-semibold cursor-pointer"
            >
              Konfirmasi Infak ({formatRupiah(Number(infakAmount) || 0)})
            </button>
          </div>
          <DonationHistoryCard
            title="Riwayat Infak"
            items={donations.filter((d) => d.type === 'infak')}
          />
        </div>
      )}

      {/* BAGIAN 2C: SEDEKAH */}
      {submenu === 'sedekah' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#DCE6E0] p-6 space-y-5">
            <h2 className="font-display text-lg font-bold text-[#10231C]">Tunaikan Sedekah</h2>
            <div className="flex flex-wrap gap-2">
              {[10000, 25000, 50000, 100000].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setSedekahAmount(String(v))}
                  className={`px-4 py-2 rounded-xl border text-xs font-mono-num font-semibold cursor-pointer ${
                    sedekahAmount === String(v)
                      ? 'border-[#0D4A36] bg-[#EFF5F2] text-[#0D4A36]'
                      : 'border-[#CEDBD4] text-[#10231C]'
                  }`}
                >
                  {formatRupiah(v)}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#4F685D] mb-1.5">
                  Nominal Sedekah (Rp)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={sedekahAmount}
                  onChange={(e) => setSedekahAmount(e.target.value.replace(/\D/g, ''))}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] font-mono-num text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4F685D] mb-1.5">
                  Program Sedekah
                </label>
                <select
                  value={sedekahProgram}
                  onChange={(e) => setSedekahProgram(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] bg-white text-sm"
                >
                  <option value="Sedekah Subuh Berkah">Sedekah Subuh Berkah</option>
                  <option value="Sedekah Jumat Berbagi Pangan">Sedekah Jumat Berbagi Pangan</option>
                  <option value="Sedekah Alat Tulis & Al-Qur'an">Sedekah Alat Tulis & Al-Qur’an</option>
                </select>
              </div>
            </div>
            <label className="flex items-center gap-2.5 text-sm text-[#10231C] cursor-pointer">
              <input
                type="checkbox"
                checked={sedekahRoutine}
                onChange={(e) => setSedekahRoutine(e.target.checked)}
                className="w-4 h-4 accent-[#0D4A36]"
              />
              <span>Aktifkan pengingat sedekah rutin harian/mingguan</span>
            </label>
            <button
              type="button"
              onClick={() =>
                triggerDonationPin({
                  category: 'sedekah',
                  donationType: 'sedekah',
                  title: sedekahProgram,
                  institution: 'LAZ Amanah Nusantara (Simulasi Demo)',
                  amount: Number(sedekahAmount) || 0,
                  akad: 'Sedekah / Tabarru’',
                  note: sedekahRoutine ? `${sedekahProgram} (Sedekah Rutin)` : sedekahProgram,
                  isRoutine: sedekahRoutine,
                })
              }
              className="w-full min-h-[46px] px-5 py-3 rounded-xl bg-[#0D4A36] hover:bg-[#093828] text-white text-sm font-semibold cursor-pointer"
            >
              Salurkan Sedekah ({formatRupiah(Number(sedekahAmount) || 0)})
            </button>
          </div>
          <DonationHistoryCard
            title="Riwayat Sedekah"
            items={donations.filter((d) => d.type === 'sedekah')}
          />
        </div>
      )}

      {/* BAGIAN 2D: WAKAF */}
      {submenu === 'wakaf' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#DCE6E0] p-6 space-y-5">
            <h2 className="font-display text-lg font-bold text-[#10231C]">Program Wakaf Uang</h2>
            <p className="text-xs text-[#4F685D] leading-relaxed">
              Pokok wakaf uang dikelola secara amanah dan produktif agar manfaatnya mengalir berkelanjutan untuk fasilitas ibadah, pendidikan, dan pemberdayaan umat (Simulasi Demo).
            </p>
            <div className="flex flex-wrap gap-2">
              {[50000, 100000, 250000, 500000].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setWakafAmount(String(v))}
                  className={`px-4 py-2 rounded-xl border text-xs font-mono-num font-semibold cursor-pointer ${
                    wakafAmount === String(v)
                      ? 'border-[#0D4A36] bg-[#EFF5F2] text-[#0D4A36]'
                      : 'border-[#CEDBD4] text-[#10231C]'
                  }`}
                >
                  {formatRupiah(v)}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#4F685D] mb-1.5">
                  Nominal Wakaf Uang (Rp)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={wakafAmount}
                  onChange={(e) => setWakafAmount(e.target.value.replace(/\D/g, ''))}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] font-mono-num text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4F685D] mb-1.5">
                  Tujuan Program Wakaf
                </label>
                <select
                  value={wakafProgram}
                  onChange={(e) => setWakafProgram(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CEDBD4] bg-white text-sm"
                >
                  <option value="Wakaf Sumur Air Bersih & Tempat Wudu">
                    Wakaf Sumur Air Bersih & Tempat Wudu
                  </option>
                  <option value="Wakaf Produktif UMKM & Pertanian Desa">
                    Wakaf Produktif UMKM & Pertanian Desa
                  </option>
                  <option value="Wakaf Perpustakaan & Sarana Pendidikan">
                    Wakaf Perpustakaan & Sarana Pendidikan
                  </option>
                </select>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                triggerDonationPin({
                  category: 'wakaf',
                  donationType: 'wakaf',
                  title: wakafProgram,
                  institution: 'Nazhir Wakaf Amanah SAFINA (Simulasi Demo)',
                  amount: Number(wakafAmount) || 0,
                  akad: 'Wakaf Uang (Ikrar Wakaf Tunai)',
                  note: wakafProgram,
                  isRoutine: false,
                })
              }
              className="w-full min-h-[46px] px-5 py-3 rounded-xl bg-[#0D4A36] hover:bg-[#093828] text-white text-sm font-semibold cursor-pointer"
            >
              Ikrar & Tunaikan Wakaf ({formatRupiah(Number(wakafAmount) || 0)})
            </button>
          </div>
          <DonationHistoryCard
            title="Riwayat Wakaf"
            items={donations.filter((d) => d.type === 'wakaf')}
          />
        </div>
      )}

      {/* BAGIAN 2E: PROGRAM SOSIAL */}
      {submenu === 'program' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'semua', label: 'Semua Program' },
              { id: 'pendidikan', label: 'Bantuan Pendidikan' },
              { id: 'kemanusiaan', label: 'Bantuan Kemanusiaan' },
              { id: 'ibadah', label: 'Fasilitas Ibadah' },
              { id: 'ekonomi', label: 'Ekonomi Umat' },
              { id: 'masyarakat', label: 'Masyarakat Membutuhkan' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setProgramCategory(cat.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                  programCategory === cat.id
                    ? 'bg-[#0D4A36] border-[#0D4A36] text-white'
                    : 'bg-white border-[#CEDBD4] text-[#39554A]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredPrograms.map((prog: SocialProgram) => {
              const pct = Math.min(100, Math.round((prog.collectedAmount / prog.targetAmount) * 100));
              const customVal = customProgramAmounts[prog.id] ?? '50000';
              return (
                <article
                  key={prog.id}
                  className="bg-white rounded-2xl border border-[#DCE6E0] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {prog.imageUrl ? (
                      <img
                        src={prog.imageUrl}
                        alt={prog.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-44 object-cover"
                      />
                    ) : (
                      <div className="w-full h-36 bg-[#0D4A36] p-5 flex flex-col justify-end text-white">
                        <p className="text-xs text-[#F6DF9F] font-semibold">{prog.categoryLabel}</p>
                        <p className="font-display font-bold text-base mt-1">{prog.title}</p>
                      </div>
                    )}
                    <div className="p-5 space-y-3">
                      <p className="text-xs font-medium text-[#4A7C66]">
                        {prog.categoryLabel} · {prog.status}
                      </p>
                      <h3 className="font-display text-base font-bold text-[#10231C] leading-snug">
                        {prog.title}
                      </h3>
                      <p className="text-xs text-[#546E63] leading-relaxed">{prog.purpose}</p>
                      <p className="text-xs text-[#10231C]">
                        Lembaga: <strong>{prog.institution}</strong>
                      </p>
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-mono-num font-bold text-[#0D4A36]">
                            {formatRupiah(prog.collectedAmount)}
                          </span>
                          <span className="font-mono-num text-[#546E63]">
                            Target {formatRupiah(prog.targetAmount)} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full bg-[#EFF5F2] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#0D4A36] rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-2 space-y-2.5 border-t border-[#EDF3EF]">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        inputMode="numeric"
                        aria-label={`Nominal donasi untuk ${prog.title}`}
                        value={customVal}
                        onChange={(e) =>
                          setCustomProgramAmounts((prev) => ({
                            ...prev,
                            [prog.id]: e.target.value.replace(/\D/g, ''),
                          }))
                        }
                        className="w-32 min-h-[40px] px-3 py-1.5 rounded-xl border border-[#CEDBD4] font-mono-num text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          triggerDonationPin({
                            category: 'sedekah',
                            donationType: 'program_sosial',
                            title: prog.title,
                            institution: prog.institution,
                            amount: Number(customVal) || 0,
                            akad: prog.akad,
                            note: `Penyaluran program ${prog.categoryLabel}`,
                            isRoutine: false,
                          })
                        }
                        className="flex-1 min-h-[40px] px-3 py-2 rounded-xl bg-[#0D4A36] hover:bg-[#093828] text-white text-xs font-semibold cursor-pointer"
                      >
                        Salurkan
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      <PinVerificationModal
        open={Boolean(pendingDonation)}
        title={pendingDonation?.title || ''}
        recipientLabel={pendingDonation?.institution || ''}
        totalAmount={pendingDonation?.amount || 0}
        akad={pendingDonation?.akad || ''}
        otpRequired={state.profile.otpEnabled}
        onClose={() => setPendingDonation(null)}
        onConfirm={handleConfirmPin}
      />
    </div>
  );
}

function DonationHistoryCard({
  title,
  items,
}: {
  title: string;
  items: SafinaAppState['donations'];
}) {
  return (
    <div className="lg:col-span-5 bg-white rounded-2xl border border-[#DCE6E0] p-6 space-y-4">
      <h3 className="font-display text-base font-bold text-[#10231C]">{title}</h3>
      {items.length === 0 ? (
        <p className="text-xs text-[#546E63] py-6 text-center">
          Belum ada catatan penyaluran pada kategori ini dalam sesi demo.
        </p>
      ) : (
        <div className="divide-y divide-[#EDF3EF]">
          {items.map((item) => (
            <div key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#10231C]">{item.programName}</p>
                <p className="text-xs text-[#546E63] mt-0.5">
                  {item.institution} · {formatDateShortId(item.createdAt)}
                </p>
                <p className="text-[11px] text-[#4A7C66] mt-0.5 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{item.akad}</span>
                </p>
              </div>
              <span className="font-mono-num text-sm font-bold text-[#0D4A36] shrink-0">
                {formatRupiah(item.amount)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
