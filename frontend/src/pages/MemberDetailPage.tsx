import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Plus } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  BarChart, Bar, ResponsiveContainer, Legend
} from 'recharts';

const bodyTestData = [
  { date: '01/15', weight: 75, bodyFat: 22, muscle: 33, chest: 95, waist: 82, hip: 98, arm: 32 },
  { date: '02/20', weight: 74, bodyFat: 21, muscle: 33.5, chest: 96, waist: 81, hip: 98, arm: 32.5 },
  { date: '03/18', weight: 73, bodyFat: 20, muscle: 34, chest: 96, waist: 79, hip: 97, arm: 33 },
  { date: '04/22', weight: 72.5, bodyFat: 19, muscle: 34.5, chest: 97, waist: 78, hip: 97, arm: 33.5 },
  { date: '05/20', weight: 72, bodyFat: 18.3, muscle: 35.2, chest: 98, waist: 77, hip: 96, arm: 34 },
];

const tabs = ['基本信息', '体测数据', '会员卡', '签到记录'];

export default function MemberDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [showBodyModal, setShowBodyModal] = useState(false);

  const radarData = bodyTestData.length > 0
    ? ['胸围', '腰围', '臀围', '臂围'].map((name) => {
        const last = bodyTestData[bodyTestData.length - 1];
        const key = name === '胸围' ? 'chest' : name === '腰围' ? 'waist' : name === '臀围' ? 'hip' : 'arm';
        return { name, value: (last as unknown as Record<string, number>)[key] };
      })
    : [];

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
          {activeTab === 0 && <BasicInfoTab />}
          {activeTab === 1 && (
            <div className="space-y-6">
              <div className="flex justify-end">
                <button onClick={() => setShowBodyModal(true)} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700">
                  <Plus size={16} /> 录入体测数据
                </button>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">体重趋势</h4>
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={bodyTestData}>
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
                    <LineChart data={bodyTestData}>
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
                    <BarChart data={bodyTestData}>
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
              <BodyTestHistory />
            </div>
          )}
          {activeTab === 2 && <MemberCardTab />}
          {activeTab === 3 && <CheckInHistory />}
        </div>
      </div>

      {showBodyModal && (
        <BodyTestModal onClose={() => setShowBodyModal(false)} onSave={() => setShowBodyModal(false)} />
      )}
    </div>
  );
}

function BasicInfoTab() {
  const [form, setForm] = useState({ name: '张三', phone: '13800001111', gender: '男', birthday: '1995-06-15', emergency: '张父 13900001111' });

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
          <option>男</option><option>女</option>
        </select>
      </div>
      <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700">
        <Save size={16} /> 保存
      </button>
    </div>
  );
}

function BodyTestHistory() {
  return (
    <div>
      <h4 className="text-sm font-semibold text-gray-700 mb-3">体测记录</h4>
      <div className="space-y-2">
        {bodyTestData.map((d, i) => (
          <div key={i} className="flex items-center gap-4 p-3 rounded-lg bg-surface-50 text-sm">
            <span className="font-medium text-gray-600">{d.date}</span>
            <span>体重: <strong>{d.weight}kg</strong></span>
            <span>体脂: <strong>{d.bodyFat}%</strong></span>
            <span>肌肉: <strong>{d.muscle}kg</strong></span>
          </div>
        ))}
      </div>
    </div>
  );
}

function MemberCardTab() {
  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-xl p-5">
        <p className="text-sm opacity-80">年卡会员</p>
        <p className="text-xl font-bold mt-1">有效期至 2026-12-31</p>
        <p className="text-sm mt-2 opacity-80">剩余 207 天</p>
      </div>
      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-3">历史卡记录</h4>
        <div className="space-y-2">
          {['季卡 (2025-01 ~ 2025-03)', '月卡 (2024-12)'].map((c, i) => (
            <div key={i} className="p-3 rounded-lg bg-surface-50 text-sm text-gray-600">{c}</div>
          ))}
        </div>
      </div>
      <div className="flex gap-3">
        <button className="px-4 py-2 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700">购买新卡</button>
        <button className="px-4 py-2 border border-primary-600 text-primary-600 text-sm rounded-lg hover:bg-primary-50">续费</button>
      </div>
    </div>
  );
}

function CheckInHistory() {
  const records = [
    { date: '2026-06-08 09:15', type: '自主训练' },
    { date: '2026-06-07 10:00', type: '私教课' },
    { date: '2026-06-05 18:30', type: '团课' },
    { date: '2026-06-04 09:00', type: '自主训练' },
  ];
  return (
    <div className="space-y-2">
      {records.map((r, i) => (
        <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-surface-50 text-sm">
          <span className="text-gray-600">{r.date}</span>
          <span className="text-xs px-2 py-0.5 bg-primary-50 text-primary-600 rounded-full">{r.type}</span>
        </div>
      ))}
    </div>
  );
}

function BodyTestModal({ onClose, onSave }: { onClose: () => void; onSave: () => void }) {
  const [form, setForm] = useState({ weight: '', bodyFat: '', muscle: '', chest: '', waist: '', hip: '', arm: '' });

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
        <div className="px-6 py-4 border-b border-surface-200">
          <h3 className="text-lg font-semibold text-gray-800">录入体测数据</h3>
        </div>
        <div className="px-6 py-4 grid grid-cols-2 gap-4">
          {[
            { label: '体重(kg)', key: 'weight' }, { label: '体脂率(%)', key: 'bodyFat' },
            { label: '肌肉量(kg)', key: 'muscle' }, { label: '胸围(cm)', key: 'chest' },
            { label: '腰围(cm)', key: 'waist' }, { label: '臀围(cm)', key: 'hip' },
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
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-surface-200">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-surface-200 rounded-lg hover:bg-surface-50">取消</button>
          <button onClick={onSave} className="px-4 py-2 text-sm text-white bg-primary-600 rounded-lg hover:bg-primary-700">保存</button>
        </div>
      </div>
    </div>
  );
}
