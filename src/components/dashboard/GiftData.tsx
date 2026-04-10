import { useState } from 'react';
import { 
  Download, 
  RefreshCw, 
  Trash2, 
  Search,
  Plus,
  Wallet
} from 'lucide-react';

interface GiftRecord {
  id: string;
  nama: string;
  bankTujuan: string;
  jumlah: number;
  note: string;
  tanggal: string;
}

const MOCK_GIFTS: GiftRecord[] = [
  { id: '1', nama: 'Arya & Istri', bankTujuan: 'Bank Central Asia (BCA)', jumlah: 250000, note: 'Happy wedding rofiq dan dwi. Semoga samawa dan lancar rezekinya selalu.. Aamiinn', tanggal: '23 Jan 2026 08:22' },
  { id: '2', nama: 'alang cholembra', bankTujuan: 'Bank Negara Indonesia (BNI)', jumlah: 100000, note: '', tanggal: '09 Dec 2025 16:05' },
  { id: '3', nama: 'Ringki Herawanto', bankTujuan: 'Bank Central Asia (BCA)', jumlah: 50000, note: 'Selamat wek, maafkeun belum pacak datang, semoga samawa kawan🙏🏻', tanggal: '07 Dec 2025 23:15' },
];

export default function GiftData() {
  const [data, setData] = useState<GiftRecord[]>(MOCK_GIFTS);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = data.filter(item => 
    item.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.bankTujuan.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalGift = data.reduce((acc, curr) => acc + curr.jumlah, 0);

  const handleDelete = (id: string) => {
    if (confirm('Hapus data hadiah ini?')) {
      setData(prev => prev.filter(item => item.id !== id));
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Gift Data</h2>
          <p className="text-sm text-gray-500 mt-1 font-medium">Kelola data tanda kasih dari tamu Anda secara transparan.</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button className="flex items-center gap-2 px-5 py-2.5 bg-[#1A1A1A] border border-white/5 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-white/5 transition-all">
            <Download size={16} className="text-[#FFD700]" />
            CSV
          </button>
          <button className="flex items-center gap-2 px-5 py-2.5 bg-[#1A1A1A] border border-white/5 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-white/5 transition-all">
            <Plus size={16} className="text-[#FFD700]" />
            Tambah Data
          </button>
          <button className="flex items-center gap-2 px-5 py-2.5 bg-[#FFD700] text-black rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-yellow-500 transition-all shadow-lg shadow-[#FFD700]/10">
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      <div className="bg-[#1A1A1A] border border-white/5 p-8 rounded-[2rem] flex items-center justify-between group hover:border-[#FFD700]/30 transition-all">
        <div>
          <p className="text-[10px] font-bold text-[#FFD700] uppercase tracking-[0.2em]">Total Tanda Kasih</p>
          <p className="text-5xl font-bold text-white mt-2">
            Rp {totalGift.toLocaleString('id-ID')}
          </p>
        </div>
        <div className="w-20 h-20 bg-[#FFD700]/10 text-[#FFD700] rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
          <Wallet size={40} />
        </div>
      </div>

      <div className="bg-[#1A1A1A] rounded-2xl shadow-xl border border-white/5 overflow-hidden">
        <div className="p-6 border-b border-white/5 bg-white/2">
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600" size={18} />
            <input
              type="text"
              placeholder="Cari nama atau bank..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-[#0A0A0A]/50 border border-white/5 rounded-xl focus:ring-2 focus:ring-[#FFD700]/20 focus:border-[#FFD700] outline-none transition-all text-sm text-white placeholder:text-gray-600"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/2">
                <th className="px-8 py-5 text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">Pengirim</th>
                <th className="px-8 py-5 text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">Bank Tujuan</th>
                <th className="px-8 py-5 text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">Jumlah</th>
                <th className="px-8 py-5 text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredData.map((item) => (
                <tr key={item.id} className="hover:bg-white/2 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="font-bold text-white text-sm">{item.nama}</div>
                    <div className="text-[10px] text-gray-600 mt-1 font-mono">{item.tanggal}</div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="text-sm text-gray-400 font-medium">{item.bankTujuan}</div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="text-sm font-bold text-[#FFD700]">Rp {item.jumlah.toLocaleString('id-ID')}</div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <button 
                      onClick={() => handleDelete(item.id)}
                      className="p-2.5 text-gray-600 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={18} />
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
