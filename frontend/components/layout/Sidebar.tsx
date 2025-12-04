'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  FileText, 
  Settings, 
  LogOut,
} from 'lucide-react';

interface SidebarProps {
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onLogout }) => {
  const pathname = usePathname();

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/presentations', label: 'Presentations', icon: FileText },
    { href: '/dashboard/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="hidden lg:flex fixed left-0 top-0 h-screen w-64 bg-neutral-950 border-r border-neutral-800 flex-col z-40">
      {/* Logo - Modern minimal design */}
      <div className="p-6 border-b border-neutral-800">
        <Link href="/dashboard" className="flex items-center space-x-3 group">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-500 to-accent-500 rounded-lg blur-sm opacity-50 group-hover:opacity-75 transition-opacity"></div>
            <div className="relative h-10 w-10 rounded-lg bg-gradient-to-br from-brand-600 to-accent-500 flex items-center justify-center shadow-lg">
              <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M3 9h18M9 3v18" />
                <circle cx="7" cy="7" r="1" fill="currentColor" />
                <circle cx="17" cy="7" r="1" fill="currentColor" />
                <circle cx="17" cy="17" r="1" fill="currentColor" />
              </svg>
            </div>
          </div>
          <div>
            <span className="text-lg font-semibold text-white tracking-tight">
              Presentate
            </span>
            <p className="text-xs text-neutral-400">AI Presentations</p>
          </div>
        </Link>
      </div>

      {/* Navigation - Modern style */}
      <nav className="flex-1 p-3 space-y-1 mt-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                className={cn(
                  'flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all relative group',
                  isActive
                    ? 'bg-neutral-800 text-white shadow-lg shadow-brand-500/20'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-800/50'
                )}
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-brand-500 to-accent-500 rounded-r-full"
                    initial={false}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                )}
                <Icon className={cn(
                  'h-5 w-5 relative z-10',
                  isActive && 'text-brand-400'
                )} />
                <span className={cn(
                  'font-medium text-sm relative z-10',
                  isActive && 'text-white'
                )}>{item.label}</span>
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Logout - Modern style */}
      <div className="p-3 border-t border-neutral-800">
        <button
          onClick={onLogout}
          className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800/50 transition-all group"
        >
          <LogOut className="h-5 w-5 group-hover:rotate-12 transition-transform" />
          <span className="font-medium text-sm">Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

