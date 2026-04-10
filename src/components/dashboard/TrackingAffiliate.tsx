import React from 'react';
import { Search, TrendingUp, Users, DollarSign } from 'lucide-react';

export const TrackingAffiliate = () => {
  const stats = [
    { label: 'Total Affiliate', value: '12', icon: Users, color: 'text-blue-500' },
    { label: 'Klik Link', value: '1,240', icon: Search, color: 'text-[#FFD700]' },
    { label: 'Konversi', value: '85', icon: TrendingUp, color: 'text-green-500' },
    { label: 'Estimasi Komisi', value: 'Rp 4.250.000', icon: DollarSign, color: 'text-purple-500' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-2">Tracking Affiliate</h1>
          <p className="text-white/40 text-sm">Pantau performa dan komisi dari program affiliate IkatJanji.</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="glass-card p-6 bg-white/5 border-white/5">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center ${stat.color}`}>
                <stat.icon size={24} />
              </div>
              <div>
                <p className="text-xs font-bold text-white/40 uppercase tracking-widest mb-1">{stat.label}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Placeholder Table */}
      <div className="glass-card bg-white/5 border-white/5 overflow-hidden">
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <h3 className="font-bold">Daftar Performa Affiliate</h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" size={16} />
            <input 
              type="text" 
              placeholder="Cari affiliate..."
              className="bg-black/40 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-[#FFD700] transition-colors"
            />
          </div>
        </div>
        <div className="p-12 text-center text-white/20">
          <TrendingUp size={48} className="mx-auto mb-4 opacity-20" />
          <p>Data affiliate akan segera hadir.</p>
          <p className="text-xs mt-2 italic">Sedang dalam pengembangan...</p>
        </div>
      </div>
    </div>
  );
};
