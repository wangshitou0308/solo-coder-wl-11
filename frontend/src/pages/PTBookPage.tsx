import { useState, useEffect, useCallback } from 'react';
import { Search, Calendar, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { api } from '@/lib/api';

interface Trainer {
  id: number;
  name: string;
  specialties: string[];
  rating: number;
}

interface AvailableSlot {
  id: number;
  trainerId: number;
  date: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function PTBookPage() {
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [loadingTrainers, setLoadingTrainers] = useState(true);
  const [selectedTrainer, setSelectedTrainer] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [date, setDate] = useState(formatDate(new Date()));
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null);
  const [memberId, setMemberId] = useState('');
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setLoadingTrainers(true);
    api.get<Trainer[]>('/trainers')
      .then((data) => setTrainers(data))
      .catch(() => setTrainers([]))
      .finally(() => setLoadingTrainers(false));
  }, []);

  const loadSlots = useCallback((trainerId: number, selectedDate: string) => {
    setLoadingSlots(true);
    setSelectedSlot(null);
    setSlots([]);
    api.get<AvailableSlot[]>(`/trainers/${trainerId}/available-slots/${selectedDate}`)
      .then((data) => setSlots(data))
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, []);

  useEffect(() => {
    if (selectedTrainer && date) {
      loadSlots(selectedTrainer, date);
    } else {
      setSlots([]);
      setSelectedSlot(null);
    }
  }, [selectedTrainer, date, loadSlots]);

  const filtered = trainers.filter((t) => !search || t.name.includes(search));

  const handleConfirm = async () => {
    if (!selectedSlot || !memberId.trim()) return;
    setError('');
    setSuccess('');
    setBooking(true);

    try {
      await api.post('/pt-bookings', {
        memberId: Number(memberId),
        trainerId: selectedSlot.trainerId,
        scheduleId: selectedSlot.id,
        startTime: `${selectedSlot.date} ${selectedSlot.startTime}`,
        endTime: `${selectedSlot.date} ${selectedSlot.endTime}`,
      });
      setSuccess('预约成功！');
      setSelectedSlot(null);
      loadSlots(selectedTrainer!, date);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '预约失败';
      setError(msg);
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="relative max-w-sm flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索教练"
            className="w-full pl-9 pr-4 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <Calendar size={16} className="text-gray-400" />
          <input
            type="date"
            value={date}
            min={formatDate(new Date())}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-red-500 bg-red-50 px-4 py-3 rounded-lg">
          <AlertCircle size={18} />
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 text-green-600 bg-green-50 px-4 py-3 rounded-lg">
          <CheckCircle size={18} />
          <span className="text-sm font-medium">{success}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-3">
          <h3 className="text-sm font-semibold text-gray-700">选择教练</h3>
          {loadingTrainers ? (
            <div className="flex items-center justify-center py-8 text-gray-400">
              <Loader2 size={20} className="animate-spin mr-2" /> 加载中...
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-center text-sm text-gray-400 py-8">暂无教练数据</p>
          ) : (
            filtered.map((t) => (
              <button
                key={t.id}
                onClick={() => setSelectedTrainer(t.id)}
                className={`w-full flex items-center gap-3 p-4 rounded-xl border transition text-left ${
                  selectedTrainer === t.id ? 'border-primary-500 bg-primary-50' : 'border-surface-200 bg-white hover:border-primary-300'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold">
                  {t.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-800">{t.name}</p>
                  <p className="text-xs text-gray-400">{t.specialties?.join(' · ') || '暂无专长'}</p>
                </div>
                {t.rating != null && (
                  <span className="text-sm font-bold text-accent-500">★ {t.rating}</span>
                )}
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-2">
          {selectedTrainer ? (
            <div className="bg-white rounded-xl border border-surface-200 p-5">
              <div className="flex items-center gap-2 mb-4">
                <Calendar size={18} className="text-primary-600" />
                <h3 className="text-sm font-semibold text-gray-700">选择时间</h3>
              </div>

              {loadingSlots ? (
                <div className="flex items-center justify-center py-12 text-gray-400">
                  <Loader2 size={20} className="animate-spin mr-2" /> 加载时段...
                </div>
              ) : slots.length === 0 ? (
                <p className="text-center text-sm text-gray-400 py-12">该日期暂无可预约时段</p>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-6">
                  {slots.map((slot) => (
                    <button
                      key={slot.id}
                      disabled={!slot.isAvailable}
                      onClick={() => setSelectedSlot(slot)}
                      className={`py-2 text-sm rounded-lg border transition ${
                        !slot.isAvailable
                          ? 'border-gray-100 text-gray-300 bg-gray-50 cursor-not-allowed'
                          : selectedSlot?.id === slot.id
                            ? 'bg-primary-600 text-white border-primary-600'
                            : 'border-surface-200 text-gray-600 hover:border-primary-400'
                      }`}
                    >
                      {slot.startTime}-{slot.endTime}
                    </button>
                  ))}
                </div>
              )}

              {selectedSlot && (
                <div className="space-y-3">
                  <p className="text-sm text-gray-600">
                    已选择: <strong>{trainers.find((t) => t.id === selectedTrainer)?.name}</strong> · {selectedSlot.startTime}-{selectedSlot.endTime}
                  </p>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">会员ID</label>
                    <input
                      type="number"
                      value={memberId}
                      onChange={(e) => setMemberId(e.target.value)}
                      placeholder="请输入会员ID"
                      className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                    />
                  </div>
                  <button
                    onClick={handleConfirm}
                    disabled={booking || !memberId.trim()}
                    className="w-full py-2.5 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition disabled:opacity-60"
                  >
                    {booking ? '预约中...' : '确认预约'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-surface-200 p-12 text-center text-gray-400">
              <Calendar size={48} className="mx-auto mb-3 opacity-30" />
              <p>请先选择教练</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
