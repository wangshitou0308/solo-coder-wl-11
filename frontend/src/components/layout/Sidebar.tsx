import { NavLink } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import {
  LayoutDashboard, Users, CreditCard, LogIn, Calendar,
  CalendarClock, Dumbbell, ClipboardList, AlertTriangle,
  DollarSign, Package, Settings, LogOut, X
} from 'lucide-react';

interface MenuItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  roles: string[];
}

const menus: MenuItem[] = [
  { label: '仪表盘', path: '/dashboard', icon: <LayoutDashboard size={20} />, roles: ['admin', 'manager', 'trainer', 'consultant', 'member'] },
  { label: '会员管理', path: '/members', icon: <Users size={20} />, roles: ['admin', 'manager', 'consultant'] },
  { label: '会员卡种', path: '/membership-cards', icon: <CreditCard size={20} />, roles: ['admin', 'manager', 'consultant'] },
  { label: '签到入场', path: '/check-in', icon: <LogIn size={20} />, roles: ['admin', 'manager', 'consultant'] },
  { label: '教练排班', path: '/trainers', icon: <Calendar size={20} />, roles: ['admin', 'manager'] },
  { label: '私教排课', path: '/pt-schedule', icon: <CalendarClock size={20} />, roles: ['admin', 'manager', 'trainer'] },
  { label: '私教预约', path: '/pt-book', icon: <Dumbbell size={20} />, roles: ['member'] },
  { label: '团课管理', path: '/group-classes', icon: <ClipboardList size={20} />, roles: ['admin', 'manager', 'trainer'] },
  { label: '体测看板', path: '/body-test/0', icon: <ClipboardList size={20} />, roles: ['admin', 'manager', 'trainer', 'member'] },
  { label: '预警通知', path: '/notifications', icon: <AlertTriangle size={20} />, roles: ['admin', 'manager', 'member'] },
  { label: '财务报表', path: '/finance', icon: <DollarSign size={20} />, roles: ['admin', 'manager'] },
  { label: '库存管理', path: '/inventory', icon: <Package size={20} />, roles: ['admin', 'manager'] },
  { label: '系统设置', path: '/settings', icon: <Settings size={20} />, roles: ['admin'] },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { user, logout } = useAuthStore();
  const role = user?.role || '';

  const filteredMenus = menus.filter((m) => m.roles.includes(role));

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={onClose} />
      )}
      <aside className={`
        fixed top-0 left-0 z-50 h-full w-60 bg-white border-r border-surface-200
        flex flex-col transition-transform duration-300
        lg:translate-x-0 lg:static lg:z-auto
        ${open ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center justify-between h-16 px-4 border-b border-surface-200">
          <span className="text-xl font-bold text-primary-600">💪 FitManager Pro</span>
          <button onClick={onClose} className="lg:hidden text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {filteredMenus.map((item) => (
            <NavLink
              key={item.path + item.label}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-600 hover:bg-primary-50 hover:text-primary-600'
                }`
              }
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-surface-200 p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold text-sm">
              {user?.name?.charAt(0) || '?'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">{user?.name || '未登录'}</p>
              <p className="text-xs text-gray-400">{role}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut size={16} />
            退出登录
          </button>
        </div>
      </aside>
    </>
  );
}
