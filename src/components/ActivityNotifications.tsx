import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingCart, Edit3, User } from 'lucide-react';

const activities = [
  { name: 'Andi', action: 'membeli paket Gold', type: 'purchase', time: '5 menit yang lalu' },
  { name: 'Siti', action: 'sedang mengedit template Jawa', type: 'edit', time: 'sudah 12 menit' },
  { name: 'Budi', action: 'checkout paket Premium', type: 'purchase', time: '2 menit yang lalu' },
  { name: 'Laras', action: 'sedang mengatur musik latar', type: 'edit', time: 'sudah 25 menit' },
  { name: 'Rizky', action: 'membeli template Jawa', type: 'purchase', time: '10 menit yang lalu' },
  { name: 'Maya', action: 'sedang mengunggah foto galeri', type: 'edit', time: 'sudah 8 menit' },
  { name: 'Dimas', action: 'checkout paket Gold', type: 'purchase', time: '15 menit yang lalu' },
  { name: 'Putri', action: 'sedang kustomisasi nama tamu', type: 'edit', time: 'sudah 40 menit' },
  { name: 'Hendra', action: 'membeli paket Premium', type: 'purchase', time: '1 jam yang lalu' },
  { name: 'Gita', action: 'sedang memilih font undangan', type: 'edit', time: 'sudah 5 menit' },
  { name: 'Anto', action: 'sedang setting template', type: 'edit', time: 'sudah 30 menit' },
  { name: 'Sari', action: 'membeli paket Gold', type: 'purchase', time: '3 menit yang lalu' },
];

export const ActivityNotifications = () => {
  const [currentActivity, setCurrentActivity] = useState<typeof activities[0] | null>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    // This effect manages the cycle of a single notification
    const showTimer = setTimeout(() => {
      setCurrentActivity(activities[index]);
      
      // Hide the notification after exactly 7 seconds (matching the progress bar)
      const hideTimer = setTimeout(() => {
        setCurrentActivity(null);
      }, 7000);

      // Move to the next index after 8 seconds (creating a 1-second gap)
      const nextIndexTimer = setTimeout(() => {
        setIndex((prev) => (prev + 1) % activities.length);
      }, 8000);

      return () => {
        clearTimeout(hideTimer);
        clearTimeout(nextIndexTimer);
      };
    }, index === 0 ? 2000 : 0); // Initial delay only for the very first one

    return () => clearTimeout(showTimer);
  }, [index]);

  return (
    <div className="fixed bottom-6 left-6 z-50 pointer-events-none">
      <AnimatePresence mode="wait">
        {currentActivity && (
          <motion.div
            key={`activity-${index}`}
            initial={{ opacity: 0, x: -50, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -50, scale: 0.8 }}
            className="glass-card p-4 flex items-center gap-4 border-white/10 shadow-2xl min-w-[300px] bg-black/60 backdrop-blur-xl relative overflow-hidden"
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
              currentActivity.type === 'purchase' 
                ? 'bg-brand-primary/20 text-brand-primary' 
                : 'bg-blue-500/20 text-blue-400'
            }`}>
              {currentActivity.type === 'purchase' ? <ShoppingCart size={18} /> : <Edit3 size={18} />}
            </div>
            
            <div className="relative z-10">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white">{currentActivity.name}</span>
                <div className="w-1 h-1 bg-white/20 rounded-full" />
                <span className="text-[10px] text-white/40 uppercase tracking-widest">{currentActivity.time}</span>
              </div>
              <p className="text-xs text-white/60 leading-tight mt-0.5">
                {currentActivity.action}
              </p>
            </div>

            {/* Progress bar - perfectly synced to 7 seconds */}
            <motion.div 
              initial={{ width: '100%' }}
              animate={{ width: '0%' }}
              transition={{ duration: 7, ease: "linear" }}
              className={`absolute bottom-0 left-0 h-1 ${
                currentActivity.type === 'purchase' ? 'bg-brand-primary/40' : 'bg-blue-500/40'
              }`}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
