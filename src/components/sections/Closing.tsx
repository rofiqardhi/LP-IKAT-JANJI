import React from 'react';
import { motion } from 'motion/react';
import { Heart } from 'lucide-react';

interface ClosingProps {
  data?: {
    text?: string;
    names?: string;
    footerText?: string;
    regardsLabel?: string;
  };
}

const Closing = ({ data = {} }: ClosingProps) => {
  const {
    text,
    names,
    footerText,
    regardsLabel
  } = data;

  return (
    <section className="py-32 px-10 text-center text-white space-y-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        className="space-y-8"
      >
        <div className="flex justify-center">
          <div className="relative">
            <div className="absolute inset-0 bg-[#FFD700]/20 blur-xl rounded-full" />
            <Heart className="text-[#FFD700] relative z-10" size={40} fill="currentColor" />
          </div>
        </div>

        {text && (
          <p className="text-sm font-light leading-relaxed text-white/70 italic">
            "{text}"
          </p>
        )}

        <div className="space-y-2">
          {regardsLabel && <p className="text-[10px] uppercase tracking-[0.3em] text-white/40">{regardsLabel}</p>}
          {names && <h2 className="text-4xl font-serif italic text-[#FFD700]">{names}</h2>}
        </div>
      </motion.div>

      <div className="pt-24 space-y-4">
        <div className="w-12 h-[1px] bg-white/10 mx-auto" />
        {footerText && (
          <p className="text-[9px] uppercase tracking-[0.4em] text-white/20">
            {footerText}
          </p>
        )}
      </div>
    </section>
  );
};

export default Closing;
