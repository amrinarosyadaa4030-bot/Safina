import { X, CheckCheck, Bell } from 'lucide-react';
import type { NotificationCategory, NotificationItem } from '../types/safina';
import { formatDateTimeId } from '../utils/formatters';

interface NotificationDrawerProps {
  open: boolean;
  notifications: NotificationItem[];
  onClose: () => void;
  onMarkRead: (id: string) => Promise<void>;
  onMarkAllRead: () => Promise<void>;
}

function getNotifCategoryLabel(cat: NotificationCategory): string {
  const map: Record<NotificationCategory, string> = {
    transaksi_berhasil: 'Transaksi Berhasil',
    transaksi_gagal: 'Transaksi Gagal',
    target_keuangan: 'Target Keuangan',
    zakat: 'Pengingat Zakat',
    sedekah_rutin: 'Sedekah Rutin',
    waktu_salat: 'Waktu Salat',
    anti_israf: 'Peringatan Anti-Israf',
    aktivitas_akun: 'Aktivitas Akun',
  };
  return map[cat] || 'Informasi';
}

export function NotificationDrawer({
  open,
  notifications,
  onClose,
  onMarkRead,
  onMarkAllRead,
}: NotificationDrawerProps) {
  if (!open) return null;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D211A]/45 backdrop-blur-xs flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Pusat Notifikasi SAFINA"
    >
      <div className="w-full max-w-md bg-white h-full border-l border-[#DCE6E0] flex flex-col shadow-2xl">
        <div className="px-6 py-5 border-b border-[#E6EFEA] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Bell className="w-5 h-5 text-[#0D4A36]" />
            <div>
              <h2 className="font-display text-base font-bold text-[#10231C]">
                Pusat Notifikasi
              </h2>
              <p className="text-xs text-[#546E63]">
                {unreadCount} notifikasi belum dibaca
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="px-3 py-1.5 rounded-xl bg-[#EFF5F2] hover:bg-[#DCEAE3] text-xs font-semibold text-[#0D4A36] flex items-center gap-1 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Tandai Dibaca</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel notifikasi"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#546E63] hover:bg-[#EFF5F2] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#EDF3EF]">
          {notifications.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#546E63]">
              Belum ada notifikasi.
            </p>
          ) : (
            notifications.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => {
                  if (!n.isRead) onMarkRead(n.id);
                }}
                className={`w-full text-left p-5 transition-colors cursor-pointer ${
                  n.isRead ? 'bg-white hover:bg-[#F9FCFA]' : 'bg-[#F2F8F4] hover:bg-[#EAF3EE]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#4A7C66]">
                    {getNotifCategoryLabel(n.category)}
                  </span>
                  {!n.isRead && (
                    <span className="text-[11px] font-bold text-[#0D4A36]">Belum dibaca</span>
                  )}
                </div>
                <p className="mt-1 text-sm font-bold text-[#10231C]">{n.title}</p>
                <p className="mt-1 text-xs text-[#4F685D] leading-relaxed">{n.message}</p>
                <p className="mt-2 text-[11px] text-[#6B8579]">
                  {formatDateTimeId(n.createdAt)}
                </p>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
