import { useState, useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { api } from '@/lib/api';
import {
  LogIn, Dumbbell, Users, DollarSign, TrendingUp,
  TrendingDown, CalendarClock, AlertTriangle
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, ResponsiveContainer, Legend
} from 'recharts';

const memberTrend = [
  { month: '6月', count: 120 }, { month: '7月', count: 135 },
  { month: '8月', count: 148 }, { month: '9月', count: 156 },
  { month: '10月', count: 162 }, { month: '11月', count: 171 },
  { month: '12月', count: 180 }, { month: '1月', count: 195 },
  { month: '2月', count: 188 }, { month: '3月', count: 210 },
  { month: '4月', count: 225 }, { month: '5月', count: 238 },
];

const revenueBreakdown = [
  { name: '会籍收入', value: 58000 },
  { name: '私教收入', value: 32000 },
  { name: '团课收入', value: 15000 },
  { name: '商品收入', value: 8000 },
];

const COLORS = ['#3B82F6', '#F97316', '#10B981', '#8B5CF6'];

const todayTodos = [
  { time: '09:00', label: '私教课 - 张三 (力量训练)', type: 'pt' },
  { time: '10:30', label: '团课 - 瑜伽课 (李教练)', type: 'group' },
  { time: '14:00', label: '私教课 - 王五 (有氧)', type: 'pt' },
  { time: '15:00', label: '会员卡到期提醒 - 赵六', type: 'expire' },
  { time: '16:30', label: '私教课 - 孙七 (康复)', type: 'pt' },
];

function StatCard({ icon, label, value, change, up }: {
  icon: React.ReactNode; label: string; value: string; change: string; up: boolean;
}) {
  return (
    <div className="bg-white rounded-xl p-5 border border-surface-200 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <div className="p-2.5 rounded-lg bg-primary-50 text-primary-600">{icon}</div>
        <span className={`flex items-center gap-1 text-sm font-medium ${up ? 'text-green-500' : 'text-red-500'}`}>
          {up ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {change}
        </span>
      </div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      <p className="text-sm text-gray-500 mt-1">{label}</p>
    </div>
  );
}

function AdminDashboard() {
  const [todayStats, setTodayStats] = useState<{ total: number; normal: number; pt: number; group: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{ total: number; normal: number; pt: number; group: number }>('/check-ins/today-stats')
      .then((data) => setTodayStats(data))
      .catch(() => setTodayStats(null))
      .finally(() => setLoading(false));
  }, []);

  const checkInValue = loading ? '...' : todayStats ? String(todayStats.total) : '--';
  const ptValue = loading ? '...' : todayStats ? String(todayStats.pt) : '24';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<LogIn size={20} />} label="今日签到数" value={checkInValue} change="+12%" up />
        <StatCard icon={<Dumbbell size={20} />} label="今日私教课" value={ptValue} change="+5%" up />
        <StatCard icon={<Users size={20} />} label="本月新会员" value="32" change="+8%" up />
        <StatCard icon={<DollarSign size={20} />} label="本月收入" value="¥113,000" change="-3%" up={false} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-5 border border-surface-200">
          <h3 className="text-base font-semibold text-gray-800 mb-4">会员趋势（近12月）</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={memberTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94A3B8" />
              <YAxis tick={{ fontSize: 12 }} stroke="#94A3B8" />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#3B82F6" strokeWidth={2} dot={{ fill: '#3B82F6', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-5 border border-surface-200">
          <h3 className="text-base font-semibold text-gray-800 mb-4">收入构成</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={revenueBreakdown} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {revenueBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip formatter={(v: number) => `¥${v.toLocaleString()}`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl p-5 border border-surface-200">
        <h3 className="text-base font-semibold text-gray-800 mb-4">今日待办</h3>
        <div className="space-y-3">
          {todayTodos.map((t, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-lg hover:bg-surface-50 transition">
              <span className="text-sm font-mono text-primary-600 bg-primary-50 px-2 py-0.5 rounded">{t.time}</span>
              <span className="flex-1 text-sm text-gray-700">{t.label}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                t.type === 'pt' ? 'bg-orange-50 text-accent-600' :
                t.type === 'group' ? 'bg-green-50 text-green-600' :
                'bg-red-50 text-red-500'
              }`}>
                {t.type === 'pt' ? '私教' : t.type === 'group' ? '团课' : '到期'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TrainerDashboard() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard icon={<Dumbbell size={20} />} label="今日排课" value="5" change="+1" up />
        <StatCard icon={<CalendarClock size={20} />} label="本月消课" value="48" change="+15%" up />
      </div>
      <div className="bg-white rounded-xl p-5 border border-surface-200">
        <h3 className="text-base font-semibold text-gray-800 mb-4">今日排课</h3>
        <div className="space-y-3">
          {[
            { time: '09:00-10:00', name: '张三', course: '力量训练' },
            { time: '10:30-11:30', name: '王五', course: '有氧减脂' },
            { time: '14:00-15:00', name: '孙七', course: '康复训练' },
            { time: '16:00-17:00', name: '周八', course: '核心训练' },
            { time: '17:30-18:30', name: '吴九', course: '拉伸放松' },
          ].map((t, i) => (
            <div key={i} className="flex items-center gap-4 p-3 rounded-lg hover:bg-surface-50 transition">
              <span className="text-sm font-mono text-primary-600 bg-primary-50 px-2 py-1 rounded">{t.time}</span>
              <span className="text-sm font-medium text-gray-700">{t.name}</span>
              <span className="text-sm text-gray-500">{t.course}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-white rounded-xl p-5 border border-surface-200">
        <h3 className="text-base font-semibold text-gray-800 mb-4">待完成课程</h3>
        <p className="text-gray-500 text-sm">本周还有 <span className="text-primary-600 font-bold">12</span> 节私教课待完成</p>
      </div>
    </div>
  );
}

function ConsultantDashboard() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={<LogIn size={20} />} label="今日签到" value="45" change="+10%" up />
        <StatCard icon={<Users size={20} />} label="新注册会员" value="8" change="+2" up />
        <StatCard icon={<AlertTriangle size={20} />} label="即将到期" value="15" change="-5%" up={false} />
      </div>
      <div className="bg-white rounded-xl p-5 border border-surface-200">
        <h3 className="text-base font-semibold text-gray-800 mb-4">即将到期会员</h3>
        <div className="space-y-3">
          {['赵六 (3天后到期)', '钱十 (5天后到期)', '孙十一 (7天后到期)'].map((m, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-lg hover:bg-surface-50 transition">
              <span className="text-sm text-gray-700">{m}</span>
              <button className="text-xs px-3 py-1 bg-primary-50 text-primary-600 rounded-lg hover:bg-primary-100">提醒续费</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MemberDashboard() {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-5 border border-surface-200">
        <h3 className="text-base font-semibold text-gray-800 mb-3">我的会员卡</h3>
        <div className="bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-xl p-5">
          <p className="text-sm opacity-80">年卡会员</p>
          <p className="text-xl font-bold mt-1">有效期至 2026-12-31</p>
          <p className="text-sm mt-2 opacity-80">剩余 <span className="font-bold text-white">207</span> 天</p>
        </div>
      </div>
      <div className="bg-white rounded-xl p-5 border border-surface-200">
        <h3 className="text-base font-semibold text-gray-800 mb-3">近期预约</h3>
        <div className="space-y-3">
          {[
            { date: '06-09 09:00', label: '私教课 - 力量训练', trainer: '李教练' },
            { date: '06-10 10:00', label: '团课 - 瑜伽', trainer: '王教练' },
          ].map((a, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-lg hover:bg-surface-50">
              <div>
                <p className="text-sm font-medium text-gray-700">{a.label}</p>
                <p className="text-xs text-gray-400">{a.date} · {a.trainer}</p>
              </div>
              <span className="text-xs px-2 py-0.5 bg-green-50 text-green-600 rounded-full">待上课</span>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-white rounded-xl p-5 border border-surface-200">
        <h3 className="text-base font-semibold text-gray-800 mb-3">体测数据概览</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: '体重', value: '72.5kg' },
            { label: '体脂率', value: '18.3%' },
            { label: '肌肉量', value: '35.2kg' },
            { label: 'BMI', value: '22.8' },
          ].map((d, i) => (
            <div key={i} className="text-center p-3 bg-surface-50 rounded-lg">
              <p className="text-lg font-bold text-primary-600">{d.value}</p>
              <p className="text-xs text-gray-500">{d.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const role = useAuthStore((s) => s.user?.role || 'member');

  return (
    <div>
      {role === 'admin' || role === 'manager' ? <AdminDashboard /> :
       role === 'trainer' ? <TrainerDashboard /> :
       role === 'consultant' ? <ConsultantDashboard /> :
       <MemberDashboard />}
    </div>
  );
}
