import React from 'react';
import { 
  Mail, 
  Database, 
  Gift, 
  Search, 
  Image, 
  Edit, 
  LogOut, 
  Menu,
  X,
  Grid,
  Users,
  Settings
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { motion } from 'motion/react';
import { auth } from '../../lib/firebase';
import { signOut } from 'firebase/auth';
import { Link, useNavigate } from 'react-router-dom';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  userRole: 'admin' | 'member';
}

export const Sidebar = ({ activeTab, isOpen, setIsOpen, userRole }: Omit<SidebarProps, 'setActiveTab'>) => {
  const navigate = useNavigate();

  const adminMenuItems = [
    { id: 'templates', name: 'Kelola Template', icon: Grid, path: '/dashboard?tab=templates' },
    { id: 'members', name: 'Kelola Member', icon: Users, path: '/dashboard?tab=members' },
    { id: 'affiliates', name: 'Tracking Affiliate', icon: Search, path: '/dashboard?tab=affiliates' },
  ];

  const memberMenuItems = [
    { id: 'edit', name: 'Edit My Invitation', icon: Edit, path: '/dashboard/edit' },
    { id: 'kirim', name: 'Kirim Undangan', icon: Mail, path: '/dashboard?tab=kirim' },
    { id: 'pesan', name: 'Pesan Undangan', icon: Settings, path: '/dashboard?tab=pesan' },
    { id: 'rsvp', name: 'Data RSVP', icon: Database, path: '/dashboard?tab=rsvp' },
    { id: 'gift', name: 'Gift Data', icon: Gift, path: '/dashboard?tab=gift' },
    { id: 'compress', name: 'Compress Photo', icon: Image, path: '/dashboard?tab=compress' },
  ];

  const menuItems = userRole === 'admin' ? adminMenuItems : memberMenuItems;

  const handleLogout = async () => {
    try {
      await signOut(auth);
      localStorage.removeItem('dummy_user');
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={cn(
        "fixed top-0 left-0 bottom-0 w-72 bg-[#1A1A1A] border-r border-white/5 z-50 transition-transform duration-300 lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-8">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 bg-[#FFD700] rounded-xl flex items-center justify-center p-2 shrink-0">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full text-[#0A0A0A]">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="currentColor"/>
                <path d="M12 18l-1-1c-3-3-5-5-5-8 0-2 1.5-3.5 3.5-3.5 1.5 0 3 1 3.5 2.5.5-1.5 2-2.5 3.5-2.5 2 0 3.5 1.5 3.5 3.5 0 3-2 5-5 8l-1 1z" stroke="#0A0A0A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="text-xl font-bold tracking-tight text-white">IkatJanji</span>
          </div>

          <nav className="space-y-2">
            {menuItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <Link
                  key={item.id}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "w-full flex items-center gap-4 px-4 py-4 rounded-xl transition-all group relative overflow-hidden",
                    isActive 
                      ? "bg-[#FFD700]/10 text-[#FFD700]" 
                      : "text-white/60 hover:bg-white/5 hover:text-white"
                  )}
                >
                  {isActive && (
                    <motion.div 
                      layoutId="active-indicator"
                      className="absolute left-0 top-0 bottom-0 w-1 bg-[#FFD700] rounded-r-full"
                    />
                  )}
                  <item.icon size={20} className={cn(
                    "transition-colors",
                    isActive ? "text-[#FFD700]" : "group-hover:text-white"
                  )} />
                  <span className="font-medium text-sm">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="absolute bottom-8 left-8 right-8">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-4 px-4 py-4 rounded-xl text-red-400 hover:bg-red-400/10 transition-all"
          >
            <LogOut size={20} />
            <span className="font-medium text-sm">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};
