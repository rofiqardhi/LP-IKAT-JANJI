import React from 'react';
import { MessageCircle } from 'lucide-react';

export const WhatsAppFloating = () => {
  const phoneNumber = '628121539388';
  const message = 'Halo Admin IkatJanji, saya ingin bertanya tentang undangan digital.';
  const whatsappUrl = `https://api.whatsapp.com/send?phone=${phoneNumber}&text=${encodeURIComponent(message)}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 group"
      aria-label="Hubungi Admin WhatsApp"
    >
      <div className="relative">
        {/* Pulse Effect */}
        <div className="absolute inset-0 bg-green-500 rounded-full animate-ping opacity-25 group-hover:opacity-40" />
        
        {/* Button */}
        <div className="relative bg-green-500 text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-all duration-300 neon-green-glow flex items-center justify-center">
          <MessageCircle size={28} fill="currentColor" />
        </div>

        {/* Tooltip */}
        <div className="absolute bottom-full right-0 mb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
          <div className="bg-white text-black text-xs font-bold px-4 py-2 rounded-xl shadow-xl whitespace-nowrap border border-black/5">
            Hubungi Admin
            <div className="absolute top-full right-6 w-2 h-2 bg-white rotate-45 -translate-y-1" />
          </div>
        </div>
      </div>
    </a>
  );
};
