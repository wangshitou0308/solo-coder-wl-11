import { useParams } from 'react-router-dom';
import { User } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  BarChart, Bar, ResponsiveContainer, Legend
} from 'recharts';

const trendData = [
  { date: '01/15', weight: 75, bodyFat: 22, muscle: 33, chest: 95, waist: 82, hip: 98, arm: 32 },
  { date: '02/20', weight: 74, bodyFat: 21, muscle: 33.5, chest: 96, waist: 81, hip: 98, arm: 32.5 },
  { date: '03/18', weight: 73, bodyFat: 20, muscle: 34, chest: 96, waist: 79, hip: 97, arm: 33 },
  { date: '04/22', weight: 72.5, bodyFat: 19, muscle: 34.5, chest: 97, waist: 78, hip: 97, arm: 33.5 },
  { date: '05/20', weight: 72, bodyFat: 18.3, muscle: 35.2, chest: 98, waist: 77, hip: 96, arm: 34 },
];

const radarData = (() => {
  const last = trendData[trendData.length - 1];
  return [
    { name: '胸围', value: last.chest },
    { name: '腰围', value: last.waist },
    { name: '臀围', value: last.hip },
    { name: '臂围', value: last.arm },
  ];
})();

const coachNotes = [
  { date: '2026-05-20', note: '核心力量明显提升，下阶段增加负重训练，腰围持续减小，继续保持。' },
  { date: '2026-04-22', note: '有氧+力量结合效果好，建议每周3次私教+2次自主训练。' },
  { date: '2026-03-18', note: '体脂下降明显，肌肉量稳步增长，训练方案有效。' },
];

export default function BodyTestPage() {
  const { memberId } = useParams();

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-5 border border-surface-200 flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center text-primary-600">
          <User size={24} />
        </div>
        <div>
          <p className="font-semibold text-gray-800">会员 #{memberId}</p>
          <p className="text-sm text-gray-500">最近体测: 2026-05-20</p>
        </div>
        <div className="ml-auto grid grid-cols-4 gap-4 text-center">
          {[
            { label: '体重', value: '72kg' },
            { label: '体脂', value: '18.3%' },
            { label: '肌肉', value: '35.2kg' },
            { label: 'BMI', value: '22.8' },
          ].map((d, i) => (
            <div key={i} className="px-4 py-2 bg-surface-50 rounded-lg">
              <p className="text-lg font-bold text-primary-600">{d.value}</p>
              <p className="text-xs text-gray-500">{d.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl p-5 border border-surface-200">
        <h3 className="text-base font-semibold text-gray-800 mb-4">体重 & 体脂趋势</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#94A3B8" />
            <YAxis yAxisId="weight" tick={{ fontSize: 12 }} stroke="#3B82F6" />
            <YAxis yAxisId="fat" orientation="right" tick={{ fontSize: 12 }} stroke="#F97316" />
            <Tooltip />
            <Legend />
            <Line yAxisId="weight" type="monotone" dataKey="weight" stroke="#3B82F6" strokeWidth={2} name="体重(kg)" dot={{ r: 4 }} />
            <Line yAxisId="fat" type="monotone" dataKey="bodyFat" stroke="#F97316" strokeWidth={2} name="体脂(%)" dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-5 border border-surface-200">
          <h3 className="text-base font-semibold text-gray-800 mb-4">围度雷达图</h3>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#E2E8F0" />
              <PolarAngleAxis dataKey="name" tick={{ fontSize: 12 }} />
              <PolarRadiusAxis tick={{ fontSize: 10 }} />
              <Radar dataKey="value" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.2} name="围度(cm)" />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-5 border border-surface-200">
          <h3 className="text-base font-semibold text-gray-800 mb-4">肌肉量变化</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#94A3B8" />
              <YAxis tick={{ fontSize: 12 }} stroke="#94A3B8" />
              <Tooltip />
              <Legend />
              <Bar dataKey="muscle" fill="#10B981" radius={[4, 4, 0, 0]} name="肌肉量(kg)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl p-5 border border-surface-200">
        <h3 className="text-base font-semibold text-gray-800 mb-4">体测记录时间线</h3>
        <div className="relative pl-6 border-l-2 border-primary-200 space-y-6">
          {trendData.map((d, i) => (
            <div key={i} className="relative">
              <div className="absolute -left-7 w-3 h-3 rounded-full bg-primary-500 border-2 border-white" />
              <p className="text-sm font-medium text-gray-700">{d.date}</p>
              <p className="text-xs text-gray-500 mt-1">
                体重 {d.weight}kg · 体脂 {d.bodyFat}% · 肌肉 {d.muscle}kg
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl p-5 border border-surface-200">
        <h3 className="text-base font-semibold text-gray-800 mb-4">教练备注</h3>
        <div className="space-y-3">
          {coachNotes.map((n, i) => (
            <div key={i} className="p-3 rounded-lg bg-surface-50">
              <p className="text-xs text-gray-400 mb-1">{n.date}</p>
              <p className="text-sm text-gray-700">{n.note}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
