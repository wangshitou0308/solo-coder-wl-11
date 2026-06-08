import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, X } from 'lucide-react';
import { api } from '@/lib/api';

interface CardType {
  id: number;
  name: string;
  type: string;
  price: number;
  durationDays: number;
  totalTimes?: number;
  description: string;
  active: boolean;
}

const typeColors: Record<string, string> = {
  time: 'from-primary-600 to-primary-400',
  count: 'from-accent-500 to-accent-400',
  stored_value: 'from-purple-500 to-indianred-400',
};

const typeLabels: Record<string, string> = {
  time: '时限卡',
  count: '次卡',
  stored_value: '储值卡',
};

const typeBadgeStyles: Record<string, string> = {
  time: 'bg-primary-50 text-primary-600',
  count: 'bg-orange-50 text-accent-600',
  stored_value: 'bg-purple-50 text-purple-600',
};

export default function MembershipCardsPage() {
  const [cards, setCards] = useState<CardType[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editCard, setEditCard] = useState<CardType | null>(null);

  const fetchCards = useCallback(async () => {
    try {
      const data = await api.get<CardType[]>('/card-types');
      setCards(data);
    } catch {
      setCards([]);
    }
  }, []);

  useEffect(() => {
    fetchCards();
  }, [fetchCards]);

  const openAdd = () => { setEditCard(null); setShowModal(true); };
  const openEdit = (c: CardType) => { setEditCard(c); setShowModal(true); };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/card-types/${id}`);
      setCards((prev) => prev.filter((c) => c.id !== id));
    } catch {
      // keep UI unchanged on failure
    }
  };

  const handleSave = async (data: {
    name: string;
    type: string;
    price: number;
    durationDays: number;
    totalTimes?: number;
    description: string;
  }) => {
    try {
      if (editCard) {
        const updated = await api.put<CardType>(`/card-types/${editCard.id}`, data);
        setCards((prev) => prev.map((c) => c.id === editCard.id ? updated : c));
      } else {
        const created = await api.post<CardType>('/card-types', { ...data, active: true });
        setCards((prev) => [created, ...prev]);
      }
      setShowModal(false);
    } catch {
      // keep UI unchanged on failure
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700">
          <Plus size={16} /> 新增卡种
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <div key={card.id} className={`relative bg-white rounded-xl border border-surface-200 overflow-hidden transition ${!card.active ? 'opacity-60' : ''}`}>
            <div className={`h-2 bg-gradient-to-r ${typeColors[card.type] || 'from-primary-600 to-primary-400'}`} />
            <div className="p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-bold text-gray-800">{card.name}</h3>
                <div className="flex items-center gap-2">
                  <button onClick={() => openEdit(card)} className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded">
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(card.id)}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>

              <div className="mb-3">
                <span className="text-2xl font-bold text-primary-600">¥{card.price}</span>
                <span className="text-sm text-gray-400 ml-1">
                  /{card.type === 'time' ? `${card.durationDays}天` : card.type === 'count' ? `${card.totalTimes}次` : '储值'}
                </span>
              </div>

              <p className="text-sm text-gray-500 mb-3">{card.description}</p>

              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span className={`px-2 py-0.5 rounded-full ${typeBadgeStyles[card.type] || 'bg-primary-50 text-primary-600'}`}>
                  {typeLabels[card.type] || card.type}
                </span>
                {card.type === 'count' && (
                  <span>有效期{card.durationDays}天</span>
                )}
                {card.type === 'stored_value' && (
                  <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-600">储值</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <CardFormModal
          card={editCard}
          onClose={() => setShowModal(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

function CardFormModal({ card, onClose, onSave }: {
  card: CardType | null;
  onClose: () => void;
  onSave: (data: { name: string; type: string; price: number; durationDays: number; totalTimes?: number; description: string }) => void;
}) {
  const [form, setForm] = useState({
    name: card?.name || '',
    type: card?.type || 'time',
    price: card?.price?.toString() || '',
    durationDays: card?.durationDays?.toString() || '',
    totalTimes: card?.totalTimes?.toString() || '',
    description: card?.description || '',
  });

  const handleSave = () => {
    if (!form.name.trim() || !form.price || !form.durationDays) return;
    onSave({
      name: form.name,
      type: form.type,
      price: Number(form.price),
      durationDays: Number(form.durationDays),
      totalTimes: form.type === 'count' && form.totalTimes ? Number(form.totalTimes) : undefined,
      description: form.description,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-200">
          <h3 className="text-lg font-semibold text-gray-800">{card ? '编辑卡种' : '新增卡种'}</h3>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>
        <div className="px-6 py-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">卡种名称</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">类型</label>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500 outline-none">
              <option value="time">时限卡</option>
              <option value="count">次卡</option>
              <option value="stored_value">储值卡</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">价格(元)</label>
            <input value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} type="number" className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {form.type === 'time' ? '有效天数' : '有效天数'}
            </label>
            <input value={form.durationDays} onChange={(e) => setForm({ ...form, durationDays: e.target.value })} type="number" placeholder="如: 30" className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
          </div>
          {form.type === 'count' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">次数</label>
              <input value={form.totalTimes} onChange={(e) => setForm({ ...form, totalTimes: e.target.value })} type="number" className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">描述</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none resize-none" />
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
