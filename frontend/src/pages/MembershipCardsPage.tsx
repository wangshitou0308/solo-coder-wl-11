import { useState } from 'react';
import { Plus, Pencil, X } from 'lucide-react';

interface CardType {
  id: number;
  name: string;
  type: string;
  price: number;
  duration: string;
  count?: number;
  description: string;
  active: boolean;
}

const mockCards: CardType[] = [
  { id: 1, name: '月卡', type: 'time', price: 299, duration: '30天', description: '30天不限次数入场', active: true },
  { id: 2, name: '季卡', type: 'time', price: 799, duration: '90天', description: '90天不限次数入场，性价比之选', active: true },
  { id: 3, name: '年卡', type: 'time', price: 2399, duration: '365天', description: '365天不限次数入场，最超值', active: true },
  { id: 4, name: '次卡(30次)', type: 'count', price: 599, duration: '6个月', count: 30, description: '30次入场，6个月内有效', active: true },
  { id: 5, name: '次卡(50次)', type: 'count', price: 899, duration: '12个月', count: 50, description: '50次入场，12个月内有效', active: true },
  { id: 6, name: '学生月卡', type: 'time', price: 199, duration: '30天', description: '凭学生证购买，30天不限次数', active: false },
];

const typeColors: Record<string, string> = {
  time: 'from-primary-600 to-primary-400',
  count: 'from-accent-500 to-accent-400',
};

export default function MembershipCardsPage() {
  const [cards, setCards] = useState<CardType[]>(mockCards);
  const [showModal, setShowModal] = useState(false);
  const [editCard, setEditCard] = useState<CardType | null>(null);

  const openAdd = () => { setEditCard(null); setShowModal(true); };
  const openEdit = (c: CardType) => { setEditCard(c); setShowModal(true); };

  const toggleActive = (id: number) => {
    setCards(cards.map((c) => c.id === id ? { ...c, active: !c.active } : c));
  };

  const handleSave = (data: {
    name: string;
    type: string;
    price: number;
    duration: string;
    count?: number;
    description: string;
  }) => {
    if (editCard) {
      setCards((prev) => prev.map((c) => c.id === editCard.id ? { ...c, ...data } : c));
    } else {
      const newCard: CardType = {
        id: Date.now(),
        ...data,
        active: true,
      };
      setCards((prev) => [newCard, ...prev]);
    }
    setShowModal(false);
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
                    onClick={() => toggleActive(card.id)}
                    className={`relative w-10 h-5 rounded-full transition-colors ${card.active ? 'bg-primary-500' : 'bg-gray-300'}`}
                  >
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${card.active ? 'left-5' : 'left-0.5'}`} />
                  </button>
                </div>
              </div>

              <div className="mb-3">
                <span className="text-2xl font-bold text-primary-600">¥{card.price}</span>
                <span className="text-sm text-gray-400 ml-1">
                  /{card.type === 'time' ? card.duration : `${card.count}次`}
                </span>
              </div>

              <p className="text-sm text-gray-500 mb-3">{card.description}</p>

              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span className={`px-2 py-0.5 rounded-full ${card.type === 'time' ? 'bg-primary-50 text-primary-600' : 'bg-orange-50 text-accent-600'}`}>
                  {card.type === 'time' ? '时限卡' : '次卡'}
                </span>
                <span>{card.type === 'count' ? `有效期${card.duration}` : ''}</span>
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
  onSave: (data: { name: string; type: string; price: number; duration: string; count?: number; description: string }) => void;
}) {
  const [form, setForm] = useState({
    name: card?.name || '',
    type: card?.type || 'time',
    price: card?.price?.toString() || '',
    duration: card?.duration || '',
    count: card?.count?.toString() || '',
    description: card?.description || '',
  });

  const handleSave = () => {
    if (!form.name.trim() || !form.price) return;
    onSave({
      name: form.name,
      type: form.type,
      price: Number(form.price),
      duration: form.duration,
      count: form.type === 'count' && form.count ? Number(form.count) : undefined,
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
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">价格(元)</label>
            <input value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} type="number" className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{form.type === 'time' ? '时长' : '有效期限'}</label>
            <input value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder={form.type === 'time' ? '如: 30天' : '如: 6个月'} className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
          </div>
          {form.type === 'count' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">次数</label>
              <input value={form.count} onChange={(e) => setForm({ ...form, count: e.target.value })} type="number" className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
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
