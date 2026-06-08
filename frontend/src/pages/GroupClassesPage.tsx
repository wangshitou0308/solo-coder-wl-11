import { useState, useEffect, useCallback } from 'react';
import { Plus, X, Users } from 'lucide-react';
import { api } from '@/lib/api';

interface Trainer {
  id: number;
  user: { name: string };
}

interface Room {
  id: number;
  name: string;
}

interface GroupClass {
  id: number;
  name: string;
  trainerId: number;
  roomId: number;
  startTime: string;
  endTime: string;
  capacity: number;
  bookedCount: number;
  status: string;
  trainer: { user: { name: string } };
  room: { name: string };
}

interface WaitlistInfo {
  count: number;
}

function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function GroupClassesPage() {
  const [classes, setClasses] = useState<GroupClass[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [waitlistCounts, setWaitlistCounts] = useState<Record<number, number>>({});
  const [selectedDate, setSelectedDate] = useState(formatDate(new Date()));
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [memberIdInput, setMemberIdInput] = useState('');
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [form, setForm] = useState({
    name: '',
    trainerId: '',
    roomId: '',
    startTime: '',
    endTime: '',
    capacity: '',
  });

  const fetchClasses = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.get<GroupClass[]>('/group-classes', { date: selectedDate });
      setClasses(data);
      const fullClasses = data.filter((c) => c.bookedCount >= c.capacity);
      const counts: Record<number, number> = {};
      await Promise.all(
        fullClasses.map(async (c) => {
          try {
            const info = await api.get<WaitlistInfo>(`/group-classes/${c.id}/waitlist`);
            counts[c.id] = info.count;
          } catch {
            counts[c.id] = 0;
          }
        })
      );
      setWaitlistCounts(counts);
    } catch (err: unknown) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : '加载课程失败' });
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  const fetchTrainers = useCallback(async () => {
    try {
      const data = await api.get<Trainer[]>('/trainers');
      setTrainers(data);
    } catch {
      // silently fail
    }
  }, []);

  const fetchRooms = useCallback(async () => {
    try {
      const data = await api.get<Room[]>('/rooms');
      setRooms(data);
    } catch {
      // silently fail
    }
  }, []);

  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  useEffect(() => {
    fetchTrainers();
    fetchRooms();
  }, [fetchTrainers, fetchRooms]);

  const handleBook = async (classId: number) => {
    const mid = memberIdInput.trim();
    if (!mid) {
      setMessage({ type: 'error', text: '请输入会员ID' });
      return;
    }
    setActionLoading(classId);
    setMessage(null);
    try {
      const res = await api.post<{ status?: string }>('/group-classes/book', {
        groupClassId: classId,
        memberId: Number(mid),
      });
      if (res.status === 'waitlist') {
        setMessage({ type: 'success', text: '已加入候补' });
      } else {
        setMessage({ type: 'success', text: '预约成功' });
      }
      fetchClasses();
    } catch (err: unknown) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : '预约失败' });
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancel = async (classId: number) => {
    const mid = memberIdInput.trim();
    if (!mid) {
      setMessage({ type: 'error', text: '请输入会员ID' });
      return;
    }
    setActionLoading(classId);
    setMessage(null);
    try {
      await api.post('/group-classes/cancel', {
        groupClassId: classId,
        memberId: Number(mid),
      });
      setMessage({ type: 'success', text: '取消预约成功' });
      fetchClasses();
    } catch (err: unknown) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : '取消失败' });
    } finally {
      setActionLoading(null);
    }
  };

  const handleCreate = async () => {
    if (!form.name || !form.trainerId || !form.roomId || !form.startTime || !form.endTime || !form.capacity) {
      setMessage({ type: 'error', text: '请填写所有字段' });
      return;
    }
    try {
      const dateStr = selectedDate;
      await api.post('/group-classes', {
        name: form.name,
        trainerId: Number(form.trainerId),
        roomId: Number(form.roomId),
        startTime: `${dateStr}T${form.startTime}:00`,
        endTime: `${dateStr}T${form.endTime}:00`,
        capacity: Number(form.capacity),
      });
      setMessage({ type: 'success', text: '创建课程成功' });
      setShowModal(false);
      setForm({ name: '', trainerId: '', roomId: '', startTime: '', endTime: '', capacity: '' });
      fetchClasses();
    } catch (err: unknown) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : '创建失败' });
    }
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {message && (
        <div
          className={`px-4 py-3 rounded-lg text-sm font-medium ${
            message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'
          }`}
        >
          <div className="flex items-center justify-between">
            <span>{message.text}</span>
            <button onClick={() => setMessage(null)} className="ml-2 hover:opacity-70">
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-gray-700">日期</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
          />
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">会员ID</label>
            <input
              value={memberIdInput}
              onChange={(e) => setMemberIdInput(e.target.value)}
              placeholder="输入会员ID"
              className="w-32 px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
            />
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700"
          >
            <Plus size={16} /> 新增团课
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">加载中...</div>
      ) : classes.length === 0 ? (
        <div className="text-center py-12 text-gray-400">暂无团课</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map((c) => {
            const full = c.bookedCount >= c.capacity;
            const waitlistCount = waitlistCounts[c.id] ?? 0;
            return (
              <div key={c.id} className="bg-white rounded-xl border border-surface-200 p-5 hover:shadow-md transition">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-base font-bold text-gray-800">{c.name}</h3>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      full ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-600'
                    }`}
                  >
                    {full ? '已满' : '可预约'}
                  </span>
                </div>
                <div className="space-y-2 text-sm text-gray-600">
                  <p>
                    教练: <span className="font-medium text-gray-700">{c.trainer.user.name}</span>
                  </p>
                  <p>
                    教室: <span className="font-medium text-gray-700">{c.room.name}</span>
                  </p>
                  <p>
                    时间: {formatTime(c.startTime)} - {formatTime(c.endTime)}
                  </p>
                  <div className="flex items-center gap-2">
                    <Users size={14} className="text-gray-400" />
                    <div className="flex-1">
                      <div className="h-2 bg-surface-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition ${full ? 'bg-red-400' : 'bg-primary-500'}`}
                          style={{ width: `${Math.min((c.bookedCount / c.capacity) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-xs text-gray-500">
                      {c.bookedCount}/{c.capacity}
                    </span>
                  </div>
                  {full && waitlistCount > 0 && (
                    <p className="text-xs text-amber-600">候补人数: {waitlistCount}</p>
                  )}
                </div>
                <div className="mt-3 flex gap-2">
                  {full ? (
                    <button
                      onClick={() => handleBook(c.id)}
                      disabled={actionLoading === c.id}
                      className="w-full py-2 text-sm font-medium rounded-lg border border-amber-500 text-amber-600 hover:bg-amber-50 disabled:opacity-40 transition"
                    >
                      {actionLoading === c.id ? '处理中...' : '已满 - 加入候补'}
                    </button>
                  ) : (
                    <button
                      onClick={() => handleBook(c.id)}
                      disabled={actionLoading === c.id}
                      className="flex-1 py-2 text-sm font-medium rounded-lg border border-primary-600 text-primary-600 hover:bg-primary-50 disabled:opacity-40 transition"
                    >
                      {actionLoading === c.id ? '处理中...' : '预约'}
                    </button>
                  )}
                  <button
                    onClick={() => handleCancel(c.id)}
                    disabled={actionLoading === c.id}
                    className="py-2 px-3 text-sm font-medium rounded-lg border border-surface-300 text-gray-500 hover:bg-surface-50 disabled:opacity-40 transition"
                  >
                    取消
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-surface-200">
              <h3 className="text-lg font-semibold text-gray-800">新增团课</h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">课程名称</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">教练</label>
                <select
                  value={form.trainerId}
                  onChange={(e) => setForm({ ...form, trainerId: e.target.value })}
                  className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500 outline-none"
                >
                  <option value="">选择教练</option>
                  {trainers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.user.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">教室</label>
                <select
                  value={form.roomId}
                  onChange={(e) => setForm({ ...form, roomId: e.target.value })}
                  className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500 outline-none"
                >
                  <option value="">选择教室</option>
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">开始时间</label>
                  <input
                    type="time"
                    value={form.startTime}
                    onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                    className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">结束时间</label>
                  <input
                    type="time"
                    value={form.endTime}
                    onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                    className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">容量</label>
                <input
                  type="number"
                  value={form.capacity}
                  onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                  className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-surface-200">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-sm text-gray-600 border border-surface-200 rounded-lg hover:bg-surface-50"
              >
                取消
              </button>
              <button
                onClick={handleCreate}
                className="px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
