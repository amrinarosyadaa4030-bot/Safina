import type { PrayerName } from '../types/safina';

export interface PrayerScheduleItem {
  key: PrayerName;
  label: string;
  time: Date;
  timeFormatted: string;
  passed: boolean;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

function normalizeAngle(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export function inferIndonesianTimezone(longitude: number, latitude: number): 7 | 8 | 9 {
  // Maluku & Papua (WIT: UTC+9)
  if (longitude >= 125.6) return 9;
  // Sulawesi, Kalimantan Timur/Selatan/Utara, Bali, NTB, NTT (WITA: UTC+8)
  if (longitude >= 114.5) {
    // Exceptions: East Java (e.g. Banyuwangi 114.37°E) stays below 114.5°E -> WIB
    return 8;
  }
  // Central & West Kalimantan, Java, Sumatra (WIB: UTC+7)
  if (latitude < 6.5 && longitude >= 94) return 7;
  return Math.max(7, Math.min(9, Math.round(longitude / 15))) as 7 | 8 | 9;
}

export function getTimezoneLabel(tz: number): string {
  if (tz === 7) return 'WIB';
  if (tz === 8) return 'WITA';
  if (tz === 9) return 'WIT';
  return `UTC+${tz}`;
}

export function computeDailyPrayerTimes(
  targetCalendarDate: Date,
  latitude: number,
  longitude: number,
  timezoneOffsetHours: number
): Record<PrayerName, Date> {
  // targetCalendarDate is interpreted in UTC components representing the local calendar date in timezoneOffsetHours
  const year = targetCalendarDate.getUTCFullYear();
  const month = targetCalendarDate.getUTCMonth() + 1;
  const day = targetCalendarDate.getUTCDate();

  // Julian Date at 0h UTC
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  const jd = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;

  const d = jd - 2451545.0;
  const g = normalizeAngle(357.529 + 0.98560028 * d);
  const q = normalizeAngle(280.459 + 0.98564736 * d);
  const L = normalizeAngle(q + 1.915 * Math.sin(toRad(g)) + 0.02 * Math.sin(toRad(2 * g)));
  const e = 23.439 - 0.00000036 * d;

  const ra = toDeg(Math.atan2(Math.cos(toRad(e)) * Math.sin(toRad(L)), Math.cos(toRad(L)))) / 15;
  const decl = toDeg(Math.asin(Math.sin(toRad(e)) * Math.sin(toRad(L))));
  const eqTime = q / 15 - (((ra % 24) + 24) % 24);

  // Solar transit in local hours of timezoneOffsetHours
  const transitLocal = 12 + timezoneOffsetHours - longitude / 15 - eqTime;

  const hourAngleForSunElevation = (elevDeg: number): number => {
    const num = Math.sin(toRad(elevDeg)) - Math.sin(toRad(latitude)) * Math.sin(toRad(decl));
    const den = Math.cos(toRad(latitude)) * Math.cos(toRad(decl));
    const ratio = Math.max(-1, Math.min(1, num / den));
    return toDeg(Math.acos(ratio)) / 15;
  };

  // Kemenag RI / MABIMS angles: Subuh -20°, Maghrib -0.833°, Isya -18°
  const fajrOffset = hourAngleForSunElevation(-20);
  const maghribOffset = hourAngleForSunElevation(-0.833);
  const ishaOffset = hourAngleForSunElevation(-18);

  // Asar (Shafi'i: shadow factor = 1)
  const asrTargetAngle = toDeg(Math.atan(1 / (1 + Math.tan(toRad(Math.abs(latitude - decl))))));
  const asrOffset = hourAngleForSunElevation(asrTargetAngle);

  // Convert local decimal hours in timezoneOffsetHours into exact UTC Date epoch
  const midnightUtcMs = Date.UTC(year, month - 1, day, 0, 0, 0, 0) - timezoneOffsetHours * 3600000;
  const makeDate = (localDecimalHours: number) => {
    const minutes = Math.round(localDecimalHours * 60);
    return new Date(midnightUtcMs + minutes * 60000);
  };

  // +2 minutes ihtiyat (Kemenag RI standard safety margin)
  return {
    subuh: makeDate(transitLocal - fajrOffset + 2 / 60),
    zuhur: makeDate(transitLocal + 2 / 60),
    asar: makeDate(transitLocal + asrOffset + 2 / 60),
    magrib: makeDate(transitLocal + maghribOffset + 2 / 60),
    isya: makeDate(transitLocal + ishaOffset + 2 / 60),
  };
}

export function getPrayerScheduleList(
  now: Date,
  latitude: number,
  longitude: number,
  explicitTimezoneOffset?: number
): {
  items: PrayerScheduleItem[];
  timezoneOffset: number;
  timezoneLabel: string;
  nextPrayer: { label: string; key: PrayerName; time: Date; remainingSeconds: number };
} {
  const tz = explicitTimezoneOffset ?? inferIndonesianTimezone(longitude, latitude);
  const tzLabel = getTimezoneLabel(tz);

  // Current calendar date in the target Indonesian timezone
  const localNowShifted = new Date(now.getTime() + tz * 3600000);
  const todayTimes = computeDailyPrayerTimes(localNowShifted, latitude, longitude, tz);

  const formatHHMM = (utcDate: Date) => {
    const shifted = new Date(utcDate.getTime() + tz * 3600000);
    return `${String(shifted.getUTCHours()).padStart(2, '0')}:${String(shifted.getUTCMinutes()).padStart(2, '0')}`;
  };

  const order: { key: PrayerName; label: string }[] = [
    { key: 'subuh', label: 'Subuh' },
    { key: 'zuhur', label: 'Zuhur' },
    { key: 'asar', label: 'Asar' },
    { key: 'magrib', label: 'Magrib' },
    { key: 'isya', label: 'Isya' },
  ];

  const items: PrayerScheduleItem[] = order.map(({ key, label }) => {
    const time = todayTimes[key];
    return {
      key,
      label,
      time,
      timeFormatted: formatHHMM(time),
      passed: time.getTime() <= now.getTime(),
    };
  });

  const upcomingToday = items.find((item) => !item.passed);
  if (upcomingToday) {
    return {
      items,
      timezoneOffset: tz,
      timezoneLabel: tzLabel,
      nextPrayer: {
        label: upcomingToday.label,
        key: upcomingToday.key,
        time: upcomingToday.time,
        remainingSeconds: Math.max(0, Math.floor((upcomingToday.time.getTime() - now.getTime()) / 1000)),
      },
    };
  }

  // Next is tomorrow's Subuh in the target timezone
  const tomorrowShifted = new Date(localNowShifted.getTime() + 86400000);
  const tomorrowTimes = computeDailyPrayerTimes(tomorrowShifted, latitude, longitude, tz);
  return {
    items,
    timezoneOffset: tz,
    timezoneLabel: tzLabel,
    nextPrayer: {
      label: 'Subuh (Besok)',
      key: 'subuh',
      time: tomorrowTimes.subuh,
      remainingSeconds: Math.max(0, Math.floor((tomorrowTimes.subuh.getTime() - now.getTime()) / 1000)),
    },
  };
}

export function formatCountdown(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getHijriDateIndonesian(date: Date): string {
  try {
    const formatted = new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
    if (formatted && !formatted.includes('Invalid')) {
      return formatted.includes('H') ? formatted : `${formatted} H`;
    }
  } catch {
    // fallback below
  }

  const jd = Math.floor(date.getTime() / 86400000) + 2440588;
  const l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  const l2 = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l2) / 5316) * Math.floor((50 * l2) / 17719) +
    Math.floor(l2 / 5670) * Math.floor((43 * l2) / 15238);
  const l3 =
    l2 -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const month = Math.floor((24 * l3) / 709);
  const day = l3 - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  const hijriMonths = [
    'Muharam',
    'Safar',
    'Rabiulawal',
    'Rabiulakhir',
    'Jumadilawal',
    'Jumadilakhir',
    'Rajab',
    'Syakban',
    'Ramadan',
    'Syawal',
    'Zulkaidah',
    'Zulhijah',
  ];
  return `${day} ${hijriMonths[(month - 1 + 12) % 12]} ${year} H`;
}

export function computeQiblaBearing(latitude: number, longitude: number): number {
  const kaabaLat = toRad(21.422487);
  const kaabaLon = toRad(39.826206);
  const userLat = toRad(latitude);
  const userLon = toRad(longitude);

  const dLon = kaabaLon - userLon;
  const y = Math.sin(dLon);
  const x = Math.cos(userLat) * Math.tan(kaabaLat) - Math.sin(userLat) * Math.cos(dLon);
  return normalizeAngle(toDeg(Math.atan2(y, x)));
}

export function getCardinalDirectionId(bearing: number): string {
  const dirs = [
    'Utara',
    'Timur Laut',
    'Timur',
    'Tenggara',
    'Selatan',
    'Barat Daya',
    'Barat',
    'Barat Laut',
  ];
  const idx = Math.round(bearing / 45) % 8;
  return dirs[idx];
}
