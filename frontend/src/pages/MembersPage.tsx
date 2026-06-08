import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Filter, Eye, Pencil, Trash2, X, AlertTriangle, CreditCard, Activity } from 'lucide-react';
import { api } from '@/lib/api';

interface MemberCard {
  id: number;
  cardType: { name: string; type: string };
  status: string;
  endDate: string;
  remainingTimes: number | null;
}

interface Member {
  id: number;
  userId: number;
  gender: string;
  birthday: string;
  emergencyContact: string;
  emergencyPhone: string;
  notes: string;
  user: { id: number; name: string; phone: string; role: string };
  membershipCards: MemberCard[];
}

interface ApiResponse {
  list: Member[];
  total: number;
  page: number;
  pageSize: number;
}

function getCardDisplay(member: Member): string {
  if (!member.membershipCards || member.membershipCards.length === 0) return '未办理';
  return member.membershipCards.map((c) => c.cardType.name).join('、');
}

function getStatusDisplay(member: Member): { label: string; className: string } {
  if (!member.membershipCards || member.membershipCards.length === 0) {
    return { label: '未办卡', className: 'bg-gray-50 text-gray-500' };
  }

  let worstStatus: { label: string; priority: number; className: string } | null = null;

  for (const card of member.membershipCards) {
    let current: { label: string; priority: number; className: string };

    if (card.status === 'expired') {
      current = { label: '已过期', priority: 4, className: 'bg-red-50 text-red-500' };
    } else if (card.status === 'frozen') {
      current = { label: '已冻结', priority: 3, className: 'bg-blue-50 text-blue-500' };
    } else if (card.status === 'used_up') {
      current = { label: '已用完', priority: 3, className: 'bg-red-50 text-red-500' };
    } else if (card.status === 'active') {
      const endDate = new Date(card.endDate);
      const now = new Date();
      const diffDays = (endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      if (diffDays < 0) {
        current = { label: '已过期', priority: 4, className: 'bg-red-50 text-red-500' };
      } else if (diffDays <= 7) {
        current = { label: '即将到期', priority: 2, className: 'bg-yellow-50 text-yellow-600' };
      } else {
        current = { label: '正常', priority: 1, className: 'bg-green-50 text-green-600' };
      }
    } else {
      current = { label: card.status, priority: 0, className: 'bg-gray-50 text-gray-500' };
    }

    if (!worstStatus || current.priority > worstStatus.priority) {
      worstStatus = current;
    }
  }

  return worstStatus
    ? { label: worstStatus.label, className: worstStatus.className }
    : { label: '未知', className: 'bg-gray-50 text-gray-500' };
}

export default function MembersPage() {
  const navigate = useNavigate();
  const [members, setMembers] = useState<Member[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [cardFilter, setCardFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editMember, setEditMember] = useState<Member | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Member | null>(null);
  const [saving, setSaving] = useState(false);
  const [createdMember, setCreatedMember] = useState<Member | null>(null);
  const [showPostCreate, setShowPostCreate] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {
        page: String(page),
        pageSize: String(pageSize),
      };
      if (search) params.keyword = search;
      const res = await api.get<ApiResponse>('/members', params);
      setMembers(res.list);
      setTotal(res.total);
    } catch {
      setMembers([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, search, pageSize]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const filtered = members.filter((m) => {
    const cardDisplay = getCardDisplay(m);
    const statusInfo = getStatusDisplay(m);
    const matchCard = !cardFilter || cardDisplay.includes(cardFilter);
    const matchStatus = !statusFilter || statusInfo.label === statusFilter;
    return matchCard && matchStatus;
  });

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const openAdd = () => {
    setEditMember(null);
    setShowModal(true);
  };
  const openEdit = (m: Member) => {
    setEditMember(m);
    setShowModal(true);
  };

  const handleDelete = (m: Member) => {
    setDeleteTarget(m);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/members/${deleteTarget.id}`);
      setDeleteTarget(null);
      fetchMembers();
    } catch {
      setDeleteTarget(null);
    }
  };

  const handleSave = async (data: { name: string; phone: string; password: string; gender: string; birthday: string }) => {
    setSaving(true);
    try {
      if (editMember) {
        await api.put(`/members/${editMember.id}`, data);
      } else {
        const newMember = await api.post<Member>('/members', data);
        setShowModal(false);
        setCreatedMember(newMember);
        setShowPostCreate(true);
        fetchMembers();
        setSaving(false);
        return;
      }
      setShowModal(false);
      fetchMembers();
    } catch {
    } finally {
      setSaving(false);
    }
  };

  const handleEditSave = async (data: { name: string; phone: string; gender: string }) => {
    setSaving(true);
    try {
      if (editMember) {
        await api.put(`/members/${editMember.id}`, data);
      }
      setShowModal(false);
      fetchMembers();
    } catch {
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex flex-wrap gap-3 flex-1">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="搜索姓名/手机号"
              className="pl-9 pr-4 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            />
          </div>
          <div className="relative">
            <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              value={cardFilter}
              onChange={(e) => { setCardFilter(e.target.value); setPage(1); }}
              className="pl-9 pr-8 py-2 border border-surface-200 rounded-lg text-sm appearance-none bg-white focus:ring-2 focus:ring-primary-500 outline-none"
            >
              <option value="">全部卡种</option>
              <option value="年卡">年卡</option>
              <option value="季卡">季卡</option>
              <option value="月卡">月卡</option>
              <option value="次卡">次卡</option>
            </select>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-surface-200 rounded-lg text-sm appearance-none bg-white focus:ring-2 focus:ring-primary-500 outline-none"
          >
            <option value="">全部状态</option>
            <option value="正常">正常</option>
            <option value="即将到期">即将到期</option>
            <option value="已过期">已过期</option>
          </select>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition">
          <Plus size={16} /> 新增会员
        </button>
      </div>

      <div className="bg-white rounded-xl border border-surface-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 text-left font-medium">编号</th>
                <th className="px-4 py-3 text-left font-medium">姓名</th>
                <th className="px-4 py-3 text-left font-medium">手机号</th>
                <th className="px-4 py-3 text-left font-medium">性别</th>
                <th className="px-4 py-3 text-left font-medium">卡种</th>
                <th className="px-4 py-3 text-left font-medium">状态</th>
                <th className="px-4 py-3 text-left font-medium">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-400">加载中...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-400">暂无数据</td>
                </tr>
              ) : (
                filtered.map((m) => {
                  const statusInfo = getStatusDisplay(m);
                  return (
                    <tr key={m.id} className="hover:bg-surface-50 transition">
                      <td className="px-4 py-3 text-gray-500">{m.id}</td>
                      <td className="px-4 py-3 font-medium text-gray-800">{m.user.name}</td>
                      <td className="px-4 py-3 text-gray-600">{m.user.phone}</td>
                      <td className="px-4 py-3 text-gray-600">{m.gender}</td>
                      <td className="px-4 py-3 text-gray-600">{getCardDisplay(m)}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusInfo.className}`}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button onClick={() => navigate(`/members/${m.id}`)} className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded"><Eye size={16} /></button>
                          <button onClick={() => openEdit(m)} className="p-1.5 text-gray-400 hover:text-accent-500 hover:bg-orange-50 rounded"><Pencil size={16} /></button>
                          <button onClick={() => handleDelete(m)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-4 py-3 border-t border-surface-100 text-sm">
          <span className="text-gray-500">共 {total} 条</span>
          <div className="flex gap-1">
            <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page <= 1} className="px-3 py-1 border border-surface-200 rounded-lg disabled:opacity-40 hover:bg-surface-50">上一页</button>
            <span className="px-3 py-1 bg-primary-600 text-white rounded-lg">{page}</span>
            <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page >= totalPages} className="px-3 py-1 border border-surface-200 rounded-lg disabled:opacity-40 hover:bg-surface-50">下一页</button>
          </div>
        </div>
      </div>

      {showModal && (
        <MemberFormModal
          member={editMember}
          onClose={() => setShowModal(false)}
          onSave={editMember ? handleEditSave : handleSave}
          saving={saving}
        />
      )}

      {showPostCreate && createdMember && (
        <PostCreateModal
          member={createdMember}
          onClose={() => { setShowPostCreate(false); setCreatedMember(null); }}
          onBuyCard={() => { setShowPostCreate(false); setCreatedMember(null); navigate('/membership-cards'); }}
          onBodyTest={() => { setShowPostCreate(false); const mid = createdMember.id; setCreatedMember(null); navigate(`/body-test/${mid}`); }}
        />
      )}

      {deleteTarget && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl">
            <div className="px-6 py-6 text-center">
              <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-red-50 flex items-center justify-center">
                <AlertTriangle size={28} className="text-red-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">确认删除</h3>
              <p className="text-sm text-gray-500">
                确定要删除会员 <span className="font-medium text-gray-800">{deleteTarget.user.name}</span>（{deleteTarget.user.phone}）吗？此操作不可撤销。
              </p>
            </div>
            <div className="flex justify-center gap-3 px-6 py-4 border-t border-surface-200">
              <button onClick={() => setDeleteTarget(null)} className="px-6 py-2 text-sm text-gray-600 border border-surface-200 rounded-lg hover:bg-surface-50">取消</button>
              <button onClick={confirmDelete} className="px-6 py-2 text-sm text-white bg-red-500 rounded-lg hover:bg-red-600">确认删除</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PostCreateModal({ member, onClose, onBuyCard, onBodyTest }: {
  member: Member;
  onClose: () => void;
  onBuyCard: () => void;
  onBodyTest: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl">
        <div className="px-6 py-6 text-center">
          <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-green-50 flex items-center justify-center">
            <Plus size={28} className="text-green-500" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">会员创建成功</h3>
          <p className="text-sm text-gray-500">
            会员 <span className="font-medium text-gray-800">{member.user.name}</span> 已成功创建，您可以进行以下操作：
          </p>
        </div>
        <div className="flex flex-col gap-2 px-6 py-4 border-t border-surface-200">
          <button onClick={onBuyCard} className="flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition">
            <CreditCard size={16} /> 办理会员卡
          </button>
          <button onClick={onBodyTest} className="flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-medium text-primary-600 border border-primary-200 bg-primary-50 rounded-lg hover:bg-primary-100 transition">
            <Activity size={16} /> 体测录入
          </button>
          <button onClick={onClose} className="w-full px-4 py-2 text-sm text-gray-500 hover:text-gray-700 transition">
            稍后再说
          </button>
        </div>
      </div>
    </div>
  );
}

function MemberFormModal({ member, onClose, onSave, saving }: {
  member: Member | null;
  onClose: () => void;
  onSave: (data: { name: string; phone: string; gender: string } | { name: string; phone: string; password: string; gender: string; birthday: string }) => void;
  saving: boolean;
}) {
  const [form, setForm] = useState({
    name: member?.user.name || '',
    phone: member?.user.phone || '',
    password: '',
    gender: member?.gender || '男',
    birthday: member?.birthday ? member.birthday.split('T')[0] : '',
  });

  const handleSave = () => {
    if (!form.name.trim() || !form.phone.trim()) return;
    if (!member && !form.password.trim()) return;
    if (member) {
      onSave({ name: form.name, phone: form.phone, gender: form.gender });
    } else {
      onSave({
        name: form.name,
        phone: form.phone,
        password: form.password,
        gender: form.gender,
        birthday: form.birthday,
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-200">
          <h3 className="text-lg font-semibold text-gray-800">{member ? '编辑会员' : '新增会员'}</h3>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>
        <div className="px-6 py-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">姓名</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">手机号</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
          </div>
          {!member && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">密码</label>
              <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">性别</label>
            <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500 outline-none">
              <option>男</option><option>女</option>
            </select>
          </div>
          {!member && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">生日</label>
              <input type="date" value={form.birthday} onChange={(e) => setForm({ ...form, birthday: e.target.value })} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
            </div>
          )}
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-surface-200">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-surface-200 rounded-lg hover:bg-surface-50">取消</button>
          <button onClick={handleSave} disabled={saving} className="px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50">
            {saving ? '保存中...' : '保存'}
          </button>
        </div>
      </div>
    </div>
  );
}
