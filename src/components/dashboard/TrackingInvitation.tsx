import { useState } from 'react';
import { 
  RefreshCw, 
  Search,
  Eye,
  Link as LinkIcon,
  TrendingUp,
  Users,
  Download
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface TrackedLink {
  id: string;
  name: string;
  opened: number;
  firstTracked: string;
}

const MOCK_TRACKING: TrackedLink[] = [
  { id: '1', name: 'Nando', opened: 5, firstTracked: '2025-12-06 03:47:46' },
  { id: '2', name: 'AA', opened: 5, firstTracked: '2025-12-05 08:42:14' },
  { id: '3', name: 'BAIS Muhammda Rayhan', opened: 2, firstTracked: '2025-12-05 08:33:06' },
  { id: '4', name: 'TPG KAUR', opened: 28, firstTracked: '2025-12-05 07:24:14' },
];

export default function TrackingInvitation() {
  const [data, setData] = useState<TrackedLink[]>(MOCK_TRACKING);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = data.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalViews = data.reduce((acc, curr) => acc + curr.opened, 0);
  const uniqueLinks = data.length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Tracking Invitation</h2>
          <p className="text-gray-400 mt-1">Pantau siapa saja yang sudah membuka link undangan Anda secara real-time.</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button className="flex items-center gap-2 px-5 py-2.5 bg-[#1A1A1A] border border-white/5 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-white/5 transition-all">
            <Download size={16} className="text-[#FFD700]" />
            DOWNLOAD CSV
          </button>
          <button className="flex items-center gap-2 px-5 py-2.5 bg-[#FFD700] text-black rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-white transition-all shadow-lg shadow-[#FFD700]/10">
            <RefreshCw size={16} />
            REFRESH DATA
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#1A1A1A] border border-white/5 p-6 rounded-[2rem] flex items-center justify-between shadow-xl">
          <div>
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">Total Views</p>
            <p className="text-3xl font-bold text-white mt-1">{totalViews.toLocaleString()}</p>
          </div>
          <div className="w-12 h-12 bg-[#FFD700]/10 rounded-2xl flex items-center justify-center text-[#FFD700]">
            <TrendingUp size={24} />
          </div>
        </div>
        <div className="bg-[#1A1A1A] border border-white/5 p-6 rounded-[2rem] flex items-center justify-between shadow-xl">
          <div>
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">Unique Links</p>
            <p className="text-3xl font-bold text-white mt-1">{uniqueLinks.toLocaleString()}</p>
          </div>
          <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-gray-400">
            <Users size={24} />
          </div>
        </div>
      </div>

      <div className="bg-[#1A1A1A] rounded-[2rem] border border-white/5 shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-white/5 bg-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative max-w-md flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
            <input
              type="text"
              placeholder="Cari nama tamu..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-6 py-3 bg-[#0A0A0A] border border-white/5 rounded-2xl focus:ring-2 focus:ring-[#FFD700]/20 focus:border-[#FFD700] outline-none transition-all text-white placeholder:text-gray-600"
            />
          </div>
          <div className="text-[10px] text-gray-500 italic uppercase tracking-widest">
            *Data diperbarui secara real-time
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0A0A0A]/50">
                <th className="px-8 py-5 text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">Nama Tamu</th>
                <th className="px-8 py-5 text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">Opened</th>
                <th className="px-8 py-5 text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">First Tracked</th>
                <th className="px-8 py-5 text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredData.map((item) => (
                <tr key={item.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white/5 text-gray-500 rounded-xl flex items-center justify-center group-hover:bg-[#FFD700]/10 group-hover:text-[#FFD700] transition-colors">
                        <LinkIcon size={18} />
                      </div>
                      <span className="font-bold text-white group-hover:text-[#FFD700] transition-colors">{item.name}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className="inline-flex items-center px-3 py-1 rounded-lg text-[10px] font-bold bg-[#FFD700]/10 text-[#FFD700] border border-[#FFD700]/20">
                      {item.opened}x
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="text-[10px] text-gray-500 font-mono uppercase tracking-wider">{item.firstTracked}</div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <button className="p-2.5 text-gray-600 hover:text-[#FFD700] hover:bg-[#FFD700]/10 rounded-xl transition-all opacity-0 group-hover:opacity-100">
                      <Eye size={20} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
