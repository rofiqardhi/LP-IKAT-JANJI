import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { DynamicEngineTemplate } from './templates/DynamicEngineTemplate';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

export const Preview = () => {
  const { id } = useParams();
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInvitation = async () => {
      if (!id) return;
      
      try {
        // First check localStorage for demo invitations
        const demoInvitations = JSON.parse(localStorage.getItem('demo_invitations') || '{}');
        if (demoInvitations[id]) {
          setData(demoInvitations[id]);
          setIsLoading(false);
          return;
        }

        const docRef = doc(db, 'invitations', id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setData(docSnap.data());
        } else {
          setError('Undangan tidak ditemukan.');
        }
      } catch (err) {
        // If Firestore fails (e.g. network error), check localStorage again as a last resort
        const demoInvitations = JSON.parse(localStorage.getItem('demo_invitations') || '{}');
        if (demoInvitations[id]) {
          setData(demoInvitations[id]);
        } else {
          console.error('Fetch error:', err);
          setError('Terjadi kesalahan saat memuat undangan. Silakan cek koneksi internet Anda.');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchInvitation();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#FFD700]/20 border-t-[#FFD700] rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex flex-col items-center justify-center text-white p-6 text-center">
        <h1 className="text-4xl font-bold mb-4 text-[#FFD700]">Oops!</h1>
        <p className="text-white/60 mb-8">{error || 'Undangan tidak ditemukan.'}</p>
        <a href="/" className="px-8 py-3 bg-[#FFD700] text-[#0A0A0A] font-bold rounded-xl">Kembali ke Beranda</a>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A]">
      <DynamicEngineTemplate data={data} />
    </div>
  );
};
