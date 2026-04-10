import React, { useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import KirimUndangan from './KirimUndangan';
import PesanUndangan from './PesanUndangan';
import { TemplateCatalog } from './TemplateCatalog';
import { EditInvitation } from './EditInvitation';
import DataRSVP from './DataRSVP';
import GiftData from './GiftData';
import TrackingInvitation from './TrackingInvitation';
import { TrackingAffiliate } from './TrackingAffiliate';
import CompressPhoto from './CompressPhoto';
import { ManageMembers } from './ManageMembers';
import { ManageTemplates } from './ManageTemplates';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import { Menu, Bell, User, CheckCircle2, Settings } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { auth, db } from '../../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useNavigate, useSearchParams } from 'react-router-dom';

export const Dashboard = () => {
  const [searchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'kirim';
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [showTemplateSuccess, setShowTemplateSuccess] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        try {
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            setUser({ ...currentUser, ...userData });
          } else {
            setUser(currentUser);
          }
        } catch (err) {
          console.error('Error fetching user data:', err);
          setUser(currentUser);
        }
        setIsAuthReady(true);
      } else {
        const dummyUser = localStorage.getItem('dummy_user');
        if (dummyUser) {
          setUser(JSON.parse(dummyUser));
          setIsAuthReady(true);
        } else {
          navigate('/login');
          setIsAuthReady(true);
        }
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  const handleSelectTemplate = (id: string) => {
    setSelectedTemplate(id);
    setShowTemplateSuccess(true);
    setTimeout(() => {
      setShowTemplateSuccess(false);
      navigate('/dashboard/edit', { state: { templateId: id } });
    }, 1500);
  };

  if (!isAuthReady) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#FFD700]/20 border-t-[#FFD700] rounded-full animate-spin" />
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'members':
        return <ManageMembers />;
      case 'affiliates':
        return <TrackingAffiliate />;
      case 'kirim':
        return <KirimUndangan />;
      case 'pesan':
        return <PesanUndangan />;
      case 'templates':
        return user?.role === 'admin' ? <ManageTemplates /> : <TemplateCatalog onSelect={handleSelectTemplate} assignedTemplateId={user?.templateId} />;
      case 'edit':
        return <EditInvitation templateId={selectedTemplate} />;
      case 'rsvp':
        return <DataRSVP />;
      case 'gift':
        return <GiftData />;
      case 'tracking':
        return <TrackingInvitation />;
      case 'compress':
        return <CompressPhoto />;
      default:
        return (
          <div className="h-[calc(100vh-200px)] flex flex-col items-center justify-center text-white/20">
            <h2 className="text-2xl font-bold mb-2">{activeTab.toUpperCase()}</h2>
            <p className="text-sm">Halaman ini sedang dalam pengembangan</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      <Sidebar 
        activeTab={activeTab} 
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        userRole={user?.role || 'member'}
      />

      <main className="lg:ml-72 min-h-screen transition-all duration-300">
        {/* Header */}
        <header className="h-20 border-b border-white/5 bg-[#0A0A0A]/80 backdrop-blur-md sticky top-0 z-30 px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/60 hover:text-white transition-all"
            >
              <Menu size={20} />
            </button>
            {user?.role === 'admin' ? (
              <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-red-500/10 border border-red-500/20 rounded-lg">
                <Settings size={14} className="text-red-500" />
                <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest">Admin Mode</span>
              </div>
            ) : (
              <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-[#FFD700]/10 border border-[#FFD700]/20 rounded-lg">
                <CheckCircle2 size={14} className="text-[#FFD700]" />
                <span className="text-[10px] font-bold text-[#FFD700] uppercase tracking-widest">Member Mode</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            <button className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/60 hover:text-white transition-all relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-[#FFD700] rounded-full border-2 border-[#0A0A0A]" />
            </button>
            <div className="h-10 w-px bg-white/5 mx-2" />
            <div className="flex items-center gap-3 pl-2 group cursor-pointer">
              <div className="text-right hidden sm:block">
                <div className="text-sm font-bold group-hover:text-[#FFD700] transition-colors">{user?.displayName || 'User'}</div>
                <div className="text-[10px] text-white/40 uppercase tracking-widest">
                  {user?.role === 'admin' ? 'Super Admin' : `${user?.package || 'Premium'} Member`}
                </div>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FFD700] to-[#FFA500] p-0.5">
                <div className="w-full h-full rounded-full bg-[#0A0A0A] flex items-center justify-center overflow-hidden">
                  {user?.photoURL ? (
                    <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <User size={20} className="text-[#FFD700]" />
                  )}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className={cn(activeTab === 'edit' ? "p-0" : "p-8")}>
          <ErrorBoundary>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className={cn(activeTab === 'edit' ? "h-[calc(100vh-80px)]" : "")}
              >
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </ErrorBoundary>
        </div>

        {/* Success Toast */}
        <AnimatePresence>
          {showTemplateSuccess && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="fixed bottom-8 right-8 bg-[#FFD700] text-[#0A0A0A] px-6 py-4 rounded-xl font-bold shadow-2xl flex items-center gap-3 z-50"
            >
              <CheckCircle2 size={20} />
              Template berhasil dipilih!
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};
