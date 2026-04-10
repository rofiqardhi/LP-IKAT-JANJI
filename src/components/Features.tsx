import React from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  Send, 
  Settings, 
  Clock, 
  MapPin, 
  Music, 
  Heart, 
  Image as ImageIcon, 
  MessageSquare, 
  QrCode, 
  Lock, 
  Share2, 
  CheckCircle2 
} from 'lucide-react';

const features = [
  { icon: Users, title: 'Unlimited Shared', desc: 'Bagikan undangan ke siapapun tanpa batas.' },
  { icon: Send, title: 'Send Invitations with One Click', desc: 'Kirim undangan via WhatsApp sekali klik.' },
  { icon: Settings, title: 'Self Service', desc: 'Kelola undanganmu sendiri kapanpun.' },
  { icon: Clock, title: 'Countdown Timer', desc: 'Hitung mundur menuju hari bahagiamu.' },
  { icon: MapPin, title: 'Google Maps Integration', desc: 'Mudahkan tamu menemukan lokasi acara.' },
  { icon: Music, title: 'Background Music', desc: 'Pilih lagu favorit untuk undanganmu.' },
  { icon: Heart, title: 'Love Story', desc: 'Bagikan perjalanan cintamu dengan tamu.' },
  { icon: ImageIcon, title: 'Gallery & Video', desc: 'Tampilkan foto dan video prewedding terbaik.' },
  { icon: MessageSquare, title: 'RSVP & Guest Book', desc: 'Terima konfirmasi dan ucapan dari tamu.' },
  { icon: QrCode, title: 'QR Code Guest Check-in', desc: 'Sistem check-in tamu yang modern & cepat.' },
  { icon: Lock, title: 'Private Invitation', desc: 'Kirim undangan khusus untuk tamu spesial.' },
  { icon: Share2, title: 'Social Media Integration', desc: 'Terhubung langsung dengan media sosialmu.' },
  { icon: CheckCircle2, title: 'Exclusive Design', desc: 'Template desain premium dan elegan.' },
];

export const Features = () => {
  return (
    <section id="features" className="py-24 bg-brand-accent/30">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">Fitur Eksklusif</h2>
          <p className="text-white/60 max-w-2xl mx-auto">
            Semua fitur yang kamu butuhkan untuk membuat undangan digital yang sempurna ada di sini.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              viewport={{ once: true }}
              className="glass-card p-8 hover:bg-white/10 transition-colors group"
            >
              <div className="w-14 h-14 bg-brand-primary/10 rounded-2xl flex items-center justify-center text-brand-primary mb-6 group-hover:scale-110 transition-transform">
                <feature.icon size={28} />
              </div>
              <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
              <p className="text-sm text-white/60 leading-relaxed">
                {feature.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
