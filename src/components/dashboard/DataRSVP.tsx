import { useState } from 'react';
import { 
  Download, 
  RefreshCw, 
  Trash2, 
  Search,
  CheckCircle2,
  XCircle,
  Users
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface RSVPData {
  id: string;
  nama: string;
  kehadiran: 'HADIR' | 'TIDAK HADIR';
  jumlahTamu: number;
  ucapan: string;
  waktuSubmit: string;
}

const MOCK_RSVP: RSVPData[] = [
  { id: '1', nama: 'Siti Syariati Alie', kehadiran: 'TIDAK HADIR', jumlahTamu: 0, ucapan: 'Barakallah opikk uwiiiii m, selamat yaa... Bahagia selaluuuuu, maaf belum bisa hadir.', waktuSubmit: '2025-12-07 19:47:22' },
  { id: '2', nama: 'Ilham Syukriadi Pulungan', kehadiran: 'TIDAK HADIR', jumlahTamu: 0, ucapan: 'Selamat menikah Rofiiiqs dan Dwii, senang sekali dapat kabar bahagia dari kalian.', waktuSubmit: '2025-12-07 13:40:22' },
  { id: '3', nama: 'Danes Hamara', kehadiran: 'HADIR', jumlahTamu: 1, ucapan: 'sooo in love with this love letter. Happy wedding my lovely girl Uwi and my dearest Komti Bapak Rofiq.', waktuSubmit: '2025-11-11 14:04:58' },
];

export default function DataRSVP() {
  const [data, setData] = useState<RSVPData[]>(MOCK_RSVP);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = data.filter(item => 
    item.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.ucapan.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalHadir = data.filter(item => item.kehadiran === 'HADIR').length;
  const totalTidakHadir = data.filter(item => item.kehadiran === 'TIDAK HADIR').length;

  const handleDelete = (id: string) => {
    if (confirm('Hapus data RSVP ini?')) {
      setData(prev => prev.filter(item => item.id !== id));
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Data RSVP</h2>
          <p className="text-gray-400 mt-1">Pantau konfirmasi kehadiran tamu Anda secara real-time.</p>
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#1A1A1A] border border-white/5 p-6 rounded-[2rem] flex items-center justify-between shadow-xl">
          <div>
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">Total Respon</p>
            <p className="text-3xl font-bold text-white mt-1">{data.length}</p>
          </div>
          <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-gray-400">
            <Users size={24} />
          </div>
        </div>
        <div className="bg-[#1A1A1A] border border-white/5 p-6 rounded-[2rem] flex items-center justify-between shadow-xl">
          <div>
            <p className="text-[10px] font-bold text-green-500 uppercase tracking-[0.2em]">Akan Hadir</p>
            <p className="text-3xl font-bold text-white mt-1">{totalHadir}</p>
          </div>
          <div className="w-12 h-12 bg-green-500/10 rounded-2xl flex items-center justify-center text-green-500">
            <CheckCircle2 size={24} />
          </div>
        </div>
        <div className="bg-[#1A1A1A] border border-white/5 p-6 rounded-[2rem] flex items-center justify-between shadow-xl">
          <div>
            <p className="text-[10px] font-bold text-red-500 uppercase tracking-[0.2em]">Tidak Hadir</p>
            <p className="text-3xl font-bold text-white mt-1">{totalTidakHadir}</p>
          </div>
          <div className="w-12 h-12 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500">
            <XCircle size={24} />
          </div>
        </div>
      </div>

      <div className="bg-[#1A1A1A] rounded-[2rem] border border-white/5 shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-white/5 bg-white/5">
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
            <input
              type="text"
              placeholder="Cari nama atau ucapan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-6 py-3 bg-[#0A0A0A] border border-white/5 rounded-2xl focus:ring-2 focus:ring-[#FFD700]/20 focus:border-[#FFD700] outline-none transition-all text-white placeholder:text-gray-600"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0A0A0A]/50">
                <th className="px-8 py-5 text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">Tamu</th>
                <th className="px-8 py-5 text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">Status</th>
                <th className="px-8 py-5 text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">Ucapan</th>
                <th className="px-8 py-5 text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredData.map((item) => (
                <tr key={item.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-8 py-6">
                    <div className="font-bold text-white group-hover:text-[#FFD700] transition-colors">{item.nama}</div>
                    <div className="text-[10px] text-gray-500 mt-1 font-mono uppercase tracking-wider">{item.waktuSubmit}</div>
                  </td>
                  <td className="px-8 py-6">
                    <span className={cn(
                      "inline-flex items-center px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest",
                      item.kehadiran === 'HADIR' 
                        ? "bg-green-500/10 text-green-500 border border-green-500/20" 
                        : "bg-red-500/10 text-red-500 border border-red-500/20"
                    )}>
                      {item.kehadiran}
                      {item.jumlahTamu > 0 && ` (${item.jumlahTamu})`}
                    </span>
                  </td>
                  <td className="px-8 py-6 max-w-md">
                    <p className="text-sm text-gray-400 line-clamp-2 italic leading-relaxed">"{item.ucapan}"</p>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <button 
                      onClick={() => handleDelete(item.id)}
                      className="p-2.5 text-gray-600 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={20} />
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
