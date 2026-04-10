import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';

interface CountdownProps {
  data?: {
    targetDate?: string;
    title?: string;
    labels?: {
      days?: string;
      hours?: string;
      minutes?: string;
      seconds?: string;
    };
  };
}

const Countdown = ({ data = {} }: CountdownProps) => {
  const {
    targetDate,
    title,
    labels = {}
  } = data;

  const {
    days: daysLabel,
    hours: hoursLabel,
    minutes: minutesLabel,
    seconds: secondsLabel
  } = labels;

  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    if (!targetDate) return;

    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = new Date(targetDate).getTime() - now;

      if (distance < 0) {
        clearInterval(timer);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000),
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  const items = [
    { label: daysLabel, value: timeLeft.days },
    { label: hoursLabel, value: timeLeft.hours },
    { label: minutesLabel, value: timeLeft.minutes },
    { label: secondsLabel, value: timeLeft.seconds },
  ];

  if (!targetDate) return null;

  return (
    <section className="py-24 px-8 text-white text-center">
      <div className="space-y-12">
        <div className="space-y-2">
          {title && (
            <h2 className="text-2xl font-serif italic text-[#FFD700]">
              {title}
            </h2>
          )}
          <div className="w-8 h-[1px] bg-white/20 mx-auto" />
        </div>

        <div className="grid grid-cols-4 gap-3">
          {items.map((item, index) => (
            <motion.div
              key={item.label || index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl py-4 flex flex-col items-center justify-center aspect-square"
            >
              <span className="text-2xl font-bold text-[#FFD700]">{item.value}</span>
              {item.label && <span className="text-[9px] uppercase tracking-widest text-white/40 mt-1">{item.label}</span>}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Countdown;
