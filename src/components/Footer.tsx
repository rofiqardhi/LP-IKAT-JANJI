import React from 'react';
import { motion } from 'motion/react';
import { Instagram, Twitter, Facebook, Mail, Phone, MapPin, Send, ArrowUpRight } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="pt-24 pb-12 bg-brand-accent/40 relative overflow-hidden">
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-brand-primary/5 blur-[150px] rounded-full -z-10" />
      
      <div className="container mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 mb-24">
          <div>
            <div className="flex items-center gap-2 mb-8">
              <div className="w-12 h-12 bg-brand-primary rounded-xl flex items-center justify-center p-2">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full text-brand-secondary">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="currentColor"/>
                  <path d="M12 18l-1-1c-3-3-5-5-5-8 0-2 1.5-3.5 3.5-3.5 1.5 0 3 1 3.5 2.5.5-1.5 2-2.5 3.5-2.5 2 0 3.5 1.5 3.5 3.5 0 3-2 5-5 8l-1 1z" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <span className="text-2xl font-display font-bold tracking-tight">IkatJanji</span>
            </div>
            
            <h2 className="text-4xl md:text-5xl font-bold mb-8 leading-tight">
              Siap Membuat <br />
              <span className="text-brand-primary">Momen Spesialmu?</span>
            </h2>
            
            <p className="text-lg text-white/60 mb-12 max-w-md leading-relaxed">
              Bergabunglah dengan ribuan pasangan yang telah mempercayakan undangan digital mereka kepada kami.
            </p>
            
            <div className="space-y-6">
              <div className="flex items-center gap-4 group cursor-pointer">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-white/60 group-hover:bg-brand-primary group-hover:text-brand-secondary transition-all">
                  <Mail size={20} />
                </div>
                <div>
                  <div className="text-xs text-white/40 uppercase tracking-widest">Email Us</div>
                  <div className="text-lg font-bold">hello@ikatjanji.com</div>
                </div>
              </div>
              
              <div className="flex items-center gap-4 group cursor-pointer">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-white/60 group-hover:bg-brand-primary group-hover:text-brand-secondary transition-all">
                  <Phone size={20} />
                </div>
                <div>
                  <div className="text-xs text-white/40 uppercase tracking-widest">Call Us</div>
                  <div className="text-lg font-bold">+62 812 3456 7890</div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="glass-card p-10 relative">
            <h3 className="text-2xl font-bold mb-8">Kirim Pesan</h3>
            <form className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Nama Lengkap</label>
                  <input 
                    type="text" 
                    placeholder="John Doe"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-primary transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Email</label>
                  <input 
                    type="email" 
                    placeholder="john@example.com"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-primary transition-colors"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Pesan</label>
                <textarea 
                  rows={4}
                  placeholder="Tulis pesanmu di sini..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-primary transition-colors resize-none"
                />
              </div>
              <button className="w-full py-4 bg-brand-primary text-brand-secondary font-bold rounded-xl text-lg flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform">
                Kirim Pesan <Send size={20} />
              </button>
            </form>
          </div>
        </div>
        
        <div className="pt-12 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-8">
          <p className="text-sm text-white/40">
            © 2026 IkatJanji Digital Invitation. All rights reserved.
          </p>
          
          <div className="flex items-center gap-6">
            {[Instagram, Twitter, Facebook].map((Icon, i) => (
              <a 
                key={i} 
                href="#" 
                className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/60 hover:bg-brand-primary hover:text-brand-secondary transition-all"
              >
                <Icon size={20} />
              </a>
            ))}
          </div>
          
          <div className="flex items-center gap-8">
            <a href="#" className="text-sm text-white/40 hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="text-sm text-white/40 hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
