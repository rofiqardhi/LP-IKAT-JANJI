import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Lock, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../../lib/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, signInAnonymously } from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp, collection, query, where, getDocs } from 'firebase/firestore';

export const Login = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    
    try {
      // 1. Hardcoded Admin Check for Demo
      if (email === 'admin@contoh.com' && password === 'admin123') {
        try {
          // Sign in anonymously to Firebase to have a valid session for Firestore
          await signInAnonymously(auth);
        } catch (e) {
          console.warn('Failed to sign in anonymously, continuing with dummy user:', e);
        }
        
        const adminData = {
          uid: auth.currentUser?.uid || 'admin-uid-001',
          email: 'admin@contoh.com',
          displayName: 'Super Admin',
          role: 'admin'
        };
        localStorage.setItem('dummy_user', JSON.stringify(adminData));
        navigate('/dashboard');
        return;
      }

      // 2. Try Firestore Manual Login (Fallback for Admin-created members)
      // This allows login even if Firebase Auth has network issues
      const q = query(collection(db, 'users'), where('email', '==', email), where('password', '==', password));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const userData = querySnapshot.docs[0].data();
        localStorage.setItem('dummy_user', JSON.stringify({
          ...userData,
          uid: userData.uid || querySnapshot.docs[0].id
        }));
        navigate('/dashboard');
        return;
      }

      // 3. Regular Firebase Auth (For Google login or existing Auth users)
      const result = await signInWithEmailAndPassword(auth, email, password);
      const user = result.user;
      
      // Fetch role from Firestore
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        localStorage.setItem('dummy_user', JSON.stringify({
          ...userData,
          uid: user.uid
        }));
      } else {
        // Fallback if no doc exists (should not happen in this flow)
        localStorage.setItem('dummy_user', JSON.stringify({
          uid: user.uid,
          email: user.email,
          role: 'member'
        }));
      }
      
      navigate('/dashboard');
    } catch (err: any) {
      console.error('Auth error:', err);
      if (err.code === 'auth/user-not-found') {
        setError('Email tidak terdaftar. Silakan cek kembali atau daftar akun baru.');
      } else if (err.code === 'auth/wrong-password') {
        setError('Password salah. Silakan coba lagi.');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('Email sudah terdaftar. Silakan login saja.');
      } else if (err.code === 'auth/weak-password') {
        setError('Password terlalu lemah. Gunakan minimal 6 karakter.');
      } else if (err.code === 'auth/operation-not-allowed') {
        setError('Metode login email/password belum diaktifkan di Firebase Console > Authentication > Sign-in method.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Format email tidak valid.');
      } else if (err.code === 'auth/unauthorized-domain') {
        setError('Domain aplikasi ini belum diizinkan di Firebase Console > Authentication > Settings > Authorized domains.');
      } else if (err.code === 'auth/network-request-failed') {
        setError(`Gagal Jaringan: Browser tidak dapat menghubungi server Firebase. 
        
        Tips:
        1. Pastikan koneksi internet stabil.
        2. Coba gunakan browser lain (Edge/Firefox).
        3. Jika menggunakan VPN, coba matikan.
        
        Detail Error: ${err.message}`);
      } else {
        setError('Gagal: ' + (err.message || 'Terjadi kesalahan tidak diketahui.'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError(null);
    const provider = new GoogleAuthProvider();
    
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      // Check if user exists in Firestore, if not create profile
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (!userDoc.exists()) {
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
          role: 'user',
          createdAt: serverTimestamp()
        });
      }
      
      navigate('/dashboard');
    } catch (err: any) {
      console.error('Google login error:', err);
      setError('Gagal login dengan Google. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#FFD700]/5 blur-[150px] rounded-full -z-10" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 mb-8">
            <div className="w-16 h-16 bg-[#FFD700] rounded-2xl flex items-center justify-center p-3 shadow-[0_0_30px_-5px_rgba(255,215,0,0.4)]">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full text-[#0A0A0A]">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="currentColor"/>
                <path d="M12 18l-1-1c-3-3-5-5-5-8 0-2 1.5-3.5 3.5-3.5 1.5 0 3 1 3.5 2.5.5-1.5 2-2.5 3.5-2.5 2 0 3.5 1.5 3.5 3.5 0 3-2 5-5 8l-1 1z" stroke="#0A0A0A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="text-3xl font-bold tracking-tight text-white">IkatJanji</span>
          </div>
          <h1 className="text-2xl font-bold mb-2">{isRegister ? 'Buat Akun Baru' : 'Selamat Datang Kembali'}</h1>
          <p className="text-white/40">{isRegister ? 'Daftar untuk mulai membuat undangan' : 'Login untuk mengelola undangan digitalmu'}</p>
        </div>

        <div className="glass-card p-10 bg-[#1A1A1A] border-white/5 relative overflow-hidden">
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-sm space-y-2">
              <p>{error}</p>
              {error.includes('Ad-Blocker') && (
                <button 
                  onClick={() => window.location.reload()}
                  className="text-[10px] font-bold uppercase tracking-widest text-[#FFD700] hover:underline"
                >
                  Refresh Halaman
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-6 relative z-10">
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@anda.com"
                  className="w-full bg-black/40 border border-white/10 rounded-xl pl-12 pr-4 py-4 focus:outline-none focus:border-[#FFD700] transition-colors"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-black/40 border border-white/10 rounded-xl pl-12 pr-4 py-4 focus:outline-none focus:border-[#FFD700] transition-colors"
                  required
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-[#FFD700] text-[#0A0A0A] font-bold rounded-xl text-lg flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform shadow-[0_0_30px_-5px_rgba(255,215,0,0.3)] disabled:opacity-50 disabled:scale-100"
            >
              {isLoading ? (
                <div className="w-6 h-6 border-2 border-[#0A0A0A]/20 border-t-[#0A0A0A] rounded-full animate-spin" />
              ) : (
                <>Login Sekarang <ArrowRight size={20} /></>
              )}
            </button>


            <div className="pt-2">
              <button 
                type="button"
                onClick={() => {
                  setEmail('admin@contoh.com');
                  setPassword('admin123');
                  const adminData = {
                    uid: 'admin-uid-001',
                    email: 'admin@contoh.com',
                    displayName: 'Super Admin',
                    role: 'admin'
                  };
                  localStorage.setItem('dummy_user', JSON.stringify(adminData));
                  navigate('/dashboard');
                }}
                className="w-full py-3 bg-white/5 border border-dashed border-white/20 text-white/40 text-xs font-bold rounded-xl hover:bg-white/10 hover:text-white transition-all"
              >
                Quick Login (Admin Bypass)
              </button>

              <button 
                type="button"
                onClick={() => {
                  const memberData = {
                    uid: 'member-uid-001',
                    email: 'member@contoh.com',
                    displayName: 'Contoh Member',
                    role: 'member',
                    package: 'Premium',
                    templateId: 'modern-era'
                  };
                  localStorage.setItem('dummy_user', JSON.stringify(memberData));
                  navigate('/dashboard');
                }}
                className="w-full py-3 mt-2 bg-white/5 border border-dashed border-[#FFD700]/20 text-[#FFD700]/40 text-xs font-bold rounded-xl hover:bg-[#FFD700]/5 hover:text-[#FFD700] transition-all"
              >
                Quick Login (Member Bypass)
              </button>
              <p className="text-[10px] text-center text-white/20 mt-2 italic">
                *Gunakan bypass jika login Firebase terasa lambat (hanya untuk development)
              </p>
            </div>

            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/5"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-[#1A1A1A] px-4 text-white/20 font-bold tracking-widest">Atau Login Dengan</span>
              </div>
            </div>

            <button 
              type="button"
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="w-full py-4 bg-white/5 border border-white/10 text-white font-bold rounded-xl flex items-center justify-center gap-3 hover:bg-white/10 transition-all disabled:opacity-50"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Google Account
            </button>
          </form>
        </div>

        <p className="text-center mt-8 text-white/40 text-sm">
          Belum punya akun? <a href="/onboarding" className="text-[#FFD700] font-bold hover:underline">Pilih Paket</a>
        </p>
      </motion.div>
    </div>
  );
};
