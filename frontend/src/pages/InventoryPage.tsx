import { useState } from 'react';
import { Package, AlertTriangle, Plus, X } from 'lucide-react';

interface InventoryItem {
  id: number;
  name: string;
  category: string;
  stock: number;
  unit: string;
  minStock: number;
  price: number;
}

const mockItems: InventoryItem[] = [
  { id: 1, name: '蛋白粉(桶)', category: '营养品', stock: 45, unit: '桶', minStock: 10, price: 299 },
  { id: 2, name: '运动毛巾', category: '装备', stock: 3, unit: '条', minStock: 20, price: 25 },
  { id: 3, name: '矿泉水(箱)', category: '饮品', stock: 80, unit: '箱', minStock: 15, price: 24 },
  { id: 4, name: '健身手套', category: '装备', stock: 28, unit: '双', minStock: 10, price: 49 },
  { id: 5, name: 'BCAA(瓶)', category: '营养品', stock: 8, unit: '瓶', minStock: 15, price: 159 },
  { id: 6, name: '瑜伽垫', category: '装备', stock: 15, unit: '个', minStock: 5, price: 89 },
];

export default function InventoryPage() {
  const [showModal, setShowModal] = useState(false);
  const [catFilter, setCatFilter] = useState('');

  const filtered = mockItems.filter((i) => !catFilter || i.category === catFilter);
  const lowStock = filtered.filter((i) => i.stock <= i.minStock);

  return (
    <div className="space-y-6">
      {lowStock.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle size={20} className="text-yellow-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-yellow-800">库存预警</p>
            <p className="text-sm text-yellow-600">{lowStock.map((i) => i.name).join('、')} 库存不足，请及时补货。</p>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-3 py-2 border border-surface-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500 outline-none"
        >
          <option value="">全部分类</option>
          <option value="营养品">营养品</option>
          <option value="装备">装备</option>
          <option value="饮品">饮品</option>
        </select>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700">
          <Plus size={16} /> 新增商品
        </button>
      </div>

      <div className="bg-white rounded-xl border border-surface-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 text-left font-medium">商品名称</th>
                <th className="px-4 py-3 text-left font-medium">分类</th>
                <th className="px-4 py-3 text-left font-medium">库存</th>
                <th className="px-4 py-3 text-left font-medium">单价</th>
                <th className="px-4 py-3 text-left font-medium">状态</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-surface-50 transition">
                  <td className="px-4 py-3 flex items-center gap-2">
                    <Package size={14} className="text-gray-400" />
                    <span className="font-medium text-gray-800">{item.name}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{item.category}</td>
                  <td className="px-4 py-3">
                    <span className={item.stock <= item.minStock ? 'text-red-500 font-medium' : 'text-gray-700'}>
                      {item.stock} {item.unit}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">¥{item.price}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      item.stock <= item.minStock ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-600'
                    }`}>
                      {item.stock <= item.minStock ? '库存不足' : '正常'}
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
              <h3 className="text-lg font-semibold text-gray-800">新增商品</h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">商品名称</label>
                <input className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">分类</label>
                <select className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500 outline-none">
                  <option>营养品</option><option>装备</option><option>饮品</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">库存</label>
                  <input type="number" className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">单位</label>
                  <input className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">单价</label>
                  <input type="number" className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">最低库存</label>
                  <input type="number" className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-surface-200">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-gray-600 border border-surface-200 rounded-lg hover:bg-surface-50">取消</button>
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700">保存</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
