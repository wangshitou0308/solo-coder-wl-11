import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { Eye, EyeOff, Phone, Lock, UserCircle } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const [form, setForm] = useState({ phone: '', password: '', role: 'admin' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.phone.trim()) { setError('请输入手机号'); return; }
    if (!form.password.trim()) { setError('请输入密码'); return; }
    setLoading(true);
    try {
      await login(form.phone, form.password, form.role);
      navigate('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : '登录失败，请检查账号密码');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-primary-700 via-primary-600 to-primary-500">
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center relative overflow-hidden">
        <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 800 600">
          <circle cx="200" cy="150" r="120" fill="white" />
          <rect x="450" y="100" width="60" height="200" rx="10" fill="white" />
          <rect x="550" y="200" width="60" height="200" rx="10" fill="white" />
          <circle cx="150" cy="450" r="80" fill="white" />
          <rect x="350" y="380" width="120" height="20" rx="5" fill="white" transform="rotate(-45 350 380)" />
          <rect x="400" y="350" width="120" height="20" rx="5" fill="white" transform="rotate(45 400 350)" />
        </svg>
        <div className="relative z-10 text-center text-white px-12">
          <div className="text-6xl mb-6">💪</div>
          <h2 className="text-3xl font-bold mb-4">FitManager Pro</h2>
          <p className="text-lg text-primary-100">专业健身房会员管理与私教排课系统</p>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <span className="lg:hidden text-4xl">💪</span>
            <h1 className="text-2xl font-bold text-gray-800 mt-2">欢迎登录</h1>
            <p className="text-gray-500 text-sm mt-1">FitManager Pro 管理系统</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">手机号</label>
              <div className="relative">
                <Phone size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="请输入手机号"
                  className="w-full pl-10 pr-4 py-2.5 border border-surface-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">密码</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="请输入密码"
                  className="w-full pl-10 pr-10 py-2.5 border border-surface-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">角色</label>
              <div className="relative">
                <UserCircle size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 border border-surface-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition appearance-none bg-white"
                >
                  <option value="admin">管理员</option>
                  <option value="manager">店长</option>
                  <option value="trainer">教练</option>
                  <option value="consultant">会籍顾问</option>
                  <option value="member">会员</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white font-medium rounded-lg hover:from-primary-700 hover:to-primary-600 focus:ring-4 focus:ring-primary-200 transition disabled:opacity-60"
            >
              {loading ? '登录中...' : '登 录'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-400 mt-6">
            还没有账号？<span className="text-primary-500 cursor-pointer hover:underline">联系会籍顾问注册</span>
          </p>
        </div>
      </div>
    </div>
  );
}
