import React from 'react';
import { motion } from 'motion/react';
import { Check, X, Star, Zap } from 'lucide-react';

const packages = [
  {
    name: 'Premium',
    price: '99.000',
    icon: Zap,
    popular: false,
    features: [
      { name: 'Masa Aktif 6 Bulan', included: true },
      { name: 'Custom Nama Tamu', included: true },
      { name: 'RSVP & Buku Tamu', included: true },
      { name: 'Galeri Foto (10)', included: true },
      { name: 'Background Music', included: true },
      { name: 'Google Maps', included: true },
      { name: 'Love Story', included: true },
      { name: 'QR Code Check-in', included: false },
      { name: 'Video Prewedding', included: false },
      { name: 'Tanpa Watermark', included: false },
    ]
  },
  {
    name: 'Gold',
    price: '149.000',
    icon: Star,
    popular: true,
    features: [
      { name: 'Masa Aktif Selamanya', included: true },
      { name: 'Custom Nama Tamu', included: true },
      { name: 'RSVP & Buku Tamu', included: true },
      { name: 'Galeri Foto (Unlimited)', included: true },
      { name: 'Background Music', included: true },
      { name: 'Google Maps', included: true },
      { name: 'Love Story', included: true },
      { name: 'QR Code Check-in', included: true },
      { name: 'Video Prewedding', included: true },
      { name: 'Tanpa Watermark', included: true },
    ]
  }
];

export const Pricing = ({ onSelect }: { onSelect: (name: string, price: string) => void }) => {
  return (
    <section id="pricing" className="py-24 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-brand-primary/5 blur-[150px] rounded-full -z-10" />
      
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Pilih <span className="neon-yellow-text">Paketmu</span>
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto">
            Pilih paket yang paling sesuai dengan kebutuhanmu. Semua paket sudah termasuk fitur dasar terbaik kami.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {packages.map((pkg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className={`relative glass-card p-10 flex flex-col ${pkg.popular ? 'border-brand-primary/50 shadow-[0_0_40px_-10px_rgba(255,215,0,0.2)]' : ''}`}
            >
              {pkg.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-brand-primary text-brand-secondary text-xs font-bold rounded-full uppercase tracking-widest">
                  Paling Populer
                </div>
              )}
              
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-2xl font-bold mb-1">{pkg.name}</h3>
                  <div className="flex items-baseline gap-1">
                    <span className="text-sm font-medium text-white/60">Rp</span>
                    <span className="text-4xl font-extrabold">{pkg.price}</span>
                  </div>
                </div>
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${pkg.popular ? 'bg-brand-primary text-brand-secondary' : 'bg-white/10 text-white'}`}>
                  <pkg.icon size={28} />
                </div>
              </div>
              
              <div className="space-y-4 mb-10 flex-grow">
                {pkg.features.map((feature, idx) => (
                  <div key={idx} className={`flex items-center gap-3 text-sm ${feature.included ? 'text-white/80' : 'text-white/30'}`}>
                    {feature.included ? (
                      <Check size={18} className="text-brand-primary shrink-0" />
                    ) : (
                      <X size={18} className="shrink-0" />
                    )}
                    <span>{feature.name}</span>
                  </div>
                ))}
              </div>
              
              <button 
                onClick={() => onSelect(pkg.name, pkg.price)}
                className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${pkg.popular ? 'bg-brand-primary text-brand-secondary hover:scale-[1.02]' : 'bg-white/10 text-white hover:bg-white/20'}`}>
                Pilih Paket {pkg.name}
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
