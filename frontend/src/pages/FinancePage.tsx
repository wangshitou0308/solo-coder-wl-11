import { DollarSign, TrendingUp } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, ResponsiveContainer, Legend
} from 'recharts';

const monthlyRevenue = [
  { month: '1月', amount: 98000 }, { month: '2月', amount: 85000 },
  { month: '3月', amount: 102000 }, { month: '4月', amount: 110000 },
  { month: '5月', amount: 113000 }, { month: '6月', amount: 105000 },
];

const categoryBreakdown = [
  { name: '会籍收入', value: 58000 },
  { name: '私教收入', value: 32000 },
  { name: '团课收入', value: 15000 },
  { name: '商品收入', value: 8000 },
];

const COLORS = ['#3B82F6', '#F97316', '#10B981', '#8B5CF6'];

export default function FinancePage() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-5 border border-surface-200">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign size={18} className="text-primary-600" />
            <span className="text-sm text-gray-500">本月收入</span>
          </div>
          <p className="text-2xl font-bold text-gray-800">¥113,000</p>
          <span className="flex items-center gap-1 text-sm text-green-500 mt-1">
            <TrendingUp size={14} /> +8.5%
          </span>
        </div>
        <div className="bg-white rounded-xl p-5 border border-surface-200">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign size={18} className="text-accent-500" />
            <span className="text-sm text-gray-500">本月支出</span>
          </div>
          <p className="text-2xl font-bold text-gray-800">¥45,000</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-surface-200">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign size={18} className="text-green-500" />
            <span className="text-sm text-gray-500">本月利润</span>
          </div>
          <p className="text-2xl font-bold text-gray-800">¥68,000</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-5 border border-surface-200">
          <h3 className="text-base font-semibold text-gray-800 mb-4">月度收入趋势</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={monthlyRevenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94A3B8" />
              <YAxis tick={{ fontSize: 12 }} stroke="#94A3B8" />
              <Tooltip formatter={(v: number) => `¥${v.toLocaleString()}`} />
              <Bar dataKey="amount" fill="#3B82F6" radius={[4, 4, 0, 0]} name="收入" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-5 border border-surface-200">
          <h3 className="text-base font-semibold text-gray-800 mb-4">收入分类</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={categoryBreakdown} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {categoryBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip formatter={(v: number) => `¥${v.toLocaleString()}`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
