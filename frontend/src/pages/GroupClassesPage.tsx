import { useState } from 'react';
import { Plus, X, Users } from 'lucide-react';

const mockClasses = [
  { id: 1, name: '晨间瑜伽', trainer: '王教练', time: '07:00-08:00', capacity: 20, enrolled: 15, day: '周一/三/五' },
  { id: 2, name: '燃脂有氧', trainer: '赵教练', time: '10:00-11:00', capacity: 25, enrolled: 22, day: '周二/四' },
  { id: 3, name: '动感单车', trainer: '李教练', time: '18:00-19:00', capacity: 30, enrolled: 28, day: '周一/三/五' },
  { id: 4, name: '核心训练', trainer: '李教练', time: '19:30-20:30', capacity: 15, enrolled: 10, day: '周二/四' },
  { id: 5, name: '普拉提', trainer: '王教练', time: '14:00-15:00', capacity: 12, enrolled: 12, day: '周一/三' },
];

export default function GroupClassesPage() {
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700">
          <Plus size={16} /> 新增团课
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {mockClasses.map((c) => {
          const full = c.enrolled >= c.capacity;
          return (
            <div key={c.id} className="bg-white rounded-xl border border-surface-200 p-5 hover:shadow-md transition">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold text-gray-800">{c.name}</h3>
                <span className={`text-xs px-2 py-0.5 rounded-full ${full ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-600'}`}>
                  {full ? '已满' : '可预约'}
                </span>
              </div>
              <div className="space-y-2 text-sm text-gray-600">
                <p>教练: <span className="font-medium text-gray-700">{c.trainer}</span></p>
                <p>时间: {c.time}</p>
                <p>周期: {c.day}</p>
                <div className="flex items-center gap-2">
                  <Users size={14} className="text-gray-400" />
                  <div className="flex-1">
                    <div className="h-2 bg-surface-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition ${full ? 'bg-red-400' : 'bg-primary-500'}`}
                        style={{ width: `${(c.enrolled / c.capacity) * 100}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">{c.enrolled}/{c.capacity}</span>
                </div>
              </div>
              <button
                disabled={full}
                className="mt-3 w-full py-2 text-sm font-medium rounded-lg border border-primary-600 text-primary-600 hover:bg-primary-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                {full ? '已满员' : '预约'}
              </button>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-surface-200">
              <h3 className="text-lg font-semibold text-gray-800">新增团课</h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">课程名称</label>
                <input className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">教练</label>
                <select className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500 outline-none">
                  <option>李教练</option><option>王教练</option><option>赵教练</option>
                </select>
              </div>
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">开始时间</label>
                  <input type="time" className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">结束时间</label>
                  <input type="time" className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">容量</label>
                <input type="number" className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">周期</label>
                <input placeholder="如: 周一/三/五" className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-surface-200">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-gray-600 border border-surface-200 rounded-lg hover:bg-surface-50">取消</button>
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700">保存</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
