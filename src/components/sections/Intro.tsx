import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';

interface IntroProps {
  data?: {
    names?: string;
    photos?: string[];
    title?: string;
    loadingText?: string;
  };
}

export const Intro = ({ data = {} }: IntroProps) => {
  const {
    names,
    photos = [],
    title,
    loadingText
  } = data;

  const [progress, setProgress] = useState(0);
  const [currentPhoto, setCurrentPhoto] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 1;
      });
    }, 35);

    if (photos.length > 0) {
      const photoInterval = setInterval(() => {
        setCurrentPhoto(prev => (prev + 1) % photos.length);
      }, 800);
      return () => {
        clearInterval(interval);
        clearInterval(photoInterval);
      };
    }

    return () => clearInterval(interval);
  }, [photos.length]);

  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1, ease: "easeInOut" }}
      className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center text-white"
    >
      {/* Slideshow Background */}
      <div className="absolute inset-0 z-0">
        {photos.map((photo, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0 }}
            animate={{ opacity: currentPhoto === index ? 0.4 : 0 }}
            transition={{ duration: 1 }}
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${photo})` }}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/60" />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center space-y-6 px-6">
        {title && (
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-xs uppercase tracking-[0.3em] text-[#FFD700] font-medium"
          >
            {title}
          </motion.p>
        )}
        
        {names && (
          <motion.h1 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8, duration: 1 }}
            className="text-4xl font-serif italic"
          >
            {names}
          </motion.h1>
        )}

        <div className="pt-12 flex flex-col items-center space-y-4">
          <div className="w-48 h-[1px] bg-white/10 relative overflow-hidden">
            <motion.div 
              className="absolute inset-y-0 left-0 bg-[#FFD700]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-[10px] font-mono tracking-widest text-white/40">
            {progress}% {loadingText}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default Intro;
