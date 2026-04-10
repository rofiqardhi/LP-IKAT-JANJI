import React from 'react';
import { motion } from 'motion/react';
import { Layout, Smartphone, Send, QrCode, Users, CheckCircle2 } from 'lucide-react';

export const FeatureShowcase = () => {
  return (
    <div className="space-y-32 py-24">
      {/* Dashboard Section */}
      <section className="container mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="order-2 lg:order-1"
          >
            <div className="w-16 h-16 bg-brand-primary/10 rounded-2xl flex items-center justify-center text-brand-primary mb-8">
              <Layout size={32} />
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
              Dashboard <span className="neon-yellow-text">Self Service</span>
            </h2>
            <p className="text-lg text-white/60 mb-8 leading-relaxed">
              Kelola sendiri undanganmu kapanpun dan dimanapun. Ubah nama tamu, ganti foto, hingga atur musik latar dengan mudah melalui dashboard yang intuitif.
            </p>
            <ul className="space-y-4">
              {[
                'Ubah data undangan real-time',
                'Manajemen daftar tamu tak terbatas',
                'Pantau RSVP & Ucapan tamu',
                'Download data tamu ke Excel'
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-white/80">
                  <CheckCircle2 className="text-brand-primary" size={20} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="order-1 lg:order-2 glass-card p-4 md:p-8"
          >
            <img 
              src="https://picsum.photos/seed/dashboard/1200/800" 
              alt="Dashboard Preview" 
              className="rounded-xl shadow-2xl w-full"
              referrerPolicy="no-referrer"
            />
          </motion.div>
        </div>
      </section>

      {/* Broadcast Section */}
      <section className="container mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="glass-card p-4 md:p-8"
          >
            <img 
              src="https://picsum.photos/seed/whatsapp/1200/800" 
              alt="Broadcast Preview" 
              className="rounded-xl shadow-2xl w-full"
              referrerPolicy="no-referrer"
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <div className="w-16 h-16 bg-green-500/10 rounded-2xl flex items-center justify-center text-green-500 mb-8">
              <Send size={32} />
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
              Broadcast <span className="neon-green-text">WhatsApp</span>
            </h2>
            <p className="text-lg text-white/60 mb-8 leading-relaxed">
              Kirim undangan ke ratusan tamu hanya dengan satu klik. Personalisasi nama tamu secara otomatis agar terasa lebih spesial dan eksklusif.
            </p>
            <div className="grid grid-cols-2 gap-6">
              <div className="glass-card p-6">
                <div className="text-2xl font-bold text-brand-primary mb-1">100%</div>
                <div className="text-xs text-white/60 uppercase tracking-widest">Delivery Rate</div>
              </div>
              <div className="glass-card p-6">
                <div className="text-2xl font-bold text-brand-primary mb-1">Fast</div>
                <div className="text-xs text-white/60 uppercase tracking-widest">One-Click Send</div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Guest Book Section */}
      <section className="container mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="order-2 lg:order-1"
          >
            <div className="w-16 h-16 bg-brand-primary/10 rounded-2xl flex items-center justify-center text-brand-primary mb-8">
              <QrCode size={32} />
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
              Guest Book <span className="text-brand-primary">& QR Code</span>
            </h2>
            <p className="text-lg text-white/60 mb-8 leading-relaxed">
              Sistem check-in tamu yang modern. Tamu cukup menunjukkan QR Code pada undangan, dan data kehadiran akan tercatat secara otomatis di sistem.
            </p>
            <div className="flex items-center gap-6">
              <div className="flex -space-x-4">
                {[1, 2, 3, 4].map((i) => (
                  <img 
                    key={i}
                    src={`https://i.pravatar.cc/100?u=${i}`} 
                    alt="User" 
                    className="w-12 h-12 rounded-full border-2 border-brand-secondary"
                    referrerPolicy="no-referrer"
                  />
                ))}
                <div className="w-12 h-12 rounded-full bg-brand-primary flex items-center justify-center text-brand-secondary font-bold text-xs border-2 border-brand-secondary">
                  +500
                </div>
              </div>
              <div className="text-sm text-white/60">Telah digunakan oleh <br /><span className="text-white font-bold">500+ Pasangan</span></div>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="order-1 lg:order-2 relative"
          >
            <div className="glass-card p-12 flex flex-col items-center text-center">
              <div className="w-48 h-48 bg-white p-4 rounded-3xl mb-8">
                <img 
                  src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=IkatJanjiInvitation" 
                  alt="QR Code" 
                  className="w-full h-full"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h3 className="text-2xl font-bold mb-2">Scan to Check-in</h3>
              <p className="text-white/60 text-sm">Tunjukkan kode ini kepada petugas penerima tamu di lokasi acara.</p>
            </div>
            {/* Absolute floating card */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="absolute -top-6 -right-6 glass-card p-4 bg-brand-primary/90 text-brand-secondary shadow-2xl"
            >
              <div className="flex items-center gap-3">
                <Users size={20} />
                <div className="text-xs font-bold">Tamu Hadir: 452</div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};
