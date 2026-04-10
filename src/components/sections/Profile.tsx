import React from 'react';
import { motion } from 'motion/react';
import { Instagram } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ProfileProps {
  data?: {
    side?: 'groom' | 'bride';
    name?: string;
    fullName?: string;
    father?: string;
    mother?: string;
    photo?: string;
    instagram?: string;
    parentLabel?: string;
    andLabel?: string;
    fatherPrefix?: string;
    motherPrefix?: string;
  };
}

const Profile = ({ data = {} }: ProfileProps) => {
  const {
    side = 'groom',
    name,
    fullName,
    father,
    mother,
    photo,
    instagram,
    parentLabel,
    andLabel,
    fatherPrefix,
    motherPrefix
  } = data;

  if (!name && !fullName) return null;

  const isGroom = side === 'groom';

  return (
    <section className="py-24 px-8 text-white">
      <div className={cn(
        "flex flex-col items-center space-y-8",
        isGroom ? "animate-in slide-in-from-left-8" : "animate-in slide-in-from-right-8"
      )}>
        {/* Photo Frame */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1 }}
          className="relative group"
        >
          <div className="absolute -inset-4 border border-[#FFD700]/20 rounded-full animate-pulse" />
          <div className="w-56 h-72 rounded-full overflow-hidden border-2 border-[#FFD700]/30 relative z-10">
            {photo && (
              <img 
                src={photo} 
                alt={name} 
                className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700"
                referrerPolicy="no-referrer"
              />
            )}
          </div>
        </motion.div>

        {/* Info */}
        <div className="text-center space-y-4">
          {name && (
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              className="text-4xl font-serif italic text-[#FFD700]"
            >
              {name}
            </motion.h2>
          )}
          
          <div className="space-y-1">
            {fullName && <p className="text-sm font-bold tracking-widest uppercase">{fullName}</p>}
            <div className="flex flex-col text-[11px] text-white/60 uppercase tracking-widest leading-relaxed pt-2">
              {parentLabel && <span>{parentLabel}</span>}
              <span className="text-white font-medium">
                {father && `${fatherPrefix}${father}`} {andLabel} {mother && `${motherPrefix}${mother}`}
              </span>
            </div>
          </div>

          {instagram && (
            <motion.a
              href={`https://instagram.com/${instagram.replace('@', '')}`}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.1 }}
              className="inline-flex items-center gap-2 text-[10px] tracking-[0.2em] uppercase text-[#FFD700] border border-[#FFD700]/30 px-4 py-2 rounded-full mt-4"
            >
              <Instagram size={12} />
              {instagram}
            </motion.a>
          )}
        </div>
      </div>
    </section>
  );
};

export default Profile;
