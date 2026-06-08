import { useState } from 'react';
import { Save } from 'lucide-react';

export default function SettingsPage() {
  const [form, setForm] = useState({
    gymName: 'FitManager 健身房',
    phone: '400-888-9999',
    address: '北京市朝阳区建国路88号',
    openTime: '06:00',
    closeTime: '22:00',
    maxCheckInPerDay: '1',
    ptCancelHours: '24',
    memberExpireDays: '7',
  });

  return (
    <div className="max-w-2xl space-y-6">
      <div className="bg-white rounded-xl p-6 border border-surface-200">
        <h3 className="text-base font-semibold text-gray-800 mb-4">基本信息</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">健身房名称</label>
            <input value={form.gymName} onChange={(e) => setForm({ ...form, gymName: e.target.value })} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">联系电话</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">地址</label>
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">营业开始时间</label>
              <input type="time" value={form.openTime} onChange={(e) => setForm({ ...form, openTime: e.target.value })} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">营业结束时间</label>
              <input type="time" value={form.closeTime} onChange={(e) => setForm({ ...form, closeTime: e.target.value })} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 border border-surface-200">
        <h3 className="text-base font-semibold text-gray-800 mb-4">业务规则</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">每日最大签到次数</label>
            <input type="number" value={form.maxCheckInPerDay} onChange={(e) => setForm({ ...form, maxCheckInPerDay: e.target.value })} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">私教课取消提前时间(小时)</label>
            <input type="number" value={form.ptCancelHours} onChange={(e) => setForm({ ...form, ptCancelHours: e.target.value })} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">会员到期提前提醒天数</label>
            <input type="number" value={form.memberExpireDays} onChange={(e) => setForm({ ...form, memberExpireDays: e.target.value })} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
          </div>
        </div>
      </div>

      <button className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700">
        <Save size={16} /> 保存设置
      </button>
    </div>
  );
}
