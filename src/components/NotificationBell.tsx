import { formatDateTime } from "../i18n/format";
import { useTranslation } from "react-i18next";
import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { callApi } from '../api/client';
import type { NotificationItem } from '../types';
import { Bell, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const NotificationBell: React.FC = () => {
  const { t } = useTranslation();
  const { token } = useAuth();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!token) return;

    const fetchNotifications = async () => {
      try {
        const res = await callApi('GET', '/notifications', { token });
        if (res.data) {
          setNotifications(res.data as NotificationItem[]);
        }
        if (res.meta && typeof res.meta.unread_count === 'number') {
          setUnreadCount(res.meta.unread_count);
        }
      } catch {
        // ignore
      }
    };

    void fetchNotifications();
    const interval = setInterval(() => void fetchNotifications(), 30000); // 30s poll
    return () => clearInterval(interval);
  }, [token]);

  // Handle outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id: string, url: string | null) => {
    if (!token) return;
    await callApi('POST', `/notifications/${id}/read`, { token });
    setUnreadCount(prev => Math.max(0, prev - 1));
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read_at: new Date().toISOString() } : n))
    );
    setIsOpen(false);
    if (url) navigate(url);
  };

  const handleMarkAllRead = async () => {
    if (!token) return;
    await callApi('POST', '/notifications/read-all', { token });
    setUnreadCount(0);
    setNotifications(prev => prev.map(n => ({ ...n, read_at: new Date().toISOString() })));
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(prev => !prev)}
        className="relative p-2 text-text-muted dark:text-text-secondary hover:bg-surface-muted dark:hover:bg-tone-800 rounded-lg transition"
        title={t("ui.notifications")}
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 end-1 flex h-4 w-4 items-center justify-center rounded-full bg-danger-500 text-[10px] font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute end-0 mt-2 w-80 bg-surface rounded-xl border border-border shadow-2xl z-50 overflow-hidden text-xs">
          <div className="p-3 border-b border-border-subtle flex justify-between items-center bg-surface-elevated/50">
            <span className="font-bold text-text">{t("ui.notifications")}</span>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-action-link dark:text-action-link hover:underline flex items-center gap-1 font-semibold"
              >
                <CheckCheck className="w-3.5 h-3.5" /> {t("ui.markAllRead")}
              </button>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-tone-100 dark:divide-tone-800">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-text-muted">{t("ui.noNotifications")}</div>
            ) : (
              notifications.map(n => {
                const isUnread = !n.read_at;
                const safeMessage = typeof n.message === 'string' ? n.message : String(n.message ?? '');
                return (
                  <div
                    key={n.id}
                    onClick={() => handleMarkAsRead(n.id, n.url)}
                    className={`p-3 cursor-pointer hover:bg-surface-hover/60 transition ${
                      isUnread ? 'bg-brand-50/40 dark:bg-brand-950/20 font-semibold' : ''
                    }`}
                  >
                    {n.title && (
                      <p className="font-bold text-text text-[11px] mb-0.5">
                        {n.title}
                      </p>
                    )}
                    <p className="text-text leading-snug">{safeMessage}</p>
                    <span className="text-[10px] text-text-muted mt-1 block">
                      {formatDateTime(new Date(n.created_at))}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
