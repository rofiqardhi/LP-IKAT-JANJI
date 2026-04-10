import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Send, CheckCircle2 } from 'lucide-react';

interface RSVPProps {
  data?: {
    title?: string;
    description?: string;
    fields?: {
      name?: string;
      attendance?: string;
      guests?: string;
      message?: string;
    };
    successMessage?: string;
    buttonText?: string;
    namePlaceholder?: string;
    messagePlaceholder?: string;
    attendanceOptions?: { label: string; value: string }[];
  };
}

const RSVP = ({ data = {} }: RSVPProps) => {
  const {
    title,
    description,
    fields = {},
    successMessage,
    buttonText,
    namePlaceholder,
    messagePlaceholder,
    attendanceOptions = []
  } = data;

  const {
    name: nameLabel,
    attendance: attendanceLabel,
    guests: guestsLabel,
    message: messageLabel
  } = fields;

  const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setTimeout(() => setStatus('success'), 1500);
  };

  return (
    <section className="py-24 px-8 text-white">
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-8 space-y-8">
        <div className="text-center space-y-2">
          {title && (
            <h2 className="text-3xl font-serif italic text-[#FFD700]">
              {title}
            </h2>
          )}
          {description && (
            <p className="text-[11px] text-white/60 leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {status === 'success' ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-12 text-center space-y-4"
          >
            <div className="w-16 h-16 bg-[#FFD700]/20 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="text-[#FFD700]" size={32} />
            </div>
            {successMessage && <p className="text-sm font-medium">{successMessage}</p>}
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-1">
                {nameLabel && <label className="text-[10px] uppercase tracking-widest text-white/40 ml-1">{nameLabel}</label>}
                <input 
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#FFD700]/50 transition-colors"
                  placeholder={namePlaceholder}
                />
              </div>

              <div className="space-y-1">
                {attendanceLabel && <label className="text-[10px] uppercase tracking-widest text-white/40 ml-1">{attendanceLabel}</label>}
                <select className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#FFD700]/50 transition-colors appearance-none">
                  {attendanceOptions.length > 0 ? (
                    attendanceOptions.map((opt, idx) => (
                      <option key={idx} value={opt.value} className="bg-[#1A1A1A]">{opt.label}</option>
                    ))
                  ) : (
                    <>
                      <option value="" className="bg-[#1A1A1A]">-</option>
                    </>
                  )}
                </select>
              </div>

              <div className="space-y-1">
                {guestsLabel && <label className="text-[10px] uppercase tracking-widest text-white/40 ml-1">{guestsLabel}</label>}
                <input 
                  type="number"
                  min="1"
                  max="5"
                  defaultValue="1"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#FFD700]/50 transition-colors"
                />
              </div>

              <div className="space-y-1">
                {messageLabel && <label className="text-[10px] uppercase tracking-widest text-white/40 ml-1">{messageLabel}</label>}
                <textarea 
                  rows={4}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#FFD700]/50 transition-colors resize-none"
                  placeholder={messagePlaceholder}
                />
              </div>
            </div>

            <button 
              disabled={status === 'loading'}
              className="w-full bg-[#FFD700] text-[#0A0A0A] font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-[#FFD700]/90 transition-all active:scale-95 disabled:opacity-50"
            >
              {status === 'loading' ? (
                <div className="w-5 h-5 border-2 border-[#0A0A0A]/20 border-t-[#0A0A0A] rounded-full animate-spin" />
              ) : (
                <>
                  <Send size={18} />
                  {buttonText}
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </section>
  );
};

export default RSVP;
