import { useState } from 'react';
import { Phone, CheckCircle, X, AlertCircle } from 'lucide-react';
import { api } from '@/lib/api';

interface CheckInRecord {
  id: number;
  name: string;
  phone: string;
  time: string;
  type: string;
  cardStatus: string;
}

interface MemberInfo {
  id: number;
  name: string;
  phone: string;
  cardType: string;
  status: string;
  remaining: string;
  endDate: string;
}

export default function CheckInPage() {
  const [phone, setPhone] = useState('');
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [memberInfo, setMemberInfo] = useState<MemberInfo | null>(null);
  const [showLog, setShowLog] = useState(false);
  const [logForm, setLogForm] = useState({ type: '自主训练', note: '' });
  const [checking, setChecking] = useState(false);
  const [records, setRecords] = useState<CheckInRecord[]>([
    { id: 1, name: '刘会员', phone: '139****0001', time: '09:15', type: '自主训练', cardStatus: '正常' },
    { id: 2, name: '陈会员', phone: '139****0002', time: '09:30', type: '私教课', cardStatus: '正常' },
    { id: 3, name: '周会员', phone: '139****0003', time: '10:00', type: '团课', cardStatus: '正常' },
    { id: 4, name: '吴会员', phone: '139****0004', time: '10:45', type: '自主训练', cardStatus: '即将到期' },
  ]);

  const handleCheckIn = async () => {
    if (!phone.trim()) return;
    setError('');
    setMemberInfo(null);
    setChecking(true);

    try {
      const res = await api.post<MemberInfo>('/check-ins', {
        phone: phone.trim(),
        checkInType: 'normal',
      });
      setMemberInfo(res);
      setSuccess(true);

      setRecords((prev) => [
        {
          id: Date.now(),
          name: res.name,
          phone: res.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2'),
          time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
          type: '自主训练',
          cardStatus: res.status,
        },
        ...prev,
      ]);

      setTimeout(() => {
        setSuccess(false);
        setShowLog(true);
      }, 1500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '签到失败';
      setError(msg);
    } finally {
      setChecking(false);
    }
  };

  const handleLogSubmit = () => {
    setShowLog(false);
    setPhone('');
    setMemberInfo(null);
    setLogForm({ type: '自主训练', note: '' });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl p-8 border border-surface-200 text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary-50 flex items-center justify-center">
          <Phone size={36} className="text-primary-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">会员签到</h2>
        <p className="text-sm text-gray-500 mb-6">输入手机号核验会员身份与卡种有效性</p>

        <input
          value={phone}
          onChange={(e) => { setPhone(e.target.value); setError(''); setMemberInfo(null); }}
          onKeyDown={(e) => e.key === 'Enter' && handleCheckIn()}
          placeholder="请输入手机号"
          className="w-full max-w-sm mx-auto block px-4 py-3 text-center text-lg border border-surface-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none mb-4"
        />

        <button
          onClick={handleCheckIn}
          disabled={!phone.trim() || checking || success}
          className="w-full max-w-sm mx-auto block py-3.5 bg-gradient-to-r from-primary-600 to-primary-500 text-white text-lg font-semibold rounded-xl hover:from-primary-700 hover:to-primary-600 transition disabled:opacity-60"
        >
          {checking ? '核验中...' : success ? '✓ 签到成功' : '签 到'}
        </button>

        {error && (
          <div className="mt-4 flex items-center justify-center gap-2 text-red-500">
            <AlertCircle size={20} />
            <span className="text-sm font-medium">{error}</span>
          </div>
        )}

        {success && memberInfo && (
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-center gap-2 text-green-500 animate-pulse">
              <CheckCircle size={20} />
              <span className="text-sm font-medium">签到成功！欢迎光临，{memberInfo.name}</span>
            </div>
            <div className="bg-surface-50 rounded-lg p-3 text-sm text-gray-600 max-w-sm mx-auto">
              <p>卡种：<span className="font-medium text-gray-800">{memberInfo.cardType}</span></p>
              <p>状态：<span className={`font-medium ${memberInfo.status === '正常' ? 'text-green-600' : 'text-yellow-600'}`}>{memberInfo.status}</span></p>
              <p>{memberInfo.remaining} · 到期 {memberInfo.endDate}</p>
            </div>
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
                <div className="flex items-center gap-1.5 justify-end">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    r.type === '私教课' ? 'bg-orange-50 text-accent-600' :
                    r.type === '团课' ? 'bg-green-50 text-green-600' :
                    'bg-primary-50 text-primary-600'
                  }`}>{r.type}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    r.cardStatus === '正常' ? 'bg-green-50 text-green-600' : 'bg-yellow-50 text-yellow-600'
                  }`}>{r.cardStatus}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showLog && memberInfo && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-surface-200">
              <h3 className="text-lg font-semibold text-gray-800">训练日志 - {memberInfo.name}</h3>
              <button onClick={() => { setShowLog(false); setPhone(''); setMemberInfo(null); }} className="p-1 text-gray-400 hover:text-gray-600"><X size={20} /></button>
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
              <button onClick={handleLogSubmit} className="px-4 py-2 text-sm text-gray-600 border border-surface-200 rounded-lg hover:bg-surface-50">跳过</button>
              <button onClick={handleLogSubmit} className="px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700">提交</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
