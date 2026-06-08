import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Plus, Snowflake, Sun, RefreshCw } from 'lucide-react';
import { api } from '@/lib/api';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  BarChart, Bar, ResponsiveContainer, Legend
} from 'recharts';

interface User {
  id: number;
  name: string;
  phone: string;
  gender: string;
  birthday: string;
  emergencyContact?: string;
}

interface CardType {
  id: number;
  name: string;
  type: string;
  price: number;
  duration?: string;
  count?: number;
}

interface MembershipCard {
  id: number;
  cardTypeId: number;
  cardType: CardType;
  status: 'active' | 'expired' | 'frozen' | 'used_up';
  startDate: string;
  endDate: string;
  remainingTimes?: number;
  balance?: number;
}

interface BodyTest {
  id: number;
  memberId: number;
  trainerId?: number;
  height?: number;
  weight: number;
  bodyFat?: number;
  muscleMass?: number;
  chest?: number;
  waist?: number;
  hip?: number;
  arm?: number;
  testDate: string;
}

interface CheckIn {
  id: number;
  memberId: number;
  checkInTime: string;
  checkInType: string;
}

interface MemberData {
  id: number;
  userId: number;
  user: User;
  membershipCards: MembershipCard[];
  bodyTests: BodyTest[];
  checkIns: CheckIn[];
}

const tabs = ['基本信息', '体测数据', '会员卡', '签到记录'];

const statusLabels: Record<string, string> = {
  active: '使用中',
  expired: '已过期',
  frozen: '已冻结',
  used_up: '已用完',
};

const statusColors: Record<string, string> = {
  active: 'bg-green-50 text-green-600',
  expired: 'bg-gray-100 text-gray-500',
  frozen: 'bg-blue-50 text-blue-600',
  used_up: 'bg-orange-50 text-orange-600',
};

export default function MemberDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [showBodyModal, setShowBodyModal] = useState(false);
  const [member, setMember] = useState<MemberData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMember = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const data = await api.get<MemberData>(`/members/${id}`);
      setMember(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : '加载失败');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadMember();
  }, [loadMember]);

  const bodyTests = member?.bodyTests ?? [];
  const chartData = [...bodyTests]
    .sort((a, b) => new Date(a.testDate).getTime() - new Date(b.testDate).getTime())
    .map((t) => ({
      date: new Date(t.testDate).toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' }),
      weight: t.weight,
      bodyFat: t.bodyFat,
      muscle: t.muscleMass,
      chest: t.chest,
      waist: t.waist,
      hip: t.hip,
      arm: t.arm,
    }));

  const radarData = bodyTests.length > 0
    ? ['胸围', '腰围', '臀围', '臂围'].map((name) => {
        const sorted = [...bodyTests].sort((a, b) => new Date(b.testDate).getTime() - new Date(a.testDate).getTime());
        const last = sorted[0];
        const key = name === '胸围' ? 'chest' : name === '腰围' ? 'waist' : name === '臀围' ? 'hip' : 'arm';
        return { name, value: (last as unknown as Record<string, number | undefined>)[key] ?? 0 };
      })
    : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-gray-400 text-sm">加载中...</div>
      </div>
    );
  }

  if (error || !member) {
    return (
      <div className="space-y-4">
        <button onClick={() => navigate('/members')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-primary-600">
          <ArrowLeft size={16} /> 返回会员列表
        </button>
        <div className="text-center py-20 text-red-500 text-sm">{error || '会员不存在'}</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <button onClick={() => navigate('/members')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-primary-600">
        <ArrowLeft size={16} /> 返回会员列表
      </button>

      <div className="bg-white rounded-xl border border-surface-200">
        <div className="flex border-b border-surface-200">
          {tabs.map((tab, i) => (
            <button
              key={tab}
              onClick={() => setActiveTab(i)}
              className={`px-5 py-3 text-sm font-medium border-b-2 transition ${
                activeTab === i
                  ? 'text-primary-600 border-primary-600'
                  : 'text-gray-500 border-transparent hover:text-gray-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="p-5">
          {activeTab === 0 && <BasicInfoTab member={member} onUpdate={loadMember} />}
          {activeTab === 1 && (
            <div className="space-y-6">
              <div className="flex justify-end">
                <button onClick={() => setShowBodyModal(true)} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700">
                  <Plus size={16} /> 录入体测数据
                </button>
              </div>
              {chartData.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">体重趋势</h4>
                    <ResponsiveContainer width="100%" height={220}>
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#94A3B8" />
                        <YAxis tick={{ fontSize: 11 }} stroke="#94A3B8" />
                        <Tooltip />
                        <Line type="monotone" dataKey="weight" stroke="#3B82F6" strokeWidth={2} dot={{ r: 3 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">体脂率趋势</h4>
                    <ResponsiveContainer width="100%" height={220}>
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#94A3B8" />
                        <YAxis tick={{ fontSize: 11 }} stroke="#94A3B8" />
                        <Tooltip />
                        <Line type="monotone" dataKey="bodyFat" stroke="#F97316" strokeWidth={2} dot={{ r: 3 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">围度雷达图</h4>
                    <ResponsiveContainer width="100%" height={220}>
                      <RadarChart data={radarData}>
                        <PolarGrid stroke="#E2E8F0" />
                        <PolarAngleAxis dataKey="name" tick={{ fontSize: 11 }} />
                        <PolarRadiusAxis tick={{ fontSize: 10 }} />
                        <Radar dataKey="value" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.2} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">肌肉量变化</h4>
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#94A3B8" />
                        <YAxis tick={{ fontSize: 11 }} stroke="#94A3B8" />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="muscle" fill="#10B981" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-400 text-sm">暂无体测数据</div>
              )}
              <BodyTestHistory memberId={member.id} tests={bodyTests} onUpdate={loadMember} />
            </div>
          )}
          {activeTab === 2 && <MemberCardTab memberId={member.id} onUpdate={loadMember} />}
          {activeTab === 3 && <CheckInHistory memberId={member.id} />}
        </div>
      </div>

      {showBodyModal && (
        <BodyTestModal
          memberId={member.id}
          onClose={() => setShowBodyModal(false)}
          onSaved={() => { setShowBodyModal(false); loadMember(); }}
        />
      )}
    </div>
  );
}

function BasicInfoTab({ member, onUpdate }: { member: MemberData; onUpdate: () => void }) {
  const [form, setForm] = useState({
    name: member.user.name,
    phone: member.user.phone,
    gender: member.user.gender,
    birthday: member.user.birthday ? member.user.birthday.slice(0, 10) : '',
    emergency: member.user.emergencyContact ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSave = async () => {
    setSaving(true);
    setMsg('');
    try {
      await api.put(`/members/${member.id}`, {
        name: form.name,
        phone: form.phone,
        gender: form.gender,
        birthday: form.birthday,
        emergencyContact: form.emergency,
      });
      setMsg('保存成功');
      onUpdate();
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : '保存失败');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-lg space-y-4">
      {[
        { label: '姓名', key: 'name' as const },
        { label: '手机号', key: 'phone' as const },
        { label: '生日', key: 'birthday' as const },
        { label: '紧急联系人', key: 'emergency' as const },
      ].map((f) => (
        <div key={f.key}>
          <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
          <input value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
        </div>
      ))}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">性别</label>
        <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500 outline-none">
          <option value="男">男</option>
          <option value="女">女</option>
        </select>
      </div>
      {msg && <p className={`text-sm ${msg === '保存成功' ? 'text-green-600' : 'text-red-500'}`}>{msg}</p>}
      <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700 disabled:opacity-60">
        <Save size={16} /> {saving ? '保存中...' : '保存'}
      </button>
    </div>
  );
}

function BodyTestHistory({ tests }: { memberId: number; tests: BodyTest[]; onUpdate: () => void }) {
  const sorted = [...tests].sort((a, b) => new Date(b.testDate).getTime() - new Date(a.testDate).getTime());

  return (
    <div>
      <h4 className="text-sm font-semibold text-gray-700 mb-3">体测记录</h4>
      {sorted.length === 0 ? (
        <div className="text-center py-8 text-gray-400 text-sm">暂无记录</div>
      ) : (
        <div className="space-y-2">
          {sorted.map((d) => (
            <div key={d.id} className="flex items-center gap-4 p-3 rounded-lg bg-surface-50 text-sm">
              <span className="font-medium text-gray-600">{new Date(d.testDate).toLocaleDateString('zh-CN')}</span>
              <span>体重: <strong>{d.weight}kg</strong></span>
              {d.bodyFat != null && <span>体脂: <strong>{d.bodyFat}%</strong></span>}
              {d.muscleMass != null && <span>肌肉: <strong>{d.muscleMass}kg</strong></span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MemberCardTab({ memberId, onUpdate }: { memberId: number; onUpdate: () => void }) {
  const [cards, setCards] = useState<MembershipCard[]>([]);
  const [cardTypes, setCardTypes] = useState<CardType[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [cardsData, typesData] = await Promise.all([
        api.get<MembershipCard[]>(`/membership-cards/member/${memberId}`),
        api.get<CardType[]>('/card-types'),
      ]);
      setCards(cardsData);
      setCardTypes(typesData);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, [memberId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAction = async (action: 'renew' | 'freeze' | 'unfreeze', cardId: number) => {
    setActionLoading(cardId);
    try {
      await api.post(`/membership-cards/${cardId}/${action}`);
      await loadData();
      onUpdate();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : '操作失败');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-gray-400 text-sm">加载中...</div>;
  }

  const activeCards = cards.filter((c) => c.status === 'active' || c.status === 'frozen');
  const historyCards = cards.filter((c) => c.status === 'expired' || c.status === 'used_up');

  return (
    <div className="space-y-4">
      {activeCards.length > 0 ? activeCards.map((card) => {
        const typeName = card.cardType?.name ?? '未知卡种';
        const isFrozen = card.status === 'frozen';
        const remainingDays = card.endDate
          ? Math.max(0, Math.ceil((new Date(card.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
          : 0;

        return (
          <div key={card.id} className="bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm opacity-80">{typeName}</p>
              <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[card.status] ?? 'bg-gray-100 text-gray-500'}`}>
                {statusLabels[card.status] ?? card.status}
              </span>
            </div>
            {card.cardType?.type === 'count' && card.remainingTimes != null ? (
              <p className="text-xl font-bold mt-1">剩余 {card.remainingTimes} 次</p>
            ) : card.cardType?.type === 'stored_value' && card.balance != null ? (
              <p className="text-xl font-bold mt-1">余额 ¥{card.balance}</p>
            ) : (
              <p className="text-xl font-bold mt-1">有效期至 {card.endDate ? new Date(card.endDate).toLocaleDateString('zh-CN') : '—'}</p>
            )}
            {!isFrozen && card.endDate && card.cardType?.type !== 'count' && card.cardType?.type !== 'stored_value' && (
              <p className="text-sm mt-2 opacity-80">剩余 {remainingDays} 天</p>
            )}
            <div className="flex gap-2 mt-3">
              <button
                onClick={() => handleAction('renew', card.id)}
                disabled={actionLoading === card.id}
                className="flex items-center gap-1 px-3 py-1.5 text-xs bg-white/20 rounded-lg hover:bg-white/30 disabled:opacity-50"
              >
                <RefreshCw size={12} /> 续费
              </button>
              {isFrozen ? (
                <button
                  onClick={() => handleAction('unfreeze', card.id)}
                  disabled={actionLoading === card.id}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs bg-white/20 rounded-lg hover:bg-white/30 disabled:opacity-50"
                >
                  <Sun size={12} /> 解冻
                </button>
              ) : (
                <button
                  onClick={() => handleAction('freeze', card.id)}
                  disabled={actionLoading === card.id}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs bg-white/20 rounded-lg hover:bg-white/30 disabled:opacity-50"
                >
                  <Snowflake size={12} /> 冻结
                </button>
              )}
            </div>
          </div>
        );
      }) : (
        <div className="text-center py-8 text-gray-400 text-sm">暂无有效会员卡</div>
      )}

      {historyCards.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-3">历史卡记录</h4>
          <div className="space-y-2">
            {historyCards.map((card) => (
              <div key={card.id} className="flex items-center justify-between p-3 rounded-lg bg-surface-50 text-sm text-gray-600">
                <span>{card.cardType?.name ?? '未知'} ({card.startDate ? new Date(card.startDate).toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit' }) : '—'} ~ {card.endDate ? new Date(card.endDate).toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit' }) : '—'})</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[card.status] ?? ''}`}>{statusLabels[card.status] ?? card.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <button onClick={() => setShowPurchaseModal(true)} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700">
          <Plus size={16} /> 购买新卡
        </button>
      </div>

      {showPurchaseModal && (
        <PurchaseCardModal
          memberId={memberId}
          cardTypes={cardTypes}
          onClose={() => setShowPurchaseModal(false)}
          onPurchased={() => { setShowPurchaseModal(false); loadData(); onUpdate(); }}
        />
      )}
    </div>
  );
}

function PurchaseCardModal({ memberId, cardTypes, onClose, onPurchased }: {
  memberId: number;
  cardTypes: CardType[];
  onClose: () => void;
  onPurchased: () => void;
}) {
  const [selectedTypeId, setSelectedTypeId] = useState<number | ''>('');
  const [purchasing, setPurchasing] = useState(false);
  const [error, setError] = useState('');

  const handlePurchase = async () => {
    if (!selectedTypeId) return;
    setPurchasing(true);
    setError('');
    try {
      await api.post('/membership-cards/purchase', {
        memberId,
        cardTypeId: selectedTypeId,
      });
      onPurchased();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : '购买失败');
    } finally {
      setPurchasing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
        <div className="px-6 py-4 border-b border-surface-200">
          <h3 className="text-lg font-semibold text-gray-800">购买新卡</h3>
        </div>
        <div className="px-6 py-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">选择卡种</label>
            <select
              value={selectedTypeId}
              onChange={(e) => setSelectedTypeId(Number(e.target.value))}
              className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500 outline-none"
            >
              <option value="">请选择卡种</option>
              {cardTypes.map((ct) => (
                <option key={ct.id} value={ct.id}>{ct.name} - ¥{ct.price}</option>
              ))}
            </select>
          </div>
          {selectedTypeId && (() => {
            const ct = cardTypes.find((c) => c.id === selectedTypeId);
            if (!ct) return null;
            return (
              <div className="p-3 bg-surface-50 rounded-lg text-sm text-gray-600 space-y-1">
                <p>卡种: <span className="font-medium text-gray-800">{ct.name}</span></p>
                <p>价格: <span className="font-medium text-gray-800">¥{ct.price}</span></p>
                {ct.duration && <p>时长: <span className="font-medium text-gray-800">{ct.duration}</span></p>}
                {ct.count && <p>次数: <span className="font-medium text-gray-800">{ct.count}次</span></p>}
              </div>
            );
          })()}
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-surface-200">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-surface-200 rounded-lg hover:bg-surface-50">取消</button>
          <button onClick={handlePurchase} disabled={!selectedTypeId || purchasing} className="px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-60">
            {purchasing ? '购买中...' : '确认购买'}
          </button>
        </div>
      </div>
    </div>
  );
}

function CheckInHistory({ memberId }: { memberId: number }) {
  const [records, setRecords] = useState<CheckIn[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await api.get<CheckIn[]>(`/check-ins/member/${memberId}`);
        setRecords(data);
      } catch {
        // silently fail
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [memberId]);

  if (loading) {
    return <div className="text-center py-12 text-gray-400 text-sm">加载中...</div>;
  }

  if (records.length === 0) {
    return <div className="text-center py-12 text-gray-400 text-sm">暂无签到记录</div>;
  }

  return (
    <div className="space-y-2">
      {records.map((r) => (
        <div key={r.id} className="flex items-center justify-between p-3 rounded-lg bg-surface-50 text-sm">
          <span className="text-gray-600">{new Date(r.checkInTime).toLocaleString('zh-CN')}</span>
          <span className="text-xs px-2 py-0.5 bg-primary-50 text-primary-600 rounded-full">{r.checkInType}</span>
        </div>
      ))}
    </div>
  );
}

function BodyTestModal({ memberId, onClose, onSaved }: { memberId: number; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({ height: '', weight: '', bodyFat: '', muscle: '', chest: '', waist: '', hip: '', arm: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (!form.weight) return;
    setSaving(true);
    setError('');
    try {
      await api.post('/body-tests', {
        memberId,
        height: form.height ? Number(form.height) : undefined,
        weight: Number(form.weight),
        bodyFat: form.bodyFat ? Number(form.bodyFat) : undefined,
        muscleMass: form.muscle ? Number(form.muscle) : undefined,
        chest: form.chest ? Number(form.chest) : undefined,
        waist: form.waist ? Number(form.waist) : undefined,
        hip: form.hip ? Number(form.hip) : undefined,
        arm: form.arm ? Number(form.arm) : undefined,
        testDate: new Date().toISOString(),
      });
      onSaved();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : '保存失败');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
        <div className="px-6 py-4 border-b border-surface-200">
          <h3 className="text-lg font-semibold text-gray-800">录入体测数据</h3>
        </div>
        <div className="px-6 py-4 grid grid-cols-2 gap-4">
          {[
            { label: '身高(cm)', key: 'height' },
            { label: '体重(kg)', key: 'weight' },
            { label: '体脂率(%)', key: 'bodyFat' },
            { label: '肌肉量(kg)', key: 'muscle' },
            { label: '胸围(cm)', key: 'chest' },
            { label: '腰围(cm)', key: 'waist' },
            { label: '臀围(cm)', key: 'hip' },
            { label: '臂围(cm)', key: 'arm' },
          ].map((f) => (
            <div key={f.key}>
              <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
              <input
                value={(form as Record<string, string>)[f.key]}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                type="number"
                className="w-full px-3 py-1.5 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
              />
            </div>
          ))}
        </div>
        {error && <p className="px-6 text-sm text-red-500">{error}</p>}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-surface-200">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-surface-200 rounded-lg hover:bg-surface-50">取消</button>
          <button onClick={handleSave} disabled={saving || !form.weight} className="px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-60">
            {saving ? '保存中...' : '保存'}
          </button>
        </div>
      </div>
    </div>
  );
}
