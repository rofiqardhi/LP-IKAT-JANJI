import React from 'react';
import { motion } from 'motion/react';
import { Quote as QuoteIcon } from 'lucide-react';

interface QuoteProps {
  data?: {
    text?: string;
    author?: string;
    surah?: string;
  };
}

const Quote = ({ data = {} }: QuoteProps) => {
  const {
    text,
    author,
    surah
  } = data;

  if (!text) return null;

  return (
    <section className="py-32 px-10 text-center text-white relative overflow-hidden">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1 }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white/5"
      >
        <QuoteIcon size={200} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        className="relative z-10 space-y-8"
      >
        <div className="w-8 h-[1px] bg-[#FFD700] mx-auto" />
        
        {surah && (
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#FFD700] font-medium">
            {surah}
          </p>
        )}

        <p className="text-lg font-serif italic leading-relaxed text-white/90">
          "{text}"
        </p>

        {author && (
          <p className="text-[11px] uppercase tracking-[0.2em] text-white/40 font-light">
            — {author}
          </p>
        )}
      </motion.div>
    </section>
  );
};

export default Quote;
