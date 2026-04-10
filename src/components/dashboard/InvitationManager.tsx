import React, { useState, useEffect } from 'react';
import { 
  Download, 
  Play, 
  FileText, 
  Upload, 
  MoreVertical, 
  MessageCircle, 
  Instagram, 
  Copy, 
  Share2, 
  Trash2,
  Plus,
  CheckCircle2,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';
import { db, auth, handleFirestoreError, OperationType } from '../../lib/firebase';
import { collection, query, where, getDocs, onSnapshot } from 'firebase/firestore';

interface Guest {
  id: string;
  name: string;
  phone: string;
  maxGuests: number;
}

export const InvitationManager = () => {
  const [targetNumbers, setTargetNumbers] = useState('');
  const [invitationId, setInvitationId] = useState<string | null>(null);
  const [messageTemplate, setMessageTemplate] = useState(`Kepada Yth. Bapak/Ibu/Saudara/i,
*[nama]*

Dengan penuh rasa syukur dan kebahagiaan, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami yang akan diselenggarakan pada:

📅 *Hari, Tanggal:* …
📍 *Tempat:* …

Merupakan suatu kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu pada hari yang berbahagia ini.

Untuk informasi lebih lanjut silakan kunjungi link berikut:

[link-invitation]

Terima kasih atas perhatian dan doa restunya.
Hormat kami,

*Alex & Sherly*`);

  const [guests, setGuests] = useState<Guest[]>([
    { id: '1', name: 'Shandy Aulia', phone: '628121539388', maxGuests: 1 },
    { id: '2', name: 'Kevin P', phone: '6281327555133', maxGuests: 2 },
    { id: '3', name: 'Richo Pendi S', phone: '628519892184', maxGuests: 5 },
  ]);

  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  useEffect(() => {
    let unsubscribe: () => void = () => {};

    const fetchInvitation = async () => {
      const dummyUser = localStorage.getItem('dummy_user');
      const currentUser = auth.currentUser || (dummyUser ? JSON.parse(dummyUser) : null);
      
      if (!currentUser) return;
      
      try {
        const q = query(
          collection(db, 'invitations'), 
          where('ownerId', '==', currentUser.uid)
        );
        
        unsubscribe = onSnapshot(q, (querySnapshot) => {
          if (!querySnapshot.empty) {
            setInvitationId(querySnapshot.docs[0].id);
          }
        }, (error) => {
          handleFirestoreError(error, OperationType.GET, 'invitations');
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'invitations');
      }
    };

    fetchInvitation();
    return () => unsubscribe();
  }, [auth.currentUser]);

  const handleDownloadTemplate = () => {
    const csvContent = "data:text/csv;charset=utf-8,nama,nomor,maks\nShandy Aulia,628121539388,1\nKevin P,6281327555133,2\nRicho Pendi S,628519892184,5";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "template_undangan_ikatjanji.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n').slice(1); // Skip header
      const newGuests: Guest[] = lines
        .map(line => {
          const [name, phone, max] = line.split(',').map(p => p.trim());
          if (!name || !phone) return null;
          return {
            id: Math.random().toString(36).substr(2, 9),
            name,
            phone,
            maxGuests: parseInt(max) || 1
          };
        })
        .filter((g): g is Guest => g !== null);

      setGuests([...guests, ...newGuests]);
    };
    reader.readAsText(file);
  };

  const handleGenerateList = () => {
    if (!targetNumbers.trim()) return;
    
    const lines = targetNumbers.split('\n');
    const newGuests: Guest[] = lines.map(line => {
      // Format: Nama - Nomor - Maks
      const parts = line.split('-').map(p => p.trim());
      if (parts.length < 2) return null;
      return {
        id: Math.random().toString(36).substr(2, 9),
        name: parts[0],
        phone: parts[1],
        maxGuests: parseInt(parts[2]) || 1
      };
    }).filter((g): g is Guest => g !== null);

    setGuests([...guests, ...newGuests]);
    setTargetNumbers('');
  };

  const handleDeleteGuest = (id: string) => {
    setGuests(guests.filter(g => g.id !== id));
    setActiveMenu(null);
  };

  const handleClearAll = () => {
    if (window.confirm('Hapus semua daftar tamu?')) {
      setGuests([]);
    }
  };

  const getFormattedMessage = (guest: Guest) => {
    const baseUrl = window.location.origin;
    const invitationLink = invitationId 
      ? `${baseUrl}/preview/${invitationId}?to=${encodeURIComponent(guest.name)}&max=${guest.maxGuests}`
      : `(Publish undangan dulu untuk mendapatkan link)`;
      
    return messageTemplate
      .replace(/\[nama\]/g, guest.name)
      .replace(/\[link-invitation\]/g, invitationLink);
  };

  const handleWhatsApp = (guest: Guest) => {
    const text = getFormattedMessage(guest);
    const url = `https://api.whatsapp.com/send?phone=${guest.phone}&text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const handleInstagram = (guest: Guest) => {
    const text = getFormattedMessage(guest);
    const url = `instagram://sharesheet?text=${encodeURIComponent(text)}`;
    window.location.href = url;
  };

  const handleCopy = (guest: Guest) => {
    const text = getFormattedMessage(guest);
    navigator.clipboard.writeText(text);
    alert('Pesan berhasil disalin!');
    setActiveMenu(null);
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      {/* Left Column: Form */}
      <div className="space-y-8">
        <div className="glass-card p-8 bg-[#1A1A1A] border-white/5">
          <h2 className="text-2xl font-bold mb-4">Kirim undangan</h2>
          <p className="text-sm text-white/60 mb-6 leading-relaxed">
            Untuk mengirim undangan anda dapat menggunakan halaman ini, untuk langkah penggunaan klik panduan
          </p>

          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold text-white/40 uppercase tracking-widest mb-4">Catatan</h3>
              <ul className="space-y-2 text-xs text-white/60 list-disc pl-4">
                <li>Daftar tamu yang di buat tersimpan di browser jika dibuka di device lain daftar tamu perlu di import lagi (dibuat lagi)</li>
                <li>Pastikan menggunakan whatsapp app agar saat di whatsapp muncul thumbnail (foto) cover link</li>
                <li>Jika ingin mengirimkan ke Instagram klik titik tiga disamping daftar tamu pilih copy kemudian paste ke DM penerima (tidak perlu menyertakan nomor hp)</li>
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
              <button 
                onClick={handleDownloadTemplate}
                className="text-[#FFD700] hover:underline flex items-center gap-1"
              >
                <Download size={14} /> Contoh File
              </button>
              <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="text-[#FFD700] hover:underline flex items-center gap-1">
                <Play size={14} /> Video Tutorial
              </a>
            </div>

            <div className="space-y-4">
              <label className="block text-sm font-bold">Nomor Tujuan</label>
              <textarea 
                value={targetNumbers}
                onChange={(e) => setTargetNumbers(e.target.value)}
                placeholder="Alex Saputra - 081215778899 - 2"
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 focus:outline-none focus:border-[#FFD700] transition-colors resize-none h-32 text-sm"
              />
              <input 
                type="file" 
                id="excel-import" 
                className="hidden" 
                accept=".csv,.xlsx,.xls"
                onChange={handleImportFile}
              />
              <button 
                onClick={() => document.getElementById('excel-import')?.click()}
                className="w-full py-4 bg-[#FFD700]/10 text-[#FFD700] border border-[#FFD700]/20 font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-[#FFD700]/20 transition-all"
              >
                <Upload size={18} /> Import Excel
              </button>
            </div>
          </div>
        </div>

        <div className="glass-card p-8 bg-[#1A1A1A] border-white/5">
          <h2 className="text-xl font-bold mb-4">Pesan</h2>
          <p className="text-xs text-white/40 mb-6">
            Jangan mengganti kode [link-invitation] dan [nama] dengan link undangan. Link undangan tidak perlu dicantumkan di form pesan.
          </p>

          <div className="space-y-6">
            <textarea 
              value={messageTemplate}
              onChange={(e) => setMessageTemplate(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 focus:outline-none focus:border-[#FFD700] transition-colors resize-none h-64 text-sm leading-relaxed"
            />

            <div className="flex flex-wrap gap-3">
              <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-xs font-bold hover:bg-white/10 transition-colors">IND</button>
              <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-xs font-bold hover:bg-white/10 transition-colors">ENG</button>
              <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-xs font-bold hover:bg-white/10 transition-colors">Teks Saya</button>
              <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-xs font-bold hover:bg-white/10 transition-colors">Simpan</button>
            </div>

            <button 
              onClick={handleGenerateList}
              className="w-full py-4 bg-[#FFD700] text-[#0A0A0A] font-bold rounded-xl text-lg hover:scale-[1.02] transition-transform shadow-[0_0_20px_-5px_rgba(255,215,0,0.3)]"
            >
              Buat daftar
            </button>
          </div>
        </div>
      </div>

      {/* Right Column: Guest List */}
      <div className="glass-card bg-[#1A1A1A] border-white/5 flex flex-col h-[calc(100vh-120px)] sticky top-8">
        <div className="p-8 border-b border-white/5 flex items-center justify-between">
          <h2 className="text-xl font-bold">Guests List</h2>
          <button 
            onClick={handleClearAll}
            className="text-xs font-bold text-red-400 hover:underline"
          >
            Hapus Semua
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
          {guests.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-white/20">
              <Plus size={48} strokeWidth={1} className="mb-4" />
              <p className="text-sm">Belum ada daftar tamu</p>
            </div>
          ) : (
            guests.map((guest) => (
              <div 
                key={guest.id}
                className="group p-4 rounded-xl bg-white/5 border border-white/5 hover:border-[#FFD700]/30 transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#FFD700]/10 flex items-center justify-center text-[#FFD700] font-bold text-sm shrink-0">
                    {guest.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                  </div>
                  <div>
                    <div className="font-bold text-sm text-white group-hover:text-[#FFD700] transition-colors">{guest.name}</div>
                    <div className="text-xs text-white/40">{guest.phone} - {guest.maxGuests} orang</div>
                  </div>
                </div>

                <div className="relative">
                  <button 
                    onClick={() => setActiveMenu(activeMenu === guest.id ? null : guest.id)}
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white/40 hover:bg-white/10 hover:text-white transition-all"
                  >
                    <MoreVertical size={20} />
                  </button>

                  <AnimatePresence>
                    {activeMenu === guest.id && (
                      <>
                        <div 
                          className="fixed inset-0 z-20" 
                          onClick={() => setActiveMenu(null)}
                        />
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9, y: 10 }}
                          className="absolute right-0 top-full mt-2 w-48 bg-[#2A2A2A] border border-white/10 rounded-xl shadow-2xl z-30 overflow-hidden"
                        >
                          <button 
                            onClick={() => handleWhatsApp(guest)}
                            className="w-full px-4 py-3 flex items-center gap-3 text-sm text-white/80 hover:bg-[#FFD700] hover:text-[#0A0A0A] transition-colors"
                          >
                            <MessageCircle size={16} /> WhatsApp
                          </button>
                          <button 
                            onClick={() => handleInstagram(guest)}
                            className="w-full px-4 py-3 flex items-center gap-3 text-sm text-white/80 hover:bg-[#FFD700] hover:text-[#0A0A0A] transition-colors"
                          >
                            <Instagram size={16} /> Instagram
                          </button>
                          <button 
                            onClick={() => handleCopy(guest)}
                            className="w-full px-4 py-3 flex items-center gap-3 text-sm text-white/80 hover:bg-[#FFD700] hover:text-[#0A0A0A] transition-colors"
                          >
                            <Copy size={16} /> Copy
                          </button>
                          <button 
                            onClick={() => {}}
                            className="w-full px-4 py-3 flex items-center gap-3 text-sm text-white/80 hover:bg-[#FFD700] hover:text-[#0A0A0A] transition-colors"
                          >
                            <Share2 size={16} /> Share
                          </button>
                          <div className="h-px bg-white/5" />
                          <button 
                            onClick={() => handleDeleteGuest(guest.id)}
                            className="w-full px-4 py-3 flex items-center gap-3 text-sm text-red-400 hover:bg-red-400 hover:text-white transition-colors"
                          >
                            <Trash2 size={16} /> Delete
                          </button>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
