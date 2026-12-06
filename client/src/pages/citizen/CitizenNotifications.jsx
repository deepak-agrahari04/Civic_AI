import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import { isToday } from '../../utils/dateUtils';
import { Bell } from 'lucide-react';

export default function CitizenNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/notifications')
      .then((res) => setNotifications(res.data.data || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const todayItems = notifications.filter((n) => isToday(n.createdAt));
  const earlierItems = notifications.filter((n) => !isToday(n.createdAt));

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    } catch {}
  };

  const renderGroup = (title, items) => {
    if (items.length === 0) return null;
    return (
      <section className="space-y-2">
        <h2 className="text-xs font-bold text-slate-600">{title}</h2>
        <div className="space-y-2">
          {items.map((n) => (
            <Link
              key={n._id}
              to={n.link || '/citizen/complaints'}
              onClick={() => !n.isRead && handleMarkRead(n._id)}
              className="bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3 hover:border-civic-300 transition-colors"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="font-bold text-sm text-slate-900 truncate">{n.title}</div>
                <div className="text-xs text-slate-500 truncate">
                  {n.complaintCode ? `${n.complaintCode} · ` : ''}
                  {n.message}
                </div>
              </div>
              {!n.isRead && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex-shrink-0">
                  New
                </span>
              )}
            </Link>
          ))}
        </div>
      </section>
    );
  };

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI · CITIZEN"
        title="Notifications"
        subtitle={`${unreadCount} unread`}
        variant="civic"
      />

      <div className="px-4 sm:px-0 space-y-4 max-w-2xl">
        <button
          type="button"
          onClick={handleMarkAllRead}
          className="w-full py-2.5 bg-white hover:bg-slate-50 text-civic-800 border border-slate-300 font-bold text-xs rounded-xl transition-colors"
        >
          Mark all as read
        </button>

        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-xs text-slate-400">
            Loading notifications...
          </div>
        ) : notifications.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-2">
            <Bell className="w-7 h-7 text-slate-300 mx-auto" />
            <div className="text-sm font-bold text-slate-700">No notifications</div>
            <div className="text-xs text-slate-400">Updates about your reports appear here.</div>
          </div>
        ) : (
          <div className="space-y-4">
            {renderGroup('Today', todayItems)}
            {renderGroup('Earlier', earlierItems)}
          </div>
        )}
      </div>
    </div>
  );
}
