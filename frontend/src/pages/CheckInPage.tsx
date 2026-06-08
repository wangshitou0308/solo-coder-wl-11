import { useState, useEffect } from 'react';
import { Phone, CheckCircle, X, AlertCircle, Loader2, AlertTriangle } from 'lucide-react';
import { api } from '@/lib/api';

interface MembershipCard {
  id: number;
  cardTypeName: string;
  type: string;
  status: string;
  endDate: string;
  remainingTimes: number | null;
  balance: number | null;
}

interface MemberLookup {
  id: number;
  name: string;
  phone: string;
  cards: MembershipCard[];
  hasValidCard: boolean;
}

interface TodayRecord {
  id: number;
  checkInTime: string;
  checkInType: string;
  trainingType: string | null;
  notes: string | null;
  member: { id: number; name: string; phone: string };
  membershipCard: { id: number; cardTypeName: string; status: string } | null;
}

function maskPhone(phone: string) {
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
}

function pickBestCard(cards: MembershipCard[]): MembershipCard | null {
  const valid = cards.filter((c) => c.status === 'active');
  const timeCard = valid.find((c) => c.type === 'time');
  if (timeCard) return timeCard;
  const countCard = valid.find((c) => c.type === 'count');
  if (countCard) return countCard;
  return valid[0] ?? null;
}

export default function CheckInPage() {
  const [query, setQuery] = useState('');
  const [step, setStep] = useState<'lookup' | 'confirm' | 'success'>('lookup');
  const [looking, setLooking] = useState(false);
  const [checking, setChecking] = useState(false);
  const [member, setMember] = useState<MemberLookup | null>(null);
  const [selectedCardId, setSelectedCardId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');
  const [records, setRecords] = useState<TodayRecord[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(true);
  const [showLog, setShowLog] = useState(false);
  const [logForm, setLogForm] = useState({ trainingType: '自主训练', notes: '' });
  const [lastCheckInId, setLastCheckInId] = useState<number | null>(null);

  useEffect(() => {
    loadTodayRecords();
  }, []);

  const loadTodayRecords = async () => {
    setLoadingRecords(true);
    try {
      const data = await api.get<TodayRecord[]>('/check-ins/today');
      setRecords(data);
    } catch {
      setRecords([]);
    } finally {
      setLoadingRecords(false);
    }
  };

  const handleLookup = async () => {
    if (!query.trim()) return;
    setError('');
    setWarning('');
    setMember(null);
    setStep('lookup');
    setLooking(true);

    try {
      const data = await api.get<MemberLookup>('/check-ins/lookup', { q: query.trim() });
      setMember(data);
      if (!data.hasValidCard) {
        setError('无有效会员卡，无法签到');
        return;
      }
      const best = pickBestCard(data.cards);
      setSelectedCardId(best?.id ?? data.cards[0]?.id ?? null);
      setStep('confirm');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '查询失败';
      setError(msg);
    } finally {
      setLooking(false);
    }
  };

  const handleCheckIn = async () => {
    if (!member) return;
    setError('');
    setWarning('');
    setChecking(true);

    try {
      const payload: Record<string, unknown> = {
        memberId: member.id,
        checkInType: 'normal',
      };
      if (selectedCardId) payload.membershipCardId = selectedCardId;
      const res = await api.post<{ id: number }>('/check-ins', payload);
      setLastCheckInId(res.id);
      setStep('success');
      await loadTodayRecords();
      setTimeout(() => {
        setStep('lookup');
        setQuery('');
        setMember(null);
        setShowLog(true);
      }, 1500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '签到失败';
      if (msg.includes('该会员今日已签到')) {
        setWarning(msg);
      } else {
        setError(msg);
      }
    } finally {
      setChecking(false);
    }
  };

  const handleLogSubmit = async () => {
    if (member && lastCheckInId && (logForm.trainingType !== '自主训练' || logForm.notes.trim())) {
      try {
        await api.put(`/check-ins/${lastCheckInId}`, {
          trainingType: logForm.trainingType,
          notes: logForm.notes.trim() || undefined,
        });
      } catch {}
    }
    setShowLog(false);
    setLogForm({ trainingType: '自主训练', notes: '' });
    setLastCheckInId(null);
  };

  const resetLookup = () => {
    setStep('lookup');
    setQuery('');
    setMember(null);
    setError('');
    setWarning('');
  };

  const selectedCard = member?.cards.find((c) => c.id === selectedCardId);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl p-8 border border-surface-200 text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary-50 flex items-center justify-center">
          <Phone size={36} className="text-primary-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">会员签到</h2>
        <p className="text-sm text-gray-500 mb-6">输入手机号或会员ID核验会员身份与卡种有效性</p>

        {step === 'lookup' && (
          <>
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setError(''); setWarning(''); }}
              onKeyDown={(e) => e.key === 'Enter' && handleLookup()}
              placeholder="请输入手机号或会员ID"
              className="w-full max-w-sm mx-auto block px-4 py-3 text-center text-lg border border-surface-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none mb-4"
            />
            <button
              onClick={handleLookup}
              disabled={!query.trim() || looking}
              className="w-full max-w-sm mx-auto block py-3.5 bg-gradient-to-r from-primary-600 to-primary-500 text-white text-lg font-semibold rounded-xl hover:from-primary-700 hover:to-primary-600 transition disabled:opacity-60"
            >
              {looking ? '查询中...' : '查 询'}
            </button>
          </>
        )}

        {step === 'confirm' && member && (
          <div className="space-y-4">
            <div className="bg-surface-50 rounded-xl p-4 text-left max-w-sm mx-auto">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold">
                  {member.name.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-gray-800">{member.name}</p>
                  <p className="text-xs text-gray-400">{maskPhone(member.phone)}</p>
                </div>
              </div>
              <div className="space-y-2">
                {member.cards.map((card) => (
                  <button
                    key={card.id}
                    onClick={() => setSelectedCardId(card.id)}
                    className={`w-full text-left p-3 rounded-lg border transition text-sm ${
                      selectedCardId === card.id
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-surface-200 bg-white hover:border-primary-300'
                    } ${card.status !== 'active' ? 'opacity-50' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-700">{card.cardTypeName}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        card.status === 'active' ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'
                      }`}>{card.status === 'active' ? '有效' : card.status}</span>
                    </div>
                    <div className="flex items-center justify-between mt-1 text-xs text-gray-400">
                      <span>
                        {card.type === 'time' && '时长卡'}
                        {card.type === 'count' && `剩余 ${card.remainingTimes ?? 0} 次`}
                        {card.type === 'stored_value' && `余额 ¥${card.balance ?? 0}`}
                      </span>
                      <span>到期 {card.endDate}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3 max-w-sm mx-auto">
              <button
                onClick={resetLookup}
                className="flex-1 py-3 text-gray-600 border border-surface-200 rounded-xl hover:bg-surface-50 transition text-sm font-medium"
              >
                返回
              </button>
              <button
                onClick={handleCheckIn}
                disabled={checking || !selectedCardId}
                className="flex-1 py-3.5 bg-gradient-to-r from-primary-600 to-primary-500 text-white text-lg font-semibold rounded-xl hover:from-primary-700 hover:to-primary-600 transition disabled:opacity-60"
              >
                {checking ? '签到中...' : '确认签到'}
              </button>
            </div>
          </div>
        )}

        {step === 'success' && member && (
          <div className="space-y-2">
            <div className="flex items-center justify-center gap-2 text-green-500 animate-pulse">
              <CheckCircle size={20} />
              <span className="text-sm font-medium">签到成功！欢迎光临，{member.name}</span>
            </div>
            {selectedCard && (
              <div className="bg-surface-50 rounded-lg p-3 text-sm text-gray-600 max-w-sm mx-auto">
                <p>卡种：<span className="font-medium text-gray-800">{selectedCard.cardTypeName}</span></p>
                <p>状态：<span className="font-medium text-green-600">有效</span></p>
                <p>
                  {selectedCard.type === 'time' && '时长卡'}
                  {selectedCard.type === 'count' && `剩余 ${selectedCard.remainingTimes ?? 0} 次`}
                  {selectedCard.type === 'stored_value' && `余额 ¥${selectedCard.balance ?? 0}`}
                  {' · '}到期 {selectedCard.endDate}
                </p>
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="mt-4 flex items-center justify-center gap-2 text-red-500">
            <AlertCircle size={20} />
            <span className="text-sm font-medium">{error}</span>
          </div>
        )}

        {warning && (
          <div className="mt-4 flex items-center justify-center gap-2 text-amber-500">
            <AlertTriangle size={20} />
            <span className="text-sm font-medium">{warning}</span>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl p-5 border border-surface-200">
        <h3 className="text-base font-semibold text-gray-800 mb-4">今日签到列表</h3>
        {loadingRecords ? (
          <div className="flex items-center justify-center py-8 text-gray-400">
            <Loader2 size={20} className="animate-spin mr-2" /> 加载中...
          </div>
        ) : records.length === 0 ? (
          <p className="text-center text-sm text-gray-400 py-8">暂无签到记录</p>
        ) : (
          <div className="space-y-2">
            {records.map((r) => (
              <div key={r.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-surface-50 transition">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary-50 flex items-center justify-center text-primary-600 font-bold text-xs">
                    {r.member.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">{r.member.name}</p>
                    <p className="text-xs text-gray-400">{maskPhone(r.member.phone)}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">{r.checkInTime}</p>
                  <div className="flex items-center gap-1.5 justify-end">
                    {r.trainingType && (
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        r.trainingType === '私教课' ? 'bg-orange-50 text-accent-600' :
                        r.trainingType === '团课' ? 'bg-green-50 text-green-600' :
                        'bg-primary-50 text-primary-600'
                      }`}>{r.trainingType}</span>
                    )}
                    {r.membershipCard && (
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        r.membershipCard.status === 'active' ? 'bg-green-50 text-green-600' : 'bg-yellow-50 text-yellow-600'
                      }`}>{r.membershipCard.cardTypeName}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showLog && member && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-surface-200">
              <h3 className="text-lg font-semibold text-gray-800">训练日志 - {member.name}</h3>
              <button onClick={() => { setShowLog(false); setLogForm({ trainingType: '自主训练', notes: '' }); }} className="p-1 text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">训练类型</label>
                <select value={logForm.trainingType} onChange={(e) => setLogForm({ ...logForm, trainingType: e.target.value })} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500 outline-none">
                  <option>自主训练</option><option>私教课</option><option>团课</option><option>有氧</option><option>力量</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">备注</label>
                <textarea value={logForm.notes} onChange={(e) => setLogForm({ ...logForm, notes: e.target.value })} rows={3} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none resize-none" placeholder="记录今日训练内容..." />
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
