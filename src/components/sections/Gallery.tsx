import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';

interface GalleryProps {
  data?: {
    title?: string;
    subtitle?: string;
    images?: string[];
  };
}

const Gallery = ({ data = {} }: GalleryProps) => {
  const {
    title,
    subtitle,
    images = []
  } = data;

  if (images.length === 0) return null;

  return (
    <section className="py-24 px-4 text-white">
      <div className="text-center mb-12 space-y-2">
        {title && (
          <motion.h2 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            className="text-3xl font-serif italic text-[#FFD700]"
          >
            {title}
          </motion.h2>
        )}
        {subtitle && (
          <p className="text-[10px] uppercase tracking-[0.3em] text-white/40">
            {subtitle}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {images.map((img, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ delay: (index % 4) * 0.1 }}
            viewport={{ once: true }}
            className={cn(
              "relative aspect-[3/4] rounded-lg overflow-hidden border border-white/5",
              index % 3 === 0 ? "col-span-2 aspect-video" : ""
            )}
          >
            <img 
              src={img} 
              alt={`Gallery ${index}`} 
              className="w-full h-full object-cover hover:scale-110 transition-transform duration-1000"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default Gallery;
