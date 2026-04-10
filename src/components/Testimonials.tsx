import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Quote, Star, TrendingUp, Users, Heart } from 'lucide-react';

const testimonials = [
  {
    id: 1,
    couple: 'Rafi & Ardhia',
    quote: 'Undangan digitalnya sangat elegan! Dashboard-nya mudah digunakan dan fitur broadcast WhatsApp-nya sangat membantu kami menghemat waktu.',
    templateImg: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJmZ3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKMGpxx6D8YvS8M/giphy.gif',
    date: '21 Oct, 2025',
  },
  {
    id: 2,
    couple: 'Budi & Susi',
    quote: 'Sangat puas dengan hasilnya. Tamu-tamu kami banyak yang memuji desain undangannya yang modern dan interaktif. QR Code check-in nya keren banget!',
    templateImg: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJmZ3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/l41lTjJpYmYyYmYyY/giphy.gif',
    date: '15 Nov, 2025',
  },
  {
    id: 3,
    couple: 'Andi & Maya',
    quote: 'Fitur musik latar dan galeri fotonya bikin undangan kami terasa personal. Proses checkout-nya juga cepat dan aman. Recommended!',
    templateImg: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJmZ3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKVUn7iM8FMEU24/giphy.gif',
    date: '02 Dec, 2025',
  },
  {
    id: 4,
    couple: 'Dimas & Putri',
    quote: 'Desainnya eksklusif banget. Kami pakai yang paket Gold dan fiturnya lengkap banget. Customer service-nya juga sangat responsif.',
    templateImg: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJmZ3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKMGpxx6D8YvS8M/giphy.gif',
    date: '10 Jan, 2026',
  },
  {
    id: 5,
    couple: 'Fajar & Gita',
    quote: 'Sangat membantu untuk kami yang sibuk. Fitur RSVP real-time bikin kami tahu pasti siapa saja yang akan hadir tanpa perlu tanya satu per satu.',
    templateImg: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJmZ3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/l41lTjJpYmYyYmYyY/giphy.gif',
    date: '25 Jan, 2026',
  },
  {
    id: 6,
    couple: 'Hendra & Indah',
    quote: 'Tampilan mobile-nya smooth banget. Banyak tamu yang bilang undangannya mewah padahal harganya sangat terjangkau.',
    templateImg: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJmZ3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKVUn7iM8FMEU24/giphy.gif',
    date: '14 Feb, 2026',
  },
  {
    id: 7,
    couple: 'Kevin & Laras',
    quote: 'Suka banget sama pilihan font dan warnanya. Dashboard-nya bener-bener self-service, gampang banget buat edit-edit sendiri.',
    templateImg: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJmZ3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKMGpxx6D8YvS8M/giphy.gif',
    date: '05 Mar, 2026',
  },
  {
    id: 8,
    couple: 'Nanda & Olivia',
    quote: 'Fitur navigasi maps-nya akurat banget, tamu nggak ada yang nyasar. Terima kasih IkatJanji sudah bantu lancarkan acara kami!',
    templateImg: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJmZ3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/l41lTjJpYmYyYmYyY/giphy.gif',
    date: '12 Apr, 2026',
  },
  {
    id: 9,
    couple: 'Pratama & Qiana',
    quote: 'Undangan digital terbaik yang pernah saya temukan. Fitur-fiturnya lengkap dan harganya sangat worth it untuk kualitas sekelas ini.',
    templateImg: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJmZ3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKVUn7iM8FMEU24/giphy.gif',
    date: '20 May, 2026',
  },
  {
    id: 10,
    couple: 'Rizky & Sarah',
    quote: 'Proses pembuatannya super cepat. Dalam hitungan menit undangan sudah jadi dan siap disebar. Sangat profesional!',
    templateImg: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJmZ3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4Z3Z4JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKMGpxx6D8YvS8M/giphy.gif',
    date: '15 Jun, 2026',
  }
];

export const Testimonials = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="py-24 bg-black overflow-hidden">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            <span className="neon-yellow-text">Kisah Bahagia</span> <br />
            dari Pasangan Sebelum Mereka Menikah.
          </h2>
          <p className="text-white/60 max-w-3xl mx-auto text-lg leading-relaxed">
            Begitu kamu bergabung, kamu akan merasakan kemudahan mengelola undangan digital hasil riset dan pengembangan tim IkatJanji terhadap kebutuhan pernikahan modern.
            Bayangkan kamu bisa menghemat waktu dan biaya, bahkan sebelum persiapan pernikahan mulai ramai.
          </p>
        </div>

        <div className="relative">
          <div className="flex justify-center gap-6 overflow-hidden py-10">
            <AnimatePresence mode="popLayout">
              {testimonials.slice(currentIndex, currentIndex + 3).concat(
                currentIndex + 3 > testimonials.length 
                  ? testimonials.slice(0, (currentIndex + 3) % testimonials.length) 
                  : []
              ).map((item, idx) => (
                <motion.div
                  key={`${item.id}-${idx}`}
                  initial={{ opacity: 0, x: 100, scale: 0.9 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -100, scale: 0.9 }}
                  transition={{ duration: 0.8, ease: "circOut" }}
                  className="w-full md:w-[450px] shrink-0 glass-card bg-[#121212] border-white/5 overflow-hidden relative group"
                >
                  {/* Content Overlay */}
                  <div className="relative z-10 p-8 h-full flex flex-col justify-between min-h-[400px]">
                    <div className="bg-black/40 backdrop-blur-md p-4 rounded-xl border border-white/10 mb-6">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-2 h-2 bg-brand-primary rounded-full" />
                        <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Testimonial</span>
                      </div>
                      <p className="text-sm text-white/80 leading-relaxed italic">
                        "{item.quote}"
                      </p>
                    </div>

                    <div className="mt-auto">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="text-2xl font-bold mb-1">{item.couple}</h3>
                          <p className="text-white/40 text-xs">{item.date}</p>
                          <div className="mt-4 flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-brand-primary/20 flex items-center justify-center text-brand-primary">
                              <Heart size={16} />
                            </div>
                            <span className="text-xs font-bold text-white/60">Verified Couple</span>
                          </div>
                        </div>
                        
                        {/* Template Preview (GIF) */}
                        <div className="w-24 h-36 rounded-xl overflow-hidden border border-white/10 shadow-2xl shrink-0">
                          <img 
                            src={item.templateImg} 
                            alt="Template Preview" 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Slider Indicators */}
          <div className="flex justify-center gap-2 mt-8">
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  currentIndex === i ? 'bg-brand-primary w-8' : 'bg-white/20'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
