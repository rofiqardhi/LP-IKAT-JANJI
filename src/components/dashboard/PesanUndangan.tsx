import React, { useState, useEffect } from 'react';
import { MessageSquare, Save, Languages, RefreshCw } from 'lucide-react';
import { cn } from '../../lib/utils';
import { db, auth, OperationType, handleFirestoreError } from '../../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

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

export default function PesanUndangan() {
  const [pesan, setPesan] = useState(DEFAULT_MESSAGE_ID);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      if (!auth.currentUser) {
        // Fallback to localStorage if not logged in (though dashboard usually requires auth)
        const savedPesan = localStorage.getItem('pesan');
        if (savedPesan) setPesan(savedPesan);
        setIsLoading(false);
        return;
      }

      try {
        const settingsRef = doc(db, 'users', auth.currentUser.uid, 'settings', 'invitation');
        const settingsSnap = await getDoc(settingsRef);
        
        if (settingsSnap.exists()) {
          setPesan(settingsSnap.data().messageTemplate);
        } else {
          // Fallback to localStorage or default
          const savedPesan = localStorage.getItem('pesan');
          if (savedPesan) setPesan(savedPesan);
        }
      } catch (error) {
        console.error('Error fetching settings:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleSave = async () => {
    if (!auth.currentUser) {
      localStorage.setItem('pesan', pesan);
      alert('Pesan disimpan di browser (Belum login)');
      return;
    }

    setIsSaving(true);
    try {
      const settingsRef = doc(db, 'users', auth.currentUser.uid, 'settings', 'invitation');
      await setDoc(settingsRef, { 
        messageTemplate: pesan,
        updatedAt: new Date().toISOString()
      });
      localStorage.setItem('pesan', pesan); // Keep sync with localStorage for redundancy
      alert('Pesan berhasil disimpan ke database');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${auth.currentUser.uid}/settings/invitation`);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="h-[400px] flex items-center justify-center">
        <RefreshCw className="animate-spin text-[#FFD700]" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-white tracking-tight">Pesan Undangan</h2>
        <p className="text-gray-400 mt-1">Atur format pesan yang akan dikirimkan ke tamu undangan.</p>
      </div>

      <div className="bg-[#1A1A1A] p-8 rounded-[2rem] border border-white/5 shadow-2xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#FFD700]/10 rounded-xl flex items-center justify-center text-[#FFD700]">
            <MessageSquare size={24} />
          </div>
          <h3 className="text-xl font-bold text-white">Format Pesan</h3>
        </div>

        <div className="space-y-4">
          <p className="text-xs text-gray-500 leading-relaxed">
            Jangan mengganti kode <span className="text-[#FFD700] font-mono">[link-invitation]</span> dan <span className="text-[#FFD700] font-mono">[nama]</span>. 
            Sistem akan otomatis menggantinya dengan link undangan dan nama tamu masing-masing.
          </p>

          <textarea
            value={pesan}
            onChange={(e) => setPesan(e.target.value)}
            className="w-full h-80 p-6 bg-[#0A0A0A] border border-white/5 rounded-2xl focus:ring-2 focus:ring-[#FFD700]/20 focus:border-[#FFD700] outline-none transition-all text-white placeholder:text-gray-600 text-sm leading-relaxed font-sans"
            placeholder="Tulis pesan undangan di sini..."
          />

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setPesan(DEFAULT_MESSAGE_ID)}
              className="px-6 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs font-bold text-white hover:bg-white/10 transition-all flex items-center gap-2"
            >
              <Languages size={14} />
              INDONESIA
            </button>

            <button
              onClick={() =>
                setPesan(`Dear Mr/Mrs,
*[nama]*

We are pleased to invite you to our wedding.

📅 *Date:* ...
📍 *Location:* ...

For more info:
[link-invitation]

Thank you.`)
              }
              className="px-6 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs font-bold text-white hover:bg-white/10 transition-all flex items-center gap-2"
            >
              <Languages size={14} />
              ENGLISH
            </button>

            <button
              onClick={() => setPesan('')}
              className="px-6 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs font-bold text-white hover:bg-white/10 transition-all"
            >
              TEKS KOSONG
            </button>

            <button
              onClick={handleSave}
              disabled={isSaving}
              className="px-8 py-2.5 bg-[#FFD700] text-black rounded-xl text-xs font-bold hover:bg-white transition-all flex items-center gap-2 ml-auto shadow-lg shadow-[#FFD700]/10 disabled:opacity-50"
            >
              {isSaving ? <RefreshCw size={14} className="animate-spin" /> : <Save size={14} />}
              {isSaving ? 'MENYIMPAN...' : 'SIMPAN PERUBAHAN'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
