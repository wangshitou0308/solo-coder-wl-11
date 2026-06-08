import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const routeTitles: Record<string, string> = {
  '/dashboard': '仪表盘',
  '/members': '会员管理',
  '/membership-cards': '会员卡种',
  '/check-in': '签到入场',
  '/trainers': '教练排班',
  '/pt-schedule': '私教排课',
  '/pt-book': '私教预约',
  '/group-classes': '团课管理',
  '/notifications': '预警通知',
  '/finance': '财务报表',
  '/inventory': '库存管理',
  '/settings': '系统设置',
};

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const baseRoute = '/' + location.pathname.split('/').filter(Boolean)[0];
  const title = routeTitles[baseRoute] || (location.pathname.includes('/body-test') ? '体测看板' : '页面');

  return (
    <div className="flex h-screen overflow-hidden bg-surface-50">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header title={title} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 bg-surface-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
