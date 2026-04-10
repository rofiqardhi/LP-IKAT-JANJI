import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Pricing } from './Pricing';
import { TemplateCatalog } from './dashboard/TemplateCatalog';
import { CheckCircle2, ArrowRight, ArrowLeft, Heart, Zap, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Onboarding = () => {
  const [step, setStep] = useState(1);
  const [selection, setSelection] = useState({
    package: '',
    price: '',
    templateId: ''
  });
  const navigate = useNavigate();

  const handlePackageSelect = (name: string, price: string) => {
    setSelection({ ...selection, package: name, price });
    setStep(2);
  };

  const handleTemplateSelect = (id: string) => {
    setSelection({ ...selection, templateId: id });
    setStep(3);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      {/* Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-white/5 z-[100]">
        <motion.div 
          className="h-full bg-[#FFD700]"
          initial={{ width: '0%' }}
          animate={{ width: `${(step / 3) * 100}%` }}
        />
      </div>

      <div className="container mx-auto px-6 py-12">
        <div className="flex items-center justify-between mb-12">
          <button 
            onClick={() => step > 1 ? setStep(step - 1) : navigate('/')}
            className="flex items-center gap-2 text-white/40 hover:text-white transition-colors"
          >
            <ArrowLeft size={20} /> Kembali
          </button>
          <div className="flex items-center gap-4">
            {[1, 2, 3].map((s) => (
              <div 
                key={s}
                className={`w-2.5 h-2.5 rounded-full transition-all ${s === step ? 'bg-[#FFD700] w-8' : s < step ? 'bg-[#FFD700]/40' : 'bg-white/10'}`}
              />
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="text-center mb-12">
                <h1 className="text-4xl font-bold mb-4">Pilih <span className="text-[#FFD700]">Paket</span> Undangan</h1>
                <p className="text-white/40">Langkah pertama untuk membuat momen spesialmu tak terlupakan.</p>
              </div>
              <Pricing onSelect={handlePackageSelect} />
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-6xl mx-auto"
            >
              <div className="text-center mb-12">
                <h1 className="text-4xl font-bold mb-4">Pilih <span className="text-[#FFD700]">Template</span> Favorit</h1>
                <p className="text-white/40">Pilih desain yang paling mencerminkan karakter kalian berdua.</p>
              </div>
              <TemplateCatalog onSelect={handleTemplateSelect} />
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-2xl mx-auto text-center py-20"
            >
              <div className="w-24 h-24 bg-[#FFD700] rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-[0_0_50px_-10px_rgba(255,215,0,0.5)]">
                <CheckCircle2 size={48} className="text-[#0A0A0A]" />
              </div>
              <h1 className="text-4xl font-bold mb-4">Pilihan Berhasil Disimpan!</h1>
              <p className="text-white/40 mb-12 leading-relaxed">
                Anda telah memilih paket <span className="text-white font-bold">{selection.package}</span> dengan template <span className="text-white font-bold">{selection.templateId}</span>. 
                Silakan lakukan pembayaran untuk mendapatkan akun member Anda.
              </p>

              <div className="glass-card p-8 bg-[#1A1A1A] border-white/5 text-left mb-12">
                <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                  <Heart size={20} className="text-[#FFD700]" /> Ringkasan Pesanan
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-3 border-b border-white/5">
                    <span className="text-white/40">Paket</span>
                    <span className="font-bold flex items-center gap-2">
                      {selection.package === 'Gold' ? <Star size={14} className="text-[#FFD700]" /> : <Zap size={14} className="text-[#FFD700]" />}
                      {selection.package}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-3 border-b border-white/5">
                    <span className="text-white/40">Template</span>
                    <span className="font-bold uppercase tracking-wider text-sm">{selection.templateId}</span>
                  </div>
                  <div className="flex justify-between items-center pt-3">
                    <span className="text-white/40">Total Pembayaran</span>
                    <span className="text-2xl font-bold text-[#FFD700]">Rp {selection.price}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <button 
                  onClick={() => window.open('https://wa.me/628123456789?text=Halo Admin, saya ingin konfirmasi pembayaran untuk paket ' + selection.package, '_blank')}
                  className="w-full py-4 bg-[#FFD700] text-[#0A0A0A] font-bold rounded-xl text-lg flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform"
                >
                  Konfirmasi via WhatsApp <ArrowRight size={20} />
                </button>
                <button 
                  onClick={() => navigate('/login')}
                  className="text-white/40 hover:text-white transition-colors text-sm"
                >
                  Sudah punya akun? Login di sini
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
