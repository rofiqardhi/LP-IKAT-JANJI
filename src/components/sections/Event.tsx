import React from 'react';
import { motion } from 'motion/react';
import { Calendar, MapPin, Clock, ExternalLink } from 'lucide-react';

interface EventProps {
  data?: {
    title?: string;
    date?: string;
    time?: string;
    locationName?: string;
    address?: string;
    googleMapsUrl?: string;
    dateLabel?: string;
    timeLabel?: string;
    locationLabel?: string;
    buttonText?: string;
  };
}

const Event = ({ data = {} }: EventProps) => {
  const {
    title,
    date,
    time,
    locationName,
    address,
    googleMapsUrl,
    dateLabel,
    timeLabel,
    locationLabel,
    buttonText
  } = data;

  return (
    <section className="py-24 px-8 text-white">
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        className="bg-white/5 backdrop-blur-md border border-white/10 rounded-[40px] p-10 space-y-10 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#FFD700]/10 blur-3xl rounded-full -mr-16 -mt-16" />
        
        <div className="text-center space-y-2">
          {title && <h2 className="text-3xl font-serif italic text-[#FFD700]">{title}</h2>}
          <div className="w-12 h-[1px] bg-white/20 mx-auto mt-4" />
        </div>

        <div className="space-y-8">
          <div className="flex items-start gap-6">
            <div className="w-12 h-12 bg-[#FFD700]/10 rounded-2xl flex items-center justify-center shrink-0">
              <Calendar className="text-[#FFD700]" size={20} />
            </div>
            <div className="space-y-1">
              {dateLabel && <p className="text-[10px] uppercase tracking-widest text-white/40">{dateLabel}</p>}
              {date && <p className="text-sm font-medium">{date}</p>}
            </div>
          </div>

          <div className="flex items-start gap-6">
            <div className="w-12 h-12 bg-[#FFD700]/10 rounded-2xl flex items-center justify-center shrink-0">
              <Clock className="text-[#FFD700]" size={20} />
            </div>
            <div className="space-y-1">
              {timeLabel && <p className="text-[10px] uppercase tracking-widest text-white/40">{timeLabel}</p>}
              {time && <p className="text-sm font-medium">{time}</p>}
            </div>
          </div>

          <div className="flex items-start gap-6">
            <div className="w-12 h-12 bg-[#FFD700]/10 rounded-2xl flex items-center justify-center shrink-0">
              <MapPin className="text-[#FFD700]" size={20} />
            </div>
            <div className="space-y-1">
              {locationLabel && <p className="text-[10px] uppercase tracking-widest text-white/40">{locationLabel}</p>}
              {locationName && <p className="text-sm font-bold text-[#FFD700]">{locationName}</p>}
              {address && <p className="text-[11px] text-white/60 leading-relaxed">{address}</p>}
            </div>
          </div>
        </div>

        {googleMapsUrl && (
          <motion.a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full bg-white/10 hover:bg-white/20 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all border border-white/10"
          >
            <ExternalLink size={18} />
            {buttonText}
          </motion.a>
        )}
      </motion.div>
    </section>
  );
};

export default Event;
