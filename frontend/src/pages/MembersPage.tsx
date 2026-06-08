import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Filter, Eye, Pencil, Trash2, X, AlertTriangle } from 'lucide-react';

interface Member {
  id: number;
  name: string;
  phone: string;
  gender: string;
  cardType: string;
  status: string;
}

const initialMembers: Member[] = [
  { id: 1, name: '刘会员', phone: '13900000001', gender: '男', cardType: '年卡', status: '正常' },
  { id: 2, name: '陈会员', phone: '13900000002', gender: '女', cardType: '季卡', status: '正常' },
  { id: 3, name: '周会员', phone: '13900000003', gender: '男', cardType: '次卡(30次)', status: '即将到期' },
  { id: 4, name: '吴会员', phone: '13900000004', gender: '女', cardType: '月卡', status: '已过期' },
  { id: 5, name: '孙会员', phone: '13900000005', gender: '男', cardType: '年卡', status: '正常' },
  { id: 6, name: '郑会员', phone: '13900000006', gender: '男', cardType: '季卡', status: '正常' },
  { id: 7, name: '王会员', phone: '13900000007', gender: '女', cardType: '年卡', status: '正常' },
  { id: 8, name: '李会员', phone: '13900000008', gender: '男', cardType: '次卡(50次)', status: '即将到期' },
];

export default function MembersPage() {
  const navigate = useNavigate();
  const [members, setMembers] = useState<Member[]>(initialMembers);
  const [search, setSearch] = useState('');
  const [cardFilter, setCardFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editMember, setEditMember] = useState<Member | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Member | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const filtered = members.filter((m) => {
    const matchSearch = !search || m.name.includes(search) || m.phone.includes(search);
    const matchCard = !cardFilter || m.cardType === cardFilter;
    const matchStatus = !statusFilter || m.status === statusFilter;
    return matchSearch && matchCard && matchStatus;
  });

  const totalPages = Math.ceil(filtered.length / pageSize);
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openAdd = () => { setEditMember(null); setShowModal(true); };
  const openEdit = (m: Member) => { setEditMember(m); setShowModal(true); };

  const handleDelete = (m: Member) => {
    setDeleteTarget(m);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setMembers((prev) => prev.filter((m) => m.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  const handleSave = (data: { name: string; phone: string; gender: string }) => {
    if (editMember) {
      setMembers((prev) => prev.map((m) => m.id === editMember.id ? { ...m, ...data } : m));
    } else {
      const newMember: Member = {
        id: Date.now(),
        name: data.name,
        phone: data.phone,
        gender: data.gender,
        cardType: '未办理',
        status: '正常',
      };
      setMembers((prev) => [newMember, ...prev]);
    }
    setShowModal(false);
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
              {paged.map((m) => (
                <tr key={m.id} className="hover:bg-surface-50 transition">
                  <td className="px-4 py-3 text-gray-500">{m.id}</td>
                  <td className="px-4 py-3 font-medium text-gray-800">{m.name}</td>
                  <td className="px-4 py-3 text-gray-600">{m.phone}</td>
                  <td className="px-4 py-3 text-gray-600">{m.gender}</td>
                  <td className="px-4 py-3 text-gray-600">{m.cardType}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      m.status === '正常' ? 'bg-green-50 text-green-600' :
                      m.status === '即将到期' ? 'bg-yellow-50 text-yellow-600' :
                      'bg-red-50 text-red-500'
                    }`}>{m.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => navigate(`/members/${m.id}`)} className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded"><Eye size={16} /></button>
                      <button onClick={() => openEdit(m)} className="p-1.5 text-gray-400 hover:text-accent-500 hover:bg-orange-50 rounded"><Pencil size={16} /></button>
                      <button onClick={() => handleDelete(m)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-4 py-3 border-t border-surface-100 text-sm">
          <span className="text-gray-500">共 {filtered.length} 条</span>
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
          onSave={handleSave}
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
                确定要删除会员 <span className="font-medium text-gray-800">{deleteTarget.name}</span>（{deleteTarget.phone}）吗？此操作不可撤销。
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

function MemberFormModal({ member, onClose, onSave }: {
  member: Member | null;
  onClose: () => void;
  onSave: (data: { name: string; phone: string; gender: string }) => void;
}) {
  const [form, setForm] = useState({
    name: member?.name || '',
    phone: member?.phone || '',
    gender: member?.gender || '男',
  });

  const handleSave = () => {
    if (!form.name.trim() || !form.phone.trim()) return;
    onSave(form);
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
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">性别</label>
            <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500 outline-none">
              <option>男</option><option>女</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-surface-200">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-surface-200 rounded-lg hover:bg-surface-50">取消</button>
          <button onClick={handleSave} className="px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700">保存</button>
        </div>
      </div>
    </div>
  );
}
