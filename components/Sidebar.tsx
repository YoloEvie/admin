
import React from 'react';
import { 
  Home, 
  Settings, 
  Users, 
  FileText, 
  Gift, 
  Palette, 
  LayoutGrid, 
  Cpu, 
  ShoppingBag,
  CreditCard,
  ClipboardList,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { ViewType } from '../App';

interface SidebarProps {
  collapsed: boolean;
  activeView: ViewType;
  onNavigate: (view: ViewType) => void;
}

type MenuChild = { id: string; title: string; view?: ViewType };

type MenuItem =
  | {
      id: string;
      title: string;
      icon: React.ReactNode;
      view: ViewType;
      hasSub?: false;
      children?: undefined;
      isExpanded?: undefined;
    }
  | {
      id: string;
      title: string;
      icon: React.ReactNode;
      hasSub: true;
      isExpanded?: boolean;
      children?: MenuChild[];
      view?: undefined;
    };

const Sidebar: React.FC<SidebarProps> = ({ collapsed, activeView, onNavigate }) => {
  const menuItems: MenuItem[] = [
    { id: 'home', title: '首页', icon: <Home size={18} />, hasSub: true },
    { id: 'platform', title: '平台配置', icon: <Settings size={18} />, hasSub: true },
    { id: 'users', title: '用户中心', icon: <Users size={18} />, hasSub: true },
    { id: 'posts', title: '帖子中心', icon: <FileText size={18} />, hasSub: true },
    { id: 'marketing', title: '营销中心', icon: <Gift size={18} />, hasSub: true },
    { id: 'works', title: '作品中心', icon: <Palette size={18} />, hasSub: true },
    { id: 'apps', title: '应用中心', icon: <LayoutGrid size={18} />, hasSub: true },
    { id: 'compute', title: '算力中心', icon: <Cpu size={18} />, hasSub: true },
    {
      id: 'products',
      title: '商品系统',
      icon: <ShoppingBag size={18} />,
      hasSub: true,
      isExpanded: true,
      children: [
        { id: 'p-manage', title: '商品管理', view: 'list' },
        { id: 'p-inventory', title: '库存列表', view: 'inventory' },
        { id: 'p-category', title: '商品分类' },
        { id: 'p-eval', title: '商品评价' },
        { id: 'p-report', title: '评价举报管理' },
        { id: 'p-settings', title: '商品设置', view: 'productSettings' },
        { id: 'p-collection', title: '商品合集' },
      ],
    },
    { id: 'orders', title: '订单中心', icon: <ClipboardList size={18} />, hasSub: true },
    { id: 'cashier', title: '收银台配置', icon: <CreditCard size={18} />, view: 'cashier' },
  ];

  return (
    <div className={`h-full bg-[#001529] text-gray-300 flex flex-col transition-all duration-300 ${collapsed ? 'w-20' : 'w-60'}`}>
      {/* Logo */}
      <div className="h-16 flex items-center justify-center border-b border-gray-800">
        <span className="text-white text-xl font-bold tracking-wider">
          {collapsed ? 'S' : 'Seame系统'}
        </span>
      </div>

      {/* Menu */}
      <div className="flex-1 overflow-y-auto py-4 scrollbar-hide">
        {menuItems.map((item) => {
          const isTopNav = 'view' in item && item.view !== undefined;
          const isActiveTop = isTopNav && activeView === item.view;

          return (
            <div key={item.id} className="mb-1">
              <div
                role={isTopNav ? 'button' : undefined}
                tabIndex={isTopNav ? 0 : undefined}
                onClick={() => {
                  if (isTopNav) onNavigate(item.view);
                }}
                onKeyDown={(e) => {
                  if (isTopNav && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onNavigate(item.view);
                  }
                }}
                className={`flex items-center px-4 py-3 transition-colors ${
                  isTopNav
                    ? `cursor-pointer hover:text-white ${isActiveTop ? 'bg-[#1890ff] text-white' : 'text-gray-300 hover:bg-white/5'}`
                    : `cursor-pointer hover:text-white ${item.id === 'products' ? 'text-white' : 'text-gray-300'}`
                }`}
              >
                <div className="mr-3 shrink-0">{item.icon}</div>
                {!collapsed && (
                  <>
                    <span className="flex-1 text-[14px]">{item.title}</span>
                    {item.hasSub && (item.isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />)}
                  </>
                )}
              </div>

              {!collapsed && item.hasSub && item.children && item.isExpanded && (
                <div className="bg-[#000c17]">
                  {item.children.map((child) => (
                    <div
                      key={child.id}
                      onClick={() => child.view && onNavigate(child.view)}
                      className={`pl-12 pr-4 py-2.5 cursor-pointer text-[13px] hover:text-white transition-colors ${
                        child.view === activeView ||
                        (child.view === 'list' && (activeView === 'create' || activeView === 'edit')) ||
                        (child.view === 'productSettings' && activeView === 'metafields')
                          ? 'bg-[#1890ff] text-white'
                          : 'hover:bg-gray-800'
                      }`}
                    >
                      {child.title}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Sidebar;
