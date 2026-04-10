import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, ArrowRight, CreditCard, Mail, User, Phone, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  packageName: string;
  price: string;
}

export const CheckoutModal = ({ isOpen, onClose, packageName, price }: CheckoutModalProps) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(2);
  };

  const handlePayment = () => {
    setIsLoading(true);
    // Simulate payment and webhook
    setTimeout(() => {
      setIsLoading(false);
      setStep(3);
    }, 2000);
  };

  const handleFinish = () => {
    onClose();
    navigate('/login');
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/80 backdrop-blur-md"
          onClick={onClose}
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="w-full max-w-lg bg-[#1A1A1A] border border-white/10 rounded-[2.5rem] overflow-hidden relative shadow-2xl"
        >
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:text-white transition-all z-10"
          >
            <X size={20} />
          </button>

          <div className="p-10">
            {step === 1 && (
              <div className="space-y-8">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFD700]/10 border border-[#FFD700]/20 mb-4">
                    <span className="text-[10px] font-bold text-[#FFD700] uppercase tracking-widest">Step 1 of 3</span>
                  </div>
                  <h2 className="text-3xl font-bold mb-2">Informasi Pemesan</h2>
                  <p className="text-white/40">Lengkapi data diri untuk aktivasi paket {packageName}</p>
                </div>

                <form onSubmit={handleNext} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Nama Lengkap</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                      <input 
                        type="text" 
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        placeholder="John Doe"
                        className="w-full bg-black/40 border border-white/10 rounded-xl pl-12 pr-4 py-4 focus:outline-none focus:border-[#FFD700] transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                      <input 
                        type="email" 
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        placeholder="john@example.com"
                        className="w-full bg-black/40 border border-white/10 rounded-xl pl-12 pr-4 py-4 focus:outline-none focus:border-[#FFD700] transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Nomor WhatsApp</label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                      <input 
                        type="tel" 
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        placeholder="081234567890"
                        className="w-full bg-black/40 border border-white/10 rounded-xl pl-12 pr-4 py-4 focus:outline-none focus:border-[#FFD700] transition-colors"
                      />
                    </div>
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-4 bg-[#FFD700] text-[#0A0A0A] font-bold rounded-xl text-lg flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform"
                  >
                    Lanjut ke Pembayaran <ArrowRight size={20} />
                  </button>
                </form>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-8">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFD700]/10 border border-[#FFD700]/20 mb-4">
                    <span className="text-[10px] font-bold text-[#FFD700] uppercase tracking-widest">Step 2 of 3</span>
                  </div>
                  <h2 className="text-3xl font-bold mb-2">Konfirmasi Pembayaran</h2>
                  <p className="text-white/40">Selesaikan pembayaran untuk paket {packageName}</p>
                </div>

                <div className="glass-card p-6 bg-white/5 border-white/10">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-white/60">Paket Dipilih</span>
                    <span className="font-bold text-[#FFD700]">{packageName}</span>
                  </div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-white/60">Total Bayar</span>
                    <span className="text-2xl font-bold">Rp {price}</span>
                  </div>
                  <div className="h-px bg-white/5 mb-6" />
                  <div className="flex items-center gap-3 text-xs text-white/40">
                    <ShieldCheck size={16} className="text-green-500" />
                    Pembayaran aman & terenkripsi oleh LinkID
                  </div>
                </div>

                <div className="space-y-4">
                  <button 
                    onClick={handlePayment}
                    disabled={isLoading}
                    className="w-full py-4 bg-[#FFD700] text-[#0A0A0A] font-bold rounded-xl text-lg flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform disabled:opacity-50"
                  >
                    {isLoading ? (
                      <div className="w-6 h-6 border-2 border-[#0A0A0A]/20 border-t-[#0A0A0A] rounded-full animate-spin" />
                    ) : (
                      <>Bayar Sekarang <CreditCard size={20} /></>
                    )}
                  </button>
                  <button 
                    onClick={() => setStep(1)}
                    className="w-full py-4 bg-white/5 text-white font-bold rounded-xl text-lg hover:bg-white/10 transition-colors"
                  >
                    Kembali
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="text-center space-y-8">
                <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center text-green-500 mx-auto mb-8">
                  <Check size={48} strokeWidth={3} />
                </div>
                
                <div>
                  <h2 className="text-3xl font-bold mb-2">Pembayaran Berhasil!</h2>
                  <p className="text-white/60 leading-relaxed">
                    Terima kasih {formData.name}! Akunmu telah aktif. Silakan gunakan kredensial berikut untuk login ke dashboard.
                  </p>
                </div>

                <div className="glass-card p-6 bg-white/5 border-white/10 text-left space-y-4">
                  <div>
                    <div className="text-[10px] text-white/40 uppercase tracking-widest mb-1">Email</div>
                    <div className="font-mono text-[#FFD700]">{formData.email}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-white/40 uppercase tracking-widest mb-1">Password</div>
                    <div className="font-mono text-[#FFD700]">123456</div>
                  </div>
                </div>

                <button 
                  onClick={handleFinish}
                  className="w-full py-4 bg-[#FFD700] text-[#0A0A0A] font-bold rounded-xl text-lg flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform"
                >
                  Login ke Dashboard <ArrowRight size={20} />
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
