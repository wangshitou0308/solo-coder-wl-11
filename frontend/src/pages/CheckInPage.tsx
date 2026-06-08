import { useState } from 'react';
import { Phone, CheckCircle, X } from 'lucide-react';

interface CheckInRecord {
  id: number;
  name: string;
  phone: string;
  time: string;
  type: string;
}

export default function CheckInPage() {
  const [phone, setPhone] = useState('');
  const [success, setSuccess] = useState(false);
  const [showLog, setShowLog] = useState(false);
  const [logForm, setLogForm] = useState({ type: '自主训练', note: '' });

  const [records] = useState<CheckInRecord[]>([
    { id: 1, name: '张三', phone: '138****1111', time: '09:15', type: '自主训练' },
    { id: 2, name: '李四', phone: '138****2222', time: '09:30', type: '私教课' },
    { id: 3, name: '王五', phone: '138****3333', time: '10:00', type: '团课' },
    { id: 4, name: '赵六', phone: '138****4444', time: '10:45', type: '自主训练' },
  ]);

  const handleCheckIn = () => {
    if (!phone.trim()) return;
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      setShowLog(true);
    }, 1500);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl p-8 border border-surface-200 text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary-50 flex items-center justify-center">
          <Phone size={36} className="text-primary-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">会员签到</h2>
        <p className="text-sm text-gray-500 mb-6">输入手机号快速签到入场</p>

        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleCheckIn()}
          placeholder="请输入手机号"
          className="w-full max-w-sm mx-auto block px-4 py-3 text-center text-lg border border-surface-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none mb-4"
        />

        <button
          onClick={handleCheckIn}
          disabled={!phone.trim() || success}
          className="w-full max-w-sm mx-auto block py-3.5 bg-gradient-to-r from-primary-600 to-primary-500 text-white text-lg font-semibold rounded-xl hover:from-primary-700 hover:to-primary-600 transition disabled:opacity-60"
        >
          {success ? '✓ 签到成功' : '签 到'}
        </button>

        {success && (
          <div className="mt-4 flex items-center justify-center gap-2 text-green-500 animate-pulse">
            <CheckCircle size={20} />
            <span className="text-sm font-medium">签到成功！欢迎光临</span>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl p-5 border border-surface-200">
        <h3 className="text-base font-semibold text-gray-800 mb-4">今日签到列表</h3>
        <div className="space-y-2">
          {records.map((r) => (
            <div key={r.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-surface-50 transition">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary-50 flex items-center justify-center text-primary-600 font-bold text-xs">
                  {r.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">{r.name}</p>
                  <p className="text-xs text-gray-400">{r.phone}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">{r.time}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  r.type === '私教课' ? 'bg-orange-50 text-accent-600' :
                  r.type === '团课' ? 'bg-green-50 text-green-600' :
                  'bg-primary-50 text-primary-600'
                }`}>{r.type}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showLog && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-surface-200">
              <h3 className="text-lg font-semibold text-gray-800">训练日志</h3>
              <button onClick={() => setShowLog(false)} className="p-1 text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">训练类型</label>
                <select value={logForm.type} onChange={(e) => setLogForm({ ...logForm, type: e.target.value })} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500 outline-none">
                  <option>自主训练</option><option>私教课</option><option>团课</option><option>有氧</option><option>力量</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">备注</label>
                <textarea value={logForm.note} onChange={(e) => setLogForm({ ...logForm, note: e.target.value })} rows={3} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none resize-none" placeholder="记录今日训练内容..." />
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-surface-200">
              <button onClick={() => setShowLog(false)} className="px-4 py-2 text-sm text-gray-600 border border-surface-200 rounded-lg hover:bg-surface-50">跳过</button>
              <button onClick={() => setShowLog(false)} className="px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700">提交</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
