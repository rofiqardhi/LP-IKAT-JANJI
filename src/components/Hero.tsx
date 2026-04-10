import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, ArrowRight } from 'lucide-react';

export const Hero = ({ onStart }: { onStart: () => void }) => {
  return (
    <section className="relative pt-32 pb-20 overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-brand-primary/10 blur-[120px] rounded-full -z-10" />
      
      <div className="container mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-6">
            <span className="w-2 h-2 bg-brand-primary rounded-full animate-pulse" />
            <span className="text-xs font-medium text-white/80 uppercase tracking-widest">Premium Digital Invitation</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold leading-[1.1] mb-6">
            <span className="gradient-text">Undangan Digital</span> <br />
            <span className="neon-yellow-text">Eksklusif & Modern</span>
          </h1>
          
          <p className="text-lg text-white/60 mb-10 max-w-lg leading-relaxed">
            Buat momen spesialmu lebih berkesan dengan undangan digital yang elegan, interaktif, dan penuh fitur canggih.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <button 
              onClick={onStart}
              className="px-8 py-4 bg-brand-primary text-brand-secondary font-bold rounded-2xl text-lg hover:scale-105 transition-all neon-yellow-glow flex items-center justify-center gap-2"
            >
              Mulai Sekarang <ArrowRight size={20} />
            </button>
            <button 
              onClick={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-8 py-4 bg-white/5 border border-white/10 text-white font-bold rounded-2xl text-lg hover:bg-white/10 transition-colors"
            >
              Lihat Katalog
            </button>
          </div>
          
          <div className="mt-12 grid grid-cols-2 gap-6">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="text-brand-primary" size={24} />
              <span className="text-sm font-medium text-white/80">Self Service Dashboard</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="text-brand-primary" size={24} />
              <span className="text-sm font-medium text-white/80">Unlimited Guest Names</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="text-brand-primary" size={24} />
              <span className="text-sm font-medium text-white/80">RSVP & Guest Book</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="text-brand-primary" size={24} />
              <span className="text-sm font-medium text-white/80">QR Code Check-in</span>
            </div>
          </div>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, scale: 0.8, rotate: 5 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1, ease: 'easeOut' }}
          viewport={{ once: true }}
          className="relative flex justify-center lg:justify-end"
        >
          {/* Phone Mockup */}
          <div className="relative w-[280px] md:w-[320px] aspect-[9/19] bg-brand-accent rounded-[3rem] p-3 border-4 border-white/10 shadow-2xl overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/3 h-6 bg-brand-accent rounded-b-2xl z-10" />
            <div className="w-full h-full rounded-[2.5rem] overflow-hidden relative">
              <img 
                src="https://picsum.photos/seed/wedding1/600/1200" 
                alt="Invitation Mockup" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-8 text-center">
                <h3 className="text-2xl font-display font-bold mb-2">Rofi & Ardhia</h3>
                <p className="text-xs text-white/60 mb-4 tracking-widest uppercase">Save the Date</p>
                <div className="grid grid-cols-4 gap-2 mb-6">
                  {[ '12', '08', '45', '22' ].map((val, i) => (
                    <div key={i} className="bg-white/10 backdrop-blur-sm rounded-lg p-2">
                      <div className="text-sm font-bold">{val}</div>
                      <div className="text-[8px] uppercase opacity-60">{['D', 'H', 'M', 'S'][i]}</div>
                    </div>
                  ))}
                </div>
                <button className="w-full py-3 bg-brand-primary text-brand-secondary font-bold rounded-xl text-sm">
                  Buka Undangan
                </button>
              </div>
            </div>
          </div>
          
          {/* Floating Elements */}
          <motion.div 
            animate={{ y: [0, -20, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-10 -right-10 glass-card p-4 flex items-center gap-3 shadow-xl"
          >
            <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-500">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <div className="text-xs font-bold">RSVP Confirmed</div>
              <div className="text-[10px] text-white/60">Ardhia & Family</div>
            </div>
          </motion.div>
          
          <motion.div 
            animate={{ y: [0, 20, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute bottom-20 -left-10 glass-card p-4 flex items-center gap-3 shadow-xl"
          >
            <div className="w-10 h-10 rounded-full bg-brand-primary/20 flex items-center justify-center text-brand-primary">
              <span className="font-bold">QR</span>
            </div>
            <div>
              <div className="text-xs font-bold">Check-in System</div>
              <div className="text-[10px] text-white/60">Fast & Secure</div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
