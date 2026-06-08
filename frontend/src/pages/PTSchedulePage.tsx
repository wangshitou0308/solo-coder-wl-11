import { useState, useEffect, useCallback } from 'react';
import { Calendar, Plus, X, Clock, User, Star } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';

interface Booking {
  id: number;
  memberId: number;
  trainerId: number;
  scheduleId: number;
  startTime: string;
  endTime: string;
  status: 'booked' | 'completed' | 'cancelled';
  trainingContent?: string;
  calories?: number;
  evaluation?: number;
  member: { user: { name: string } };
}

const statusConfig: Record<Booking['status'], { label: string; className: string }> = {
  booked: { label: '待上课', className: 'bg-yellow-50 text-yellow-600' },
  completed: { label: '已完成', className: 'bg-green-50 text-green-600' },
  cancelled: { label: '已取消', className: 'bg-red-50 text-red-500' },
};

export default function PTSchedulePage() {
  const user = useAuthStore((s) => s.user);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);

  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleDate, setScheduleDate] = useState(date);
  const [scheduleStartTime, setScheduleStartTime] = useState('');
  const [scheduleEndTime, setScheduleEndTime] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [completeBookingId, setCompleteBookingId] = useState<number | null>(null);
  const [trainingContent, setTrainingContent] = useState('');
  const [calories, setCalories] = useState('');
  const [evaluation, setEvaluation] = useState(5);
  const [completeSubmitting, setCompleteSubmitting] = useState(false);

  const fetchBookings = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const data = await api.get<Booking[]>(`/pt-bookings/trainer/${user.id}`, { date });
      setBookings(data);
    } catch {
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, [user?.id, date]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleCreateSchedule = async () => {
    if (!scheduleStartTime || !scheduleEndTime) return;
    setSubmitting(true);
    try {
      await api.post('/trainers/schedules', {
        date: scheduleDate,
        startTime: scheduleStartTime,
        endTime: scheduleEndTime,
      });
      setShowScheduleModal(false);
      setScheduleStartTime('');
      setScheduleEndTime('');
      fetchBookings();
    } catch {
    } finally {
      setSubmitting(false);
    }
  };

  const openCompleteModal = (bookingId: number) => {
    setCompleteBookingId(bookingId);
    setTrainingContent('');
    setCalories('');
    setEvaluation(5);
    setShowCompleteModal(true);
  };

  const handleComplete = async () => {
    if (!completeBookingId) return;
    setCompleteSubmitting(true);
    try {
      await api.put(`/pt-bookings/${completeBookingId}/complete`, {
        trainingContent,
        calories: Number(calories),
        evaluation,
      });
      setShowCompleteModal(false);
      setCompleteBookingId(null);
      fetchBookings();
    } catch {
    } finally {
      setCompleteSubmitting(false);
    }
  };

  const handleCancel = async (bookingId: number) => {
    try {
      await api.put(`/pt-bookings/${bookingId}/cancel`);
      fetchBookings();
    } catch {
    }
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex items-center gap-3">
          <Calendar size={20} className="text-primary-600" />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
          />
        </div>
        <button
          onClick={() => {
            setScheduleDate(date);
            setShowScheduleModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700"
        >
          <Plus size={16} /> 新增排课
        </button>
      </div>

      <div className="bg-white rounded-xl border border-surface-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 text-left font-medium">时间</th>
                <th className="px-4 py-3 text-left font-medium">会员</th>
                <th className="px-4 py-3 text-left font-medium">状态</th>
                <th className="px-4 py-3 text-left font-medium">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-gray-400">加载中...</td>
                </tr>
              ) : bookings.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-gray-400">暂无排课记录</td>
                </tr>
              ) : (
                bookings.map((b) => {
                  const status = statusConfig[b.status];
                  return (
                    <tr key={b.id} className="hover:bg-surface-50 transition">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Clock size={14} className="text-gray-400" />
                          <span className="font-mono text-gray-700">
                            {formatTime(b.startTime)}-{formatTime(b.endTime)}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <User size={14} className="text-gray-400" />
                          <span>{b.member?.user?.name ?? '-'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${status.className}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {b.status === 'booked' && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => openCompleteModal(b.id)}
                              className="text-xs px-2 py-1 bg-green-50 text-green-600 rounded hover:bg-green-100 font-medium"
                            >
                              完成课程
                            </button>
                            <button
                              onClick={() => handleCancel(b.id)}
                              className="text-xs px-2 py-1 bg-red-50 text-red-500 rounded hover:bg-red-100 font-medium"
                            >
                              取消预约
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showScheduleModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-surface-200">
              <h3 className="text-lg font-semibold text-gray-800">新增排课</h3>
              <button onClick={() => setShowScheduleModal(false)} className="p-1 text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">日期</label>
                <input
                  type="date"
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">时间</label>
                <div className="flex gap-2">
                  <input
                    type="time"
                    value={scheduleStartTime}
                    onChange={(e) => setScheduleStartTime(e.target.value)}
                    className="flex-1 px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                  />
                  <span className="py-2 text-gray-400">至</span>
                  <input
                    type="time"
                    value={scheduleEndTime}
                    onChange={(e) => setScheduleEndTime(e.target.value)}
                    className="flex-1 px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-surface-200">
              <button onClick={() => setShowScheduleModal(false)} className="px-4 py-2 text-sm text-gray-600 border border-surface-200 rounded-lg hover:bg-surface-50">取消</button>
              <button
                onClick={handleCreateSchedule}
                disabled={submitting || !scheduleStartTime || !scheduleEndTime}
                className="px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50"
              >
                {submitting ? '提交中...' : '确认排课'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showCompleteModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-surface-200">
              <h3 className="text-lg font-semibold text-gray-800">完成课程</h3>
              <button onClick={() => setShowCompleteModal(false)} className="p-1 text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">训练内容</label>
                <textarea
                  value={trainingContent}
                  onChange={(e) => setTrainingContent(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none resize-none"
                  placeholder="请输入本次训练内容"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">消耗卡路里 (kcal)</label>
                <input
                  type="number"
                  value={calories}
                  onChange={(e) => setCalories(e.target.value)}
                  className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                  placeholder="例如: 300"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">课程评价</label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setEvaluation(v)}
                      className="p-0.5"
                    >
                      <Star
                        size={24}
                        className={v <= evaluation ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-surface-200">
              <button onClick={() => setShowCompleteModal(false)} className="px-4 py-2 text-sm text-gray-600 border border-surface-200 rounded-lg hover:bg-surface-50">取消</button>
              <button
                onClick={handleComplete}
                disabled={completeSubmitting}
                className="px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50"
              >
                {completeSubmitting ? '提交中...' : '确认完成'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
