import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, Plus, Minus } from 'lucide-react';

const faqs = [
  {
    question: 'Berapa lama proses pembuatannya?',
    answer: 'Proses pembuatan sangat cepat. Setelah pembayaran dikonfirmasi, kamu bisa langsung mengakses dashboard dan mulai mengisi data undanganmu. Undangan bisa selesai dalam hitungan menit!'
  },
  {
    question: 'Apakah saya bisa mengubah data setelah undangan jadi?',
    answer: 'Tentu saja! Dengan fitur Self Service, kamu bisa mengubah data undanganmu kapan saja dan di mana saja melalui dashboard, bahkan setelah undangan disebarkan.'
  },
  {
    question: 'Bagaimana cara menyebarkan undangannya?',
    answer: 'Kamu bisa menyebarkan undangan melalui link khusus yang bisa dikirim via WhatsApp, Telegram, Instagram, atau media sosial lainnya. Kami juga menyediakan fitur broadcast WhatsApp satu klik.'
  },
  {
    question: 'Apakah ada batasan jumlah nama tamu?',
    answer: 'Tidak ada batasan! Kamu bisa membuat nama tamu sebanyak yang kamu inginkan tanpa biaya tambahan.'
  },
  {
    question: 'Apakah data saya aman?',
    answer: 'Kami menjamin keamanan data pribadi kamu dan tamu undanganmu. Semua data disimpan di server yang aman dan terenkripsi.'
  }
];

export const FAQ = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24">
      <div className="container mx-auto px-6 max-w-4xl">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">Pertanyaan Umum</h2>
          <p className="text-white/60">
            Masih punya pertanyaan? Kami telah merangkum beberapa pertanyaan yang paling sering diajukan.
          </p>
        </div>
        
        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div key={i} className="glass-card overflow-hidden">
              <button
                onClick={() => setActiveIndex(activeIndex === i ? null : i)}
                className="w-full p-6 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
              >
                <span className="text-lg font-bold">{faq.question}</span>
                <div className={`w-8 h-8 rounded-full bg-white/10 flex items-center justify-center transition-transform duration-300 ${activeIndex === i ? 'rotate-180' : ''}`}>
                  <ChevronDown size={20} />
                </div>
              </button>
              
              <AnimatePresence>
                {activeIndex === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="px-6 pb-6 text-white/60 leading-relaxed">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
