import { useState } from 'react';
import { Search, Calendar } from 'lucide-react';

const mockTrainers = [
  { id: 1, name: '李教练', avatar: '李', specialties: ['力量训练', '体能提升'], rating: 4.8, available: ['09:00-12:00', '14:00-18:00'] },
  { id: 2, name: '王教练', avatar: '王', specialties: ['瑜伽', '普拉提'], rating: 4.9, available: ['10:00-12:00', '15:00-20:00'] },
  { id: 3, name: '赵教练', avatar: '赵', specialties: ['有氧减脂', '康复训练'], rating: 4.7, available: ['08:00-11:00', '14:00-17:00'] },
];

const timeSlots = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];

export default function PTBookPage() {
  const [selectedTrainer, setSelectedTrainer] = useState<number | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const filtered = mockTrainers.filter((t) => !search || t.name.includes(search));

  return (
    <div className="space-y-6">
      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="搜索教练"
          className="w-full pl-9 pr-4 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-3">
          <h3 className="text-sm font-semibold text-gray-700">选择教练</h3>
          {filtered.map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedTrainer(t.id)}
              className={`w-full flex items-center gap-3 p-4 rounded-xl border transition text-left ${
                selectedTrainer === t.id ? 'border-primary-500 bg-primary-50' : 'border-surface-200 bg-white hover:border-primary-300'
              }`}
            >
              <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold">{t.avatar}</div>
              <div className="flex-1">
                <p className="font-medium text-gray-800">{t.name}</p>
                <p className="text-xs text-gray-400">{t.specialties.join(' · ')}</p>
              </div>
              <span className="text-sm font-bold text-accent-500">★ {t.rating}</span>
            </button>
          ))}
        </div>

        <div className="lg:col-span-2">
          {selectedTrainer ? (
            <div className="bg-white rounded-xl border border-surface-200 p-5">
              <div className="flex items-center gap-2 mb-4">
                <Calendar size={18} className="text-primary-600" />
                <h3 className="text-sm font-semibold text-gray-700">选择时间</h3>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-6">
                {timeSlots.map((slot) => (
                  <button
                    key={slot}
                    onClick={() => setSelectedSlot(slot)}
                    className={`py-2 text-sm rounded-lg border transition ${
                      selectedSlot === slot
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'border-surface-200 text-gray-600 hover:border-primary-400'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
              {selectedSlot && (
                <div className="space-y-3">
                  <p className="text-sm text-gray-600">已选择: <strong>{mockTrainers.find((t) => t.id === selectedTrainer)?.name}</strong> · {selectedSlot}</p>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">课程类型</label>
                    <select className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500 outline-none">
                      <option>力量训练</option><option>有氧减脂</option><option>康复训练</option><option>拉伸放松</option>
                    </select>
                  </div>
                  <button className="w-full py-2.5 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700">
                    确认预约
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
