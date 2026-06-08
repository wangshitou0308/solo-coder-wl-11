import { useState } from 'react';
import { Calendar, Plus, X, Clock, User } from 'lucide-react';

const mockSchedule = [
  { id: 1, time: '09:00-10:00', member: '张三', course: '力量训练', status: 'confirmed' },
  { id: 2, time: '10:30-11:30', member: '王五', course: '有氧减脂', status: 'confirmed' },
  { id: 3, time: '14:00-15:00', member: '孙七', course: '康复训练', status: 'pending' },
  { id: 4, time: '16:00-17:00', member: '周八', course: '核心训练', status: 'confirmed' },
  { id: 5, time: '17:30-18:30', member: '吴九', course: '拉伸放松', status: 'cancelled' },
];

export default function PTSchedulePage() {
  const [showModal, setShowModal] = useState(false);
  const [date] = useState(new Date().toISOString().slice(0, 10));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex items-center gap-3">
          <Calendar size={20} className="text-primary-600" />
          <input type="date" defaultValue={date} className="px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700">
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
                <th className="px-4 py-3 text-left font-medium">课程</th>
                <th className="px-4 py-3 text-left font-medium">状态</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-100">
              {mockSchedule.map((s) => (
                <tr key={s.id} className="hover:bg-surface-50 transition">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Clock size={14} className="text-gray-400" />
                      <span className="font-mono text-gray-700">{s.time}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <User size={14} className="text-gray-400" />
                      <span>{s.member}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{s.course}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      s.status === 'confirmed' ? 'bg-green-50 text-green-600' :
                      s.status === 'pending' ? 'bg-yellow-50 text-yellow-600' :
                      'bg-red-50 text-red-500'
                    }`}>
                      {s.status === 'confirmed' ? '已确认' : s.status === 'pending' ? '待确认' : '已取消'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-surface-200">
              <h3 className="text-lg font-semibold text-gray-800">新增排课</h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">日期</label>
                <input type="date" defaultValue={date} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">时间</label>
                <div className="flex gap-2">
                  <input type="time" className="flex-1 px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                  <span className="py-2 text-gray-400">至</span>
                  <input type="time" className="flex-1 px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">会员</label>
                <input placeholder="搜索会员姓名/手机号" className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">课程类型</label>
                <select className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500 outline-none">
                  <option>力量训练</option><option>有氧减脂</option><option>康复训练</option><option>核心训练</option><option>拉伸放松</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-surface-200">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-gray-600 border border-surface-200 rounded-lg hover:bg-surface-50">取消</button>
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700">确认排课</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
