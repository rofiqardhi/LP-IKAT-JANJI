import React, { useState, useEffect, useRef } from 'react';
import { 
  FileSpreadsheet, 
  Users, 
  MoreVertical, 
  Video,
  FileText,
  Instagram,
  Copy,
  Share2,
  Trash2,
  MessageCircle,
  RefreshCw
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';
import { db, auth, OperationType, handleFirestoreError } from '../../lib/firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  writeBatch,
  getDoc
} from 'firebase/firestore';

interface Guest {
  id: string;
  nama: string;
  nomor: string;
  jumlah: string;
  createdAt?: string;
}

const DEFAULT_MESSAGE_ID = `Kepada Yth. Bapak/Ibu/Saudara/i,
*[nama]*

Dengan penuh rasa syukur dan kebahagiaan, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami yang akan diselenggarakan pada:

📅 *Hari, Tanggal:* …
📍 *Tempat:* …

Merupakan suatu kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu pada hari yang berbahagia ini.

Untuk informasi lebih lanjut silakan kunjungi link berikut:

[link-invitation]

Terima kasih atas perhatian dan doa restunya.
Hormat kami,

*Alex & Sherly*`;

export default function KirimUndangan() {
  const [nomorTujuan, setNomorTujuan] = useState('');
  const [pesan, setPesan] = useState(DEFAULT_MESSAGE_ID);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [isImporting, setIsImporting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeGuestMenu, setActiveGuestMenu] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Sync with Firestore
  useEffect(() => {
    let unsubscribeGuests: () => void = () => {};

    const initSync = async () => {
      if (!auth.currentUser) {
        // Fallback to localStorage
        const savedPesan = localStorage.getItem('pesan');
        if (savedPesan) setPesan(savedPesan);
        const savedGuests = localStorage.getItem('daftarKontak');
        if (savedGuests) setGuests(JSON.parse(savedGuests));
        setIsLoading(false);
        return;
      }

      const userId = auth.currentUser.uid;

      // 1. Fetch Message Template
      try {
        const settingsRef = doc(db, 'users', userId, 'settings', 'invitation');
        const settingsSnap = await getDoc(settingsRef);
        if (settingsSnap.exists()) {
          setPesan(settingsSnap.data().messageTemplate);
        } else {
          const savedPesan = localStorage.getItem('pesan');
          if (savedPesan) setPesan(savedPesan);
        }
      } catch (error) {
        console.error('Error fetching settings:', error);
      }

      // 2. Listen to Guests List
      const guestsRef = collection(db, 'users', userId, 'guests');
      const q = query(guestsRef, orderBy('createdAt', 'desc'));
      
      unsubscribeGuests = onSnapshot(q, (snapshot) => {
        const guestData = snapshot.docs.map(doc => ({
          ...doc.data(),
          id: doc.id
        })) as Guest[];
        setGuests(guestData);
        setIsLoading(false);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, `users/${userId}/guests`);
      });
    };

    initSync();
    return () => unsubscribeGuests();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveGuestMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleExcelImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws, { header: ['nama', 'nomor', 'maks'], range: 1 }) as any[];

        const formatted = data
          .filter(row => row.nama)
          .map(row => {
            let res = row.nama;
            if (row.nomor) res += ` - ${row.nomor}`;
            if (row.maks) res += ` - ${row.maks}`;
            return res;
          })
          .join('\n');

        setNomorTujuan(formatted);
      } catch (err) {
        alert('Gagal mengimport file Excel');
      } finally {
        setIsImporting(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsBinaryString(file);
  };

  const downloadExample = () => {
    const data = [
      ['nama', 'nomor', 'maks'],
      ['Yanto Nurdin', '628937162810', '1'],
      ['Rahman Amin', '628862527392', '3'],
      ['Petruk Suleman', '628566467297', '2']
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    XLSX.writeFile(wb, "Format_Kirim_Undangan.xlsx");
  };

  const openTutorial = () => {
    window.open('https://www.youtube.com/watch?v=dQw4w9WgXcQ', '_blank');
  };

  const buatDaftar = async () => {
    if (!nomorTujuan.trim()) return;

    const lines = nomorTujuan.split('\n').filter(l => l.trim());
    const newGuests: Guest[] = lines.map(line => {
      const parts = line.split('-').map(p => p.trim());
      let nama = parts[0];
      let nomor = '';
      let jumlah = '';

      if (parts.length === 3) {
        nomor = parts[1];
        jumlah = parts[2];
      } else if (parts.length === 2) {
        const secondPart = parts[1];
        const cleanNum = secondPart.replace(/\D/g, '');
        if (cleanNum.length > 3) {
          nomor = secondPart;
        } else {
          jumlah = secondPart;
        }
      }

      return {
        id: Math.random().toString(36).substr(2, 9),
        nama,
        nomor,
        jumlah,
        createdAt: new Date().toISOString()
      };
    });

    if (!auth.currentUser) {
      setGuests(prev => [...newGuests, ...prev]);
      setNomorTujuan('');
      return;
    }

    // Save to Firestore
    try {
      const batch = writeBatch(db);
      newGuests.forEach(guest => {
        const guestRef = doc(db, 'users', auth.currentUser!.uid, 'guests', guest.id);
        batch.set(guestRef, guest);
      });
      await batch.commit();
      setNomorTujuan('');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${auth.currentUser.uid}/guests`);
    }
  };

  const getInvitationMessage = (guest: Guest) => {
    const urlId = new URLSearchParams(window.location.search).get('id') || 'rofiqdwi';
    let msg = pesan.replace(/\[nama\]/g, guest.nama);
    if (msg.includes('[link-invitation]')) {
      const encodedNama = encodeURIComponent(guest.nama);
      const baseUrl = `https://groovepublic.com/${urlId}?to=${encodedNama}`;
      const finalUrl = guest.jumlah ? `${baseUrl}&max=${guest.jumlah}` : baseUrl;
      msg = msg.replace('[link-invitation]', finalUrl);
    }
    return msg;
  };

  const handleWhatsApp = (guest: Guest) => {
    const msg = getInvitationMessage(guest);
    let phone = guest.nomor.replace(/\D/g, '');
    if (phone.startsWith('0')) phone = '62' + phone.substring(1);
    if (!phone.startsWith('62') && phone.length > 0) phone = '62' + phone;
    
    const url = phone 
      ? `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
    setActiveGuestMenu(null);
  };

  const handleInstagram = (guest: Guest) => {
    const msg = getInvitationMessage(guest);
    const url = `instagram://sharesheet?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
    setActiveGuestMenu(null);
  };

  const handleCopy = (guest: Guest) => {
    const msg = getInvitationMessage(guest);
    navigator.clipboard.writeText(msg).then(() => {
      alert('Pesan berhasil disalin ke clipboard');
    });
    setActiveGuestMenu(null);
  };

  const handleShare = (guest: Guest) => {
    const msg = getInvitationMessage(guest);
    if (navigator.share) {
      navigator.share({
        text: msg,
      }).catch(console.error);
    } else {
      handleCopy(guest);
    }
    setActiveGuestMenu(null);
  };

  const deleteGuest = async (id: string) => {
    if (!auth.currentUser) {
      setGuests(prev => prev.filter(g => g.id !== id));
      setActiveGuestMenu(null);
      return;
    }

    try {
      await deleteDoc(doc(db, 'users', auth.currentUser.uid, 'guests', id));
      setActiveGuestMenu(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${auth.currentUser.uid}/guests/${id}`);
    }
  };

  const clearAll = async () => {
    if (!auth.currentUser) {
      setGuests([]);
      return;
    }

    if (!confirm('Hapus semua tamu?')) return;

    try {
      const batch = writeBatch(db);
      guests.forEach(guest => {
        const guestRef = doc(db, 'users', auth.currentUser!.uid, 'guests', guest.id);
        batch.delete(guestRef);
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${auth.currentUser.uid}/guests`);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
      {/* Left Panel: Form */}
      <div className="lg:col-span-7 space-y-8 bg-[#1A1A1A] p-8 rounded-[2rem] border border-white/5 shadow-2xl">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold text-white tracking-tight">Kirim undangan</h2>
          <p className="text-gray-400 leading-relaxed">
            Untuk mengirim undangan anda dapat menggunakan halaman ini, untuk langkah penggunaan klik panduan
          </p>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFD700]">Catatan</h3>
            <ul className="space-y-2 text-sm text-gray-400 list-disc pl-4">
              <li>Daftar tamu yang di buat tersimpan di browser jika dibuka di device lain daftar tamu perlu di import lagi (dibuat lagi)</li>
              <li>Pastikan menggunakan whatsapp app agar saat di whatsapp muncul thumbnail (foto) cover link</li>
              <li>Jika ingin mengirimkan ke Instagram klik titik tiga disamping daftar tamu pilih copy kemudian paste ke DM penerima (tidak perlu menyertakan nomor hp)</li>
            </ul>
          </div>

          <div className="flex flex-wrap gap-6 pt-2">
            <button 
              onClick={downloadExample}
              className="flex items-center gap-2 text-xs font-bold text-[#FFD700] hover:text-white transition-colors group"
            >
              <FileText size={16} className="group-hover:scale-110 transition-transform" />
              CONTOH FILE
            </button>
            <button 
              onClick={openTutorial}
              className="flex items-center gap-2 text-xs font-bold text-[#FFD700] hover:text-white transition-colors group"
            >
              <Video size={16} className="group-hover:scale-110 transition-transform" />
              VIDEO TUTORIAL
            </button>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-bold text-gray-300">Nomor Tujuan</label>
            <textarea
              value={nomorTujuan}
              onChange={(e) => setNomorTujuan(e.target.value)}
              placeholder="Alex Saputra - 081215778899 - 2"
              className="w-full h-32 p-5 bg-[#0A0A0A] border border-white/5 rounded-2xl focus:ring-2 focus:ring-[#FFD700]/20 focus:border-[#FFD700] outline-none transition-all text-white placeholder:text-gray-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleExcelImport}
              accept=".xlsx,.xls"
              className="hidden" 
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={isImporting}
              className="py-4 bg-[#FFD700]/5 border border-[#FFD700]/20 rounded-2xl text-[#FFD700] hover:bg-[#FFD700]/10 transition-all flex items-center justify-center gap-3 text-sm font-bold uppercase tracking-widest"
            >
              <FileSpreadsheet size={20} />
              {isImporting ? 'IMPORTING...' : 'IMPORT EXCEL'}
            </button>
            <button 
              onClick={buatDaftar}
              className="py-4 bg-[#FFD700] text-black rounded-2xl font-bold uppercase tracking-widest hover:bg-white transition-all shadow-lg shadow-[#FFD700]/10 flex items-center justify-center gap-3 text-sm"
            >
              <Users size={20} />
              BUAT DAFTAR
            </button>
          </div>
        </div>
      </div>

      {/* Right Panel: List */}
      <div className="lg:col-span-5 flex flex-col bg-[#1A1A1A] rounded-[2rem] border border-white/5 shadow-2xl overflow-hidden">
        <div className="p-8 border-b border-white/5 flex items-center justify-between">
          <h3 className="text-xl font-bold text-white">Guests List</h3>
          {guests.length > 0 && (
            <button 
              onClick={clearAll}
              className="text-xs font-bold text-red-500 hover:text-red-400 transition-colors"
            >
              Hapus Semua
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <AnimatePresence initial={false}>
            {isLoading ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-600 space-y-4 py-20">
                <RefreshCw size={48} className="animate-spin" strokeWidth={1} />
                <p className="text-sm font-medium">Memuat tamu...</p>
              </div>
            ) : guests.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-600 space-y-4 py-20">
                <Users size={48} strokeWidth={1} />
                <p className="text-sm font-medium">Belum ada tamu</p>
              </div>
            ) : (
              guests.map((guest) => (
                <motion.div
                  key={guest.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex items-center justify-between p-5 bg-[#0A0A0A]/50 border border-white/5 rounded-2xl hover:border-[#FFD700]/30 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-[#FFD700]/10 text-[#FFD700] rounded-xl flex items-center justify-center font-bold text-sm border border-[#FFD700]/20">
                      {guest.nama.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-sm group-hover:text-[#FFD700] transition-colors">{guest.nama}</h4>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {guest.nomor || 'No number'} • {guest.jumlah || '1'} orang
                      </p>
                    </div>
                  </div>

                  <div className="relative">
                    <button 
                      onClick={() => setActiveGuestMenu(activeGuestMenu === guest.id ? null : guest.id)}
                      className={cn(
                        "p-2 rounded-xl transition-all",
                        activeGuestMenu === guest.id ? "bg-[#FFD700] text-black" : "text-gray-500 hover:text-white hover:bg-white/5"
                      )}
                    >
                      <MoreVertical size={20} />
                    </button>

                    <AnimatePresence>
                      {activeGuestMenu === guest.id && (
                        <motion.div
                          ref={menuRef}
                          initial={{ opacity: 0, scale: 0.95, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: 10 }}
                          className="absolute right-0 top-full mt-2 w-48 bg-[#1A1A1A] border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden py-2"
                        >
                          <button 
                            onClick={() => handleWhatsApp(guest)}
                            className="w-full px-4 py-3 flex items-center gap-3 text-sm text-white hover:bg-[#FFD700]/10 hover:text-[#FFD700] transition-all"
                          >
                            <MessageCircle size={16} />
                            WhatsApp
                          </button>
                          <button 
                            onClick={() => handleInstagram(guest)}
                            className="w-full px-4 py-3 flex items-center gap-3 text-sm text-white hover:bg-[#FFD700]/10 hover:text-[#FFD700] transition-all"
                          >
                            <Instagram size={16} />
                            Instagram
                          </button>
                          <button 
                            onClick={() => handleCopy(guest)}
                            className="w-full px-4 py-3 flex items-center gap-3 text-sm text-white hover:bg-[#FFD700]/10 hover:text-[#FFD700] transition-all"
                          >
                            <Copy size={16} />
                            Copy
                          </button>
                          <button 
                            onClick={() => handleShare(guest)}
                            className="w-full px-4 py-3 flex items-center gap-3 text-sm text-white hover:bg-[#FFD700]/10 hover:text-[#FFD700] transition-all"
                          >
                            <Share2 size={16} />
                            Share
                          </button>
                          <div className="h-px bg-white/5 my-1" />
                          <button 
                            onClick={() => deleteGuest(guest.id)}
                            className="w-full px-4 py-3 flex items-center gap-3 text-sm text-red-500 hover:bg-red-500/10 transition-all"
                          >
                            <Trash2 size={16} />
                            Delete
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
