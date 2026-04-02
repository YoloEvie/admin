
import React from 'react';
import { Menu, User, ChevronDown } from 'lucide-react';

interface HeaderProps {
  onToggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 z-10 shadow-sm">
      <div className="flex items-center">
        <button 
          onClick={onToggleSidebar}
          className="p-1 hover:bg-gray-100 rounded-md transition-colors mr-4"
        >
          <Menu size={20} className="text-gray-600" />
        </button>
      </div>

      <div className="flex items-center gap-4">
        {/* Language/Site Selector */}
        <div className="flex items-center border border-gray-300 rounded px-2 py-1 text-sm text-gray-600 cursor-pointer hover:border-blue-400">
          <span>全球站</span>
          <ChevronDown size={14} className="ml-1" />
        </div>

        {/* User Profile */}
        <div className="flex items-center cursor-pointer group">
          <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 overflow-hidden">
            <User size={20} />
          </div>
          <span className="ml-2 text-sm text-gray-700 font-medium group-hover:text-blue-600 transition-colors">超级管理员yh</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
