import React from 'react';
import { motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';

interface CoverProps {
  data?: {
    names?: string;
    date?: string;
    location?: string;
    title?: string;
    scrollText?: string;
  };
}

const Cover = ({ data = {} }: CoverProps) => {
  const { 
    names, 
    date, 
    location, 
    title,
    scrollText
  } = data;

  if (!names && !title && !date && !location) return null;

  return (
    <section className="relative h-screen flex flex-col items-center justify-center text-white text-center px-6 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        viewport={{ once: true }}
        className="space-y-8"
      >
        {title && (
          <p className="text-xs uppercase tracking-[0.4em] text-[#FFD700] font-semibold">
            {title}
          </p>
        )}
        
        {names && (
          <h1 className="text-5xl font-serif italic leading-tight">
            {names}
          </h1>
        )}

        <div className="space-y-2 pt-4">
          <div className="w-12 h-[1px] bg-[#FFD700] mx-auto mb-4" />
          {date && <p className="text-sm font-light tracking-widest uppercase">{date}</p>}
          {location && <p className="text-[10px] text-white/60 tracking-[0.2em] uppercase">{location}</p>}
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        {scrollText && <p className="text-[9px] uppercase tracking-[0.3em] text-white/40">{scrollText}</p>}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <ChevronDown size={16} className="text-[#FFD700]" />
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Cover;
