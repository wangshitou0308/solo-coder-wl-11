import { useState } from 'react';
import { Bell, CheckCircle, AlertTriangle, Info } from 'lucide-react';

interface Notification {
  id: number;
  type: 'expire' | 'payment' | 'schedule' | 'system';
  title: string;
  message: string;
  time: string;
  read: boolean;
}

const mockNotifications: Notification[] = [
  { id: 1, type: 'expire', title: '会员卡即将到期', message: '赵六的年卡将于3天后到期，请及时提醒续费。', time: '10分钟前', read: false },
  { id: 2, type: 'schedule', title: '私教课变更', message: '李教练14:00的私教课已调整至15:00，已通知会员孙七。', time: '30分钟前', read: false },
  { id: 3, type: 'payment', title: '收款提醒', message: '会员周八购买了30次次卡，金额¥599已确认到账。', time: '1小时前', read: false },
  { id: 4, type: 'system', title: '系统维护通知', message: '系统将于今晚23:00-01:00进行维护升级，届时服务暂停。', time: '3小时前', read: true },
  { id: 5, type: 'expire', title: '团课即将满员', message: '今日18:00动感单车课程已报名28/30人，接近满员。', time: '4小时前', read: true },
];

const typeConfig = {
  expire: { icon: <AlertTriangle size={18} />, bg: 'bg-yellow-50', color: 'text-yellow-600', border: 'border-yellow-200' },
  payment: { icon: <CheckCircle size={18} />, bg: 'bg-green-50', color: 'text-green-600', border: 'border-green-200' },
  schedule: { icon: <Bell size={18} />, bg: 'bg-primary-50', color: 'text-primary-600', border: 'border-primary-200' },
  system: { icon: <Info size={18} />, bg: 'bg-gray-50', color: 'text-gray-600', border: 'border-gray-200' },
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(mockNotifications);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const filtered = filter === 'unread' ? notifications.filter((n) => !n.read) : notifications;

  const markRead = (id: number) => {
    setNotifications(notifications.map((n) => n.id === id ? { ...n, read: true } : n));
  };

  const markAllRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 text-sm rounded-lg transition ${filter === 'all' ? 'bg-primary-600 text-white' : 'bg-surface-100 text-gray-600 hover:bg-surface-200'}`}
          >
            全部
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`px-3 py-1.5 text-sm rounded-lg transition ${filter === 'unread' ? 'bg-primary-600 text-white' : 'bg-surface-100 text-gray-600 hover:bg-surface-200'}`}
          >
            未读 ({unreadCount})
          </button>
        </div>
        <button onClick={markAllRead} className="text-sm text-primary-600 hover:underline">全部标为已读</button>
      </div>

      <div className="space-y-3">
        {filtered.map((n) => {
          const config = typeConfig[n.type];
          return (
            <div
              key={n.id}
              onClick={() => markRead(n.id)}
              className={`bg-white rounded-xl border border-surface-200 p-4 hover:shadow-sm transition cursor-pointer ${!n.read ? 'border-l-4 border-l-primary-500' : ''}`}
            >
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg ${config.bg} ${config.color}`}>
                  {config.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className={`text-sm font-medium ${!n.read ? 'text-gray-800' : 'text-gray-600'}`}>{n.title}</p>
                    <span className="text-xs text-gray-400 shrink-0">{n.time}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">{n.message}</p>
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <Bell size={48} className="mx-auto mb-3 opacity-30" />
            <p>暂无通知</p>
          </div>
        )}
      </div>
    </div>
  );
}
