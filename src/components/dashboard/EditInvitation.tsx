import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Save, 
  ImageIcon, 
  Type, 
  MessageSquare, 
  Camera, 
  CheckCircle2, 
  Globe, 
  ExternalLink, 
  Heart,
  Clock,
  Calendar,
  Gift,
  Music,
  AlertTriangle,
  ArrowLeft,
  Menu,
  Bell,
  User,
  Edit,
  Grid,
  Upload,
  Video,
  Palette,
  Monitor,
  X,
  Plus,
  Trash2,
  Loader2,
  Settings
} from 'lucide-react';

const ImageUpload = ({ 
  value, 
  onChange, 
  label, 
  aspectRatio = "9/16",
  className = "",
  maxSizeKB = 500
}: { 
  value: string, 
  onChange: (val: string) => void, 
  label: string,
  aspectRatio?: string,
  className?: string,
  maxSizeKB?: number
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > maxSizeKB * 1024) {
        setError(`Ukuran file terlalu besar. Maksimal ${maxSizeKB}KB.`);
        setTimeout(() => setError(null), 3000);
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        onChange(reader.result as string);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex justify-between items-center">
        <label className="text-xs font-bold text-white/40 uppercase tracking-widest">{label}</label>
        {error && <span className="text-[10px] text-red-500 font-bold animate-pulse">{error}</span>}
      </div>
      <div 
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          "relative group cursor-pointer bg-black/40 border border-white/10 rounded-xl overflow-hidden hover:border-[#FFD700] transition-all",
          aspectRatio === "9/16" ? "aspect-[9/16]" : "aspect-square"
        )}
      >
        {value ? (
          <>
            <img src={value} className="w-full h-full object-cover" alt={label} />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Upload className="text-white" size={24} />
            </div>
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-white/20">
            <Upload size={32} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Upload Image</span>
          </div>
        )}
        <input 
          type="file" 
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          className="hidden"
        />
      </div>
    </div>
  );
};
import { cn } from '../../lib/utils';
import { db, auth, handleFirestoreError, OperationType } from '../../lib/firebase';
import { 
  doc, 
  setDoc, 
  getDoc, 
  onSnapshot,
  serverTimestamp, 
  collection, 
  query, 
  where, 
  getDocs,
  orderBy
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { Sidebar } from './Sidebar';
import { DynamicEngineTemplate } from '../templates/DynamicEngineTemplate';
import { InvitationEngine } from '../InvitationEngine';
import { Template } from './ManageTemplates';

interface EditInvitationProps {
  templateId: string | null;
  isStandalone?: boolean;
}

export const EditInvitation = ({ templateId: propTemplateId, isStandalone = false }: EditInvitationProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const templateId = propTemplateId || location.state?.templateId;
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [invitationId, setInvitationId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [previewScale, setPreviewScale] = useState(1);
  const previewContainerRef = useRef<HTMLDivElement>(null);

  const [user, setUser] = useState<any>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [templates, setTemplates] = useState<any[]>([]);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(true);
  const [formData, setFormData] = useState({
    templateId: templateId || 'modern-era',
    countdown: {
      photo: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80',
      title: 'THE WEDDING OF DWI & ROFIQ',
      startTime: '2026-12-08T08:00',
      endTime: '2026-12-08T23:59',
    },
    cover: {
      singleBackground: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&q=80',
      desktopLeftPhoto: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&q=80',
      backgroundVideo: 'https://youtu.be/f2wm5ZfmPbY',
      photoCover: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80',
      weddingOf: 'THE WEDDING OF',
      coupleNames: 'Aria & Julian',
      date: 'SABTU, 20 JUNI 2026',
      kepada: 'Kepada',
      apology: '',
      buttonText: 'Buka Undangan',
    },
    surat: {
      verse: 'Dan di antara tanda-tanda (kekuasaan-Nya) ialah Dia menciptakan untukmu isteri-isteri dari jenismu sendiri, supaya kamu cenderung dan merasa tenteram kepadanya, dan dijadikan-Nya diantaramu rasa kasih dan sayang.',
      background: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&q=80',
      source: 'Q.S. AR-RUM : 21'
    },
    profile: {
      groom: {
        name: 'Rofiq Ardhia',
        nickname: 'Rofiq',
        parents: 'Putra dari Bapak Ahmad & Ibu Siti',
        photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80',
        instagram: '@rofiqardhia',
        instagramLink: ''
      },
      bride: {
        name: 'Dwi Puspita',
        nickname: 'Dwi',
        parents: 'Putri dari Bapak Budi & Ibu Lani',
        photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80',
        instagram: '@dwipuspita',
        instagramLink: ''
      }
    },
    events: [
      { title: 'Akad Nikah', date: '2025-12-08', time: '08:00', location: 'Masjid Agung Jawa Tengah', mapLink: '#' },
      { title: 'Resepsi', date: '2025-12-08', time: '11:00', location: 'Grand Ballroom Hotel Mulia', mapLink: '#' }
    ],
    gift: [
      { bank: 'BCA', accountNumber: '1234567890', holderName: 'Rofiq Ardhia', bankPhoto: '' },
      { bank: 'Mandiri', accountNumber: '0987654321', holderName: 'Dwi Puspita', bankPhoto: '' }
    ],
    gallery: [
      'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&q=80'
    ],
    loveStory: [
      { year: '2020', title: 'First Meet', desc: 'Pertemuan pertama kami di sebuah perpustakaan kota.' },
      { year: '2022', title: 'Relationship', desc: 'Memutuskan untuk memulai komitmen bersama.' },
      { year: '2024', title: 'Engagement', desc: 'Mengikat janji suci dalam sebuah pertunangan.' }
    ],
    music: {
      url: 'https://youtu.be/D99R1UJDlHg'
    },
    dresscode: {
      enabled: true,
      title: 'Dresscode',
      desc: 'Silahkan gunakan pakaian yang nyaman dan sesuai dengan tema acara.',
      colors: ['#D1D5DB', '#2D241E', '#8B7E74', '#C4B5A5']
    },
    rsvp: {
      title: 'Ucapan dan Doa',
      desc: 'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.',
      photo: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80'
    },
    liveStreaming: {
      enabled: false,
      title: 'JOIN OUR EXCLUSIVE LIVE STREAMING EVENT',
      date: 'SATURDAY, 02 MARCH 2024',
      desc: '',
      buttonText: 'Tonton Sekarang',
      url: 'https://youtube.com/live/...',
      photo: ''
    },
    endSection: {
      title: 'Terima Kasih atas Kehadiran dan Doa Restu',
      desc: 'Merupakan kehormatan dan kebahagiaan bagi kami...',
      photo: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80'
    },
    menu: {
      home: { label: 'Home', enabled: true },
      profile: { label: 'Profile', enabled: true },
      event: { label: 'Event', enabled: true },
      gallery: { label: 'Gallery', enabled: true },
      gift: { label: 'Gift', enabled: true },
      rsvp: { label: 'RSVP', enabled: true }
    }
  });

  useEffect(() => {
    const updateScale = () => {
      if (previewContainerRef.current) {
        const width = previewContainerRef.current.clientWidth;
        setPreviewScale(width / 375);
      }
    };

    const observer = new ResizeObserver(() => {
      updateScale();
    });

    if (previewContainerRef.current) {
      observer.observe(previewContainerRef.current);
    }

    updateScale();
    window.addEventListener('resize', updateScale);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, [isAuthReady]);

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const q = query(collection(db, 'templates'));
        const snapshot = await getDocs(q);
        const templateData = snapshot.docs.map(doc => ({
          ...doc.data(),
          id: doc.id
        }));
        setTemplates(templateData);
      } catch (error) {
        console.error('Error fetching templates:', error);
      } finally {
        setIsLoadingTemplates(false);
      }
    };
    fetchTemplates();
  }, []);

  const [activeTemplate, setActiveTemplate] = useState<Template | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchActiveTemplate = async () => {
      if (!formData.templateId) return;
      try {
        const templateDoc = await getDoc(doc(db, 'templates', formData.templateId));
        if (templateDoc.exists()) {
          setActiveTemplate({ id: templateDoc.id, ...templateDoc.data() } as Template);
        }
      } catch (err) {
        console.error('Error fetching active template:', err);
      }
    };
    fetchActiveTemplate();
  }, [formData.templateId]);
  const [isPublishing, setIsPublishing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showPublishSuccess, setShowPublishSuccess] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        try {
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            setUser({ ...currentUser, ...userData });
          } else {
            setUser(currentUser);
          }
        } catch (err) {
          console.error('Error fetching user data:', err);
          setUser(currentUser);
        }
        setIsAuthReady(true);
      } else {
        const dummyUser = localStorage.getItem('dummy_user');
        if (dummyUser) {
          setUser(JSON.parse(dummyUser));
          setIsAuthReady(true);
        } else {
          if (isStandalone) navigate('/login');
          setIsAuthReady(true);
        }
      }
    });

    return () => unsubscribe();
  }, [navigate, isStandalone]);

  useEffect(() => {
    let unsubscribe: () => void = () => {};

    const fetchInvitation = async () => {
      const dummyUser = localStorage.getItem('dummy_user');
      const currentUser = auth.currentUser || (dummyUser ? JSON.parse(dummyUser) : null);
      
      if (!currentUser) {
        setIsLoading(false);
        return;
      }
      
      try {
        const q = query(
          collection(db, 'invitations'), 
          where('ownerId', '==', currentUser.uid)
        );
        
        unsubscribe = onSnapshot(q, (querySnapshot) => {
          if (!querySnapshot.empty) {
            const docData = querySnapshot.docs[0].data();
            setInvitationId(querySnapshot.docs[0].id);
            
            const activeTemplateId = templateId || docData.templateId || 'modern-era';
            
            setFormData(prev => ({
              ...prev,
              ...docData,
              templateId: activeTemplateId
            }));
            
            if (docData.published) {
              const baseUrl = window.location.origin;
              setPublishedUrl(`${baseUrl}/preview/${querySnapshot.docs[0].id}`);
            }
          } else if (templateId) {
            setFormData(prev => ({ ...prev, templateId }));
          }
          setIsLoading(false);
        }, (error) => {
          handleFirestoreError(error, OperationType.GET, 'invitations');
          setIsLoading(false);
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'invitations');
        setIsLoading(false);
      }
    };

    fetchInvitation();
    return () => unsubscribe();
  }, [templateId, auth.currentUser]);

  const handleSave = async () => {
    const dummyUser = localStorage.getItem('dummy_user');
    const currentUser = auth.currentUser || (dummyUser ? JSON.parse(dummyUser) : null);
    
    if (!currentUser) {
      setError('Anda harus login terlebih dahulu.');
      return;
    }

    setIsSaving(true);
    setError(null);
    
    try {
      const id = invitationId || Math.random().toString(36).substring(7);
      
      const dataToSave = {
        ...formData,
        id,
        ownerId: currentUser.uid,
        slug: formData.cover.coupleNames.toLowerCase().replace(/\s+/g, '-'),
        updatedAt: new Date().toISOString(),
        createdAt: invitationId ? undefined : new Date().toISOString()
      };

      if (!auth.currentUser && dummyUser) {
        try {
          const demoInvitations = JSON.parse(localStorage.getItem('demo_invitations') || '{}');
          demoInvitations[id] = dataToSave;
          localStorage.setItem('demo_invitations', JSON.stringify(demoInvitations));
          
          setInvitationId(id);
          setShowSuccess(true);
          setTimeout(() => setShowSuccess(false), 3000);
        } catch (storageErr: any) {
          console.error('Storage error:', storageErr);
          if (storageErr.name === 'QuotaExceededError' || storageErr.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
            setError('Memori penyimpanan penuh (Quota Exceeded). Silakan Login untuk menyimpan ke Cloud secara permanen.');
          } else {
            setError('Gagal menyimpan ke penyimpanan lokal: ' + storageErr.message);
          }
        }
        return;
      }

      const invitationRef = doc(db, 'invitations', id);
      const cleanData = JSON.parse(JSON.stringify({
        ...dataToSave,
        updatedAt: serverTimestamp(),
        createdAt: invitationId ? undefined : serverTimestamp()
      }));

      await setDoc(invitationRef, cleanData, { merge: true });
      
      setInvitationId(id);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      console.error('Save error:', err);
      try {
        handleFirestoreError(err, OperationType.WRITE, `invitations/${invitationId}`);
      } catch (firestoreErr: any) {
        setError(firestoreErr.message);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    const dummyUser = localStorage.getItem('dummy_user');
    const currentUser = auth.currentUser || (dummyUser ? JSON.parse(dummyUser) : null);
    
    if (!currentUser) {
      setError('Anda harus login terlebih dahulu.');
      return;
    }

    setIsPublishing(true);
    setError(null);
    
    try {
      const id = invitationId || Math.random().toString(36).substring(7);
      
      const dataToSave = {
        ...formData,
        id,
        ownerId: currentUser.uid,
        slug: formData.cover.coupleNames.toLowerCase().replace(/\s+/g, '-'),
        published: true,
        updatedAt: new Date().toISOString(),
        createdAt: invitationId ? undefined : new Date().toISOString()
      };

      if (!auth.currentUser && dummyUser) {
        try {
          const demoInvitations = JSON.parse(localStorage.getItem('demo_invitations') || '{}');
          demoInvitations[id] = dataToSave;
          localStorage.setItem('demo_invitations', JSON.stringify(demoInvitations));
          
          setInvitationId(id);
          const baseUrl = window.location.origin;
          setPublishedUrl(`${baseUrl}/preview/${id}`);
          setShowPublishSuccess(true);
          setTimeout(() => setShowPublishSuccess(false), 3000);
        } catch (storageErr: any) {
          console.error('Storage error:', storageErr);
          if (storageErr.name === 'QuotaExceededError' || storageErr.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
            setError('Memori penyimpanan penuh (Quota Exceeded). Ini karena foto yang Anda upload terlalu besar atau terlalu banyak. Silakan Login untuk menyimpan ke Cloud secara permanen agar tidak terkena limit ini.');
          } else {
            setError('Gagal menyimpan ke penyimpanan lokal: ' + storageErr.message);
          }
        }
        return;
      }

      const invitationRef = doc(db, 'invitations', id);
      const cleanData = JSON.parse(JSON.stringify({
        ...dataToSave,
        updatedAt: serverTimestamp(),
        createdAt: invitationId ? undefined : serverTimestamp()
      }));

      await setDoc(invitationRef, cleanData, { merge: true });
      
      setInvitationId(id);
      const baseUrl = window.location.origin;
      setPublishedUrl(`${baseUrl}/preview/${id}`);
      setShowPublishSuccess(true);
      setTimeout(() => setShowPublishSuccess(false), 3000);
    } catch (err) {
      console.error('Publish error:', err);
      try {
        handleFirestoreError(err, OperationType.WRITE, `invitations/${invitationId}`);
      } catch (firestoreErr: any) {
        setError(firestoreErr.message);
      }
    } finally {
      setIsPublishing(false);
    }
  };

  const sections = [
    { id: 'templates', label: 'TEMPLATE', icon: <Grid size={16} /> },
    { id: 'countdown', label: 'COUNTDOWN TIME', icon: <Clock size={16} /> },
    { id: 'cover', label: 'COVER', icon: <ImageIcon size={16} /> },
    { id: 'surat', label: 'SURAT', icon: <MessageSquare size={16} /> },
    { id: 'profile', label: 'PROFILE', icon: <Heart size={16} /> },
    { id: 'event', label: 'EVENT', icon: <Calendar size={16} /> },
    { id: 'love-story', label: 'LOVE STORY', icon: <Heart size={16} /> },
    { id: 'gallery', label: 'GALLERY', icon: <Camera size={16} /> },
    { id: 'music', label: 'MUSIC', icon: <Music size={16} /> },
    { id: 'gift', label: 'GIFT', icon: <Gift size={16} /> },
    { id: 'dresscode', label: 'DRESSCODE', icon: <ImageIcon size={16} /> },
    { id: 'rsvp', label: 'RSVP', icon: <MessageSquare size={16} /> },
    { id: 'live-streaming', label: 'LIVE STREAMING', icon: <Globe size={16} /> },
    { id: 'end-section', label: 'END SECTION', icon: <Type size={16} /> },
    { id: 'menu', label: 'MENU', icon: <Type size={16} /> },
  ];

  const renderEditor = () => {
    if (!activeSection) {
      return (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className="p-6 bg-white/5 border border-white/10 rounded-xl flex flex-col items-center justify-center gap-3 hover:bg-white/10 hover:border-[#FFD700]/50 transition-all group"
            >
              <div className="p-3 bg-white/5 rounded-lg group-hover:bg-[#FFD700] group-hover:text-[#0A0A0A] transition-all">
                {section.icon}
              </div>
              <span className="text-[10px] font-bold tracking-widest">{section.label}</span>
            </button>
          ))}
        </div>
      );
    }

    const getSectionTitle = (id: string | null) => {
      if (!id) return '';
      const titles: Record<string, string> = {
        'templates': 'Pilih Template',
        'countdown': 'Countdown Timer',
        'cover': 'Cover Undangan',
        'surat': 'Ayat & Surat',
        'profile': 'Profil Mempelai',
        'event': 'Detail Acara',
        'love-story': 'Love Story',
        'gallery': 'Galeri Foto',
        'music': 'Musik Latar',
        'gift': 'Hadiah Digital',
        'dresscode': 'Dresscode',
        'rsvp': 'RSVP & Ucapan',
        'live-streaming': 'Live Streaming',
        'end-section': 'Penutup',
        'menu': 'Pengaturan Menu'
      };
      return titles[id] || id.toUpperCase();
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-1 mb-6">
          <h3 className="text-xl font-bold text-white uppercase tracking-wider">{getSectionTitle(activeSection)}</h3>
          <button 
            onClick={() => setActiveSection(null)}
            className="text-xs font-bold text-[#FFD700] flex items-center gap-2 hover:underline"
          >
            ← Kembali ke Menu Edit
          </button>
        </div>

        {activeSection === 'templates' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            {isLoadingTemplates ? (
              <div className="h-40 flex flex-col items-center justify-center text-white/20">
                <Loader2 className="animate-spin mb-4" size={32} />
                <p className="text-xs">Memuat template...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {templates
                  .filter(t => {
                    if (user?.role === 'member' && user?.templateId) {
                      return t.id === user.templateId;
                    }
                    return true;
                  })
                  .map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      if (user?.role === 'admin' || !user?.templateId) {
                        setFormData({ ...formData, templateId: t.id });
                      }
                    }}
                    disabled={user?.role === 'member' && user?.templateId === t.id}
                    className={cn(
                      "p-4 rounded-2xl border-2 transition-all text-left space-y-3 relative group",
                      formData.templateId === t.id 
                        ? "border-[#FFD700] bg-[#FFD700]/5" 
                        : "border-white/5 bg-white/5 hover:border-white/20"
                    )}
                  >
                    <div className="aspect-video rounded-lg overflow-hidden">
                      <img src={t.previewUrl} className="w-full h-full object-cover" alt={t.name} />
                    </div>
                    <div className="font-bold text-sm">{t.name}</div>
                    {formData.templateId === t.id && (
                      <div className="text-[10px] text-[#FFD700] font-bold uppercase tracking-widest flex items-center gap-1">
                        <CheckCircle2 size={10} /> Active Template
                      </div>
                    )}
                    {user?.role === 'member' && user?.templateId && (
                      <div className="absolute inset-0 bg-black/20 rounded-2xl cursor-not-allowed" />
                    )}
                  </button>
                ))}
                
                {user?.role === 'member' && user?.templateId && templates
                  .filter(t => t.id !== user.templateId)
                  .map((t) => (
                    <div
                      key={t.id}
                      className="p-4 rounded-2xl border-2 border-white/5 bg-white/5 opacity-40 grayscale relative overflow-hidden"
                    >
                      <div className="aspect-video rounded-lg overflow-hidden">
                        <img src={t.previewUrl} className="w-full h-full object-cover" alt={t.name} />
                      </div>
                      <div className="font-bold text-sm mt-3">{t.name}</div>
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <div className="bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2 border border-white/10">
                          <span className="text-[10px] font-bold text-white uppercase tracking-widest">Locked</span>
                        </div>
                      </div>
                    </div>
                  ))
                }
              </div>
            )}
            {user?.role === 'member' && user?.templateId && (
              <p className="text-[10px] text-white/40 italic mt-4">
                *Template kamu telah ditentukan oleh Admin sesuai paket yang dipilih. Silakan hubungi Admin jika ingin mengganti template.
              </p>
            )}
          </div>
        )}

        {activeSection === 'countdown' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <ImageUpload 
              label="Background Countdown (9:16)"
              value={formData.countdown.photo}
              onChange={(val) => setFormData({
                ...formData,
                countdown: { ...formData.countdown, photo: val }
              })}
              aspectRatio="9/16"
            />
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Judul Countdown Timer</label>
              <input 
                type="text" 
                value={formData.countdown.title}
                onChange={(e) => setFormData({
                  ...formData, 
                  countdown: { ...formData.countdown, title: e.target.value }
                })}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Waktu Acara</label>
              <div className="relative group">
                <input 
                  type="datetime-local" 
                  value={formData.countdown.startTime}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFormData({
                      ...formData, 
                      countdown: { ...formData.countdown, startTime: val }
                    });
                  }}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 text-sm focus:border-[#FFD700] color-scheme-dark text-white cursor-pointer"
                  style={{ colorScheme: 'dark' }}
                />
              </div>
              <p className="text-[10px] text-white/40 italic">Pilih tanggal dan waktu mulai acara untuk countdown.</p>
            </div>
          </div>
        )}

        {activeSection === 'cover' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <ImageUpload 
              label="Single Background (9:16)"
              value={formData.cover.singleBackground}
              onChange={(val) => setFormData({
                ...formData,
                cover: { ...formData.cover, singleBackground: val }
              })}
              aspectRatio="9/16"
            />
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Background Video (YouTube)</label>
              <div className="relative">
                <Video className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                <input 
                  type="text" 
                  value={formData.cover.backgroundVideo}
                  onChange={(e) => setFormData({
                    ...formData, 
                    cover: { ...formData.cover, backgroundVideo: e.target.value }
                  })}
                  className="w-full bg-black/40 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-sm focus:border-[#FFD700]"
                  placeholder="https://youtu.be/..."
                />
              </div>
              <p className="text-[10px] text-white/40 italic">Video akan diputar otomatis dan looping di semua section.</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Nama Pasangan</label>
                <input 
                  type="text" 
                  value={formData.cover.coupleNames}
                  onChange={(e) => setFormData({
                    ...formData, 
                    cover: { ...formData.cover, coupleNames: e.target.value }
                  })}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Tanggal Acara</label>
                <input 
                  type="text" 
                  value={formData.cover.date}
                  onChange={(e) => setFormData({
                    ...formData, 
                    cover: { ...formData.cover, date: e.target.value }
                  })}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
                />
              </div>
            </div>
            <ImageUpload 
              label="Photo Cover (9:16)"
              value={formData.cover.photoCover}
              onChange={(val) => setFormData({
                ...formData,
                cover: { ...formData.cover, photoCover: val }
              })}
              aspectRatio="9/16"
            />
          </div>
        )}

        {activeSection === 'surat' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <ImageUpload 
              label="Background Surat (9:16)"
              value={formData.surat.background}
              onChange={(val) => setFormData({
                ...formData,
                surat: { ...formData.surat, background: val }
              })}
              aspectRatio="9/16"
            />
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Isi Ayat / Surat</label>
              <textarea 
                value={formData.surat.verse}
                onChange={(e) => setFormData({
                  ...formData, 
                  surat: { ...formData.surat, verse: e.target.value }
                })}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700] h-32 resize-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Sumber Ayat</label>
              <input 
                type="text" 
                value={formData.surat.source || ''}
                onChange={(e) => setFormData({
                  ...formData, 
                  surat: { ...formData.surat, source: e.target.value }
                })}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
              />
            </div>
          </div>
        )}

        {activeSection === 'profile' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-1 h-4 bg-[#FFD700] rounded-full" />
                <h4 className="text-sm font-bold text-white">Mempelai Pria</h4>
              </div>
              <ImageUpload 
                label="Foto Mempelai Pria (1:1)"
                value={formData.profile.groom.photo}
                onChange={(val) => setFormData({
                  ...formData,
                  profile: { ...formData.profile, groom: { ...formData.profile.groom, photo: val } }
                })}
                aspectRatio="1/1"
              />
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Nama Lengkap</label>
                  <input 
                    type="text" 
                    value={formData.profile.groom.name}
                    onChange={(e) => setFormData({
                      ...formData, 
                      profile: { ...formData.profile, groom: { ...formData.profile.groom, name: e.target.value } }
                    })}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Nama Panggilan</label>
                  <input 
                    type="text" 
                    value={formData.profile.groom.nickname || ''}
                    onChange={(e) => setFormData({
                      ...formData, 
                      profile: { ...formData.profile, groom: { ...formData.profile.groom, nickname: e.target.value } }
                    })}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Username IG</label>
                <input 
                  type="text" 
                  value={formData.profile.groom.instagram}
                  onChange={(e) => setFormData({
                    ...formData, 
                    profile: { ...formData.profile, groom: { ...formData.profile.groom, instagram: e.target.value } }
                  })}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
                  placeholder="@username"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Nama Orang Tua</label>
                <input 
                  type="text" 
                  value={formData.profile.groom.parents}
                  onChange={(e) => setFormData({
                    ...formData, 
                    profile: { ...formData.profile, groom: { ...formData.profile.groom, parents: e.target.value } }
                  })}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-1 h-4 bg-[#FFD700] rounded-full" />
                <h4 className="text-sm font-bold text-white">Mempelai Wanita</h4>
              </div>
              <ImageUpload 
                label="Foto Mempelai Wanita (1:1)"
                value={formData.profile.bride.photo}
                onChange={(val) => setFormData({
                  ...formData,
                  profile: { ...formData.profile, bride: { ...formData.profile.bride, photo: val } }
                })}
                aspectRatio="1/1"
              />
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Nama Lengkap</label>
                  <input 
                    type="text" 
                    value={formData.profile.bride.name}
                    onChange={(e) => setFormData({
                      ...formData, 
                      profile: { ...formData.profile, bride: { ...formData.profile.bride, name: e.target.value } }
                    })}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Nama Panggilan</label>
                  <input 
                    type="text" 
                    value={formData.profile.bride.nickname || ''}
                    onChange={(e) => setFormData({
                      ...formData, 
                      profile: { ...formData.profile, bride: { ...formData.profile.bride, nickname: e.target.value } }
                    })}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Username IG</label>
                <input 
                  type="text" 
                  value={formData.profile.bride.instagram}
                  onChange={(e) => setFormData({
                    ...formData, 
                    profile: { ...formData.profile, bride: { ...formData.profile.bride, instagram: e.target.value } }
                  })}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
                  placeholder="@username"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Nama Orang Tua</label>
                <input 
                  type="text" 
                  value={formData.profile.bride.parents}
                  onChange={(e) => setFormData({
                    ...formData, 
                    profile: { ...formData.profile, bride: { ...formData.profile.bride, parents: e.target.value } }
                  })}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
                />
              </div>
            </div>
          </div>
        )}

        {activeSection === 'event' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
            {formData.events.map((event, idx) => (
              <div key={idx} className="p-6 bg-white/5 border border-white/10 rounded-2xl space-y-4">
                <h4 className="text-sm font-bold text-[#FFD700]">{event.title}</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Tanggal</label>
                    <input 
                      type="date" 
                      value={event.date}
                      onChange={(e) => {
                        const newEvents = [...formData.events];
                        newEvents[idx].date = e.target.value;
                        setFormData({ ...formData, events: newEvents });
                      }}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700] color-scheme-dark"
                      style={{ colorScheme: 'dark' }}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Waktu</label>
                    <input 
                      type="time" 
                      value={event.time}
                      onChange={(e) => {
                        const newEvents = [...formData.events];
                        newEvents[idx].time = e.target.value;
                        setFormData({ ...formData, events: newEvents });
                      }}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700] color-scheme-dark"
                      style={{ colorScheme: 'dark' }}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Lokasi</label>
                  <input 
                    type="text" 
                    value={event.location}
                    onChange={(e) => {
                      const newEvents = [...formData.events];
                      newEvents[idx].location = e.target.value;
                      setFormData({ ...formData, events: newEvents });
                    }}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {activeSection === 'love-story' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
            {formData.loveStory.map((story, idx) => (
              <div key={idx} className="p-6 bg-white/5 border border-white/10 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-[#FFD700]">Story #{idx + 1}</h4>
                  <button 
                    onClick={() => {
                      const newStory = formData.loveStory.filter((_, i) => i !== idx);
                      setFormData({ ...formData, loveStory: newStory });
                    }}
                    className="text-xs text-red-500 hover:underline"
                  >
                    Hapus
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Tahun</label>
                    <input 
                      type="text" 
                      value={story.year}
                      onChange={(e) => {
                        const newStory = [...formData.loveStory];
                        newStory[idx].year = e.target.value;
                        setFormData({ ...formData, loveStory: newStory });
                      }}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Judul</label>
                    <input 
                      type="text" 
                      value={story.title}
                      onChange={(e) => {
                        const newStory = [...formData.loveStory];
                        newStory[idx].title = e.target.value;
                        setFormData({ ...formData, loveStory: newStory });
                      }}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Deskripsi</label>
                  <textarea 
                    value={story.desc}
                    onChange={(e) => {
                      const newStory = [...formData.loveStory];
                      newStory[idx].desc = e.target.value;
                      setFormData({ ...formData, loveStory: newStory });
                    }}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700] h-24 resize-none"
                  />
                </div>
              </div>
            ))}
            <button 
              onClick={() => setFormData({
                ...formData,
                loveStory: [...formData.loveStory, { year: '', title: '', desc: '' }]
              })}
              className="w-full py-3 border-2 border-dashed border-white/10 rounded-xl text-xs font-bold text-white/40 hover:border-[#FFD700] hover:text-[#FFD700] transition-all"
            >
              + Tambah Cerita
            </button>
          </div>
        )}

        {activeSection === 'gallery' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="grid grid-cols-2 gap-4">
              {formData.gallery.map((img, idx) => (
                <div key={idx} className="relative group">
                  <ImageUpload 
                    label={`Foto ${idx + 1}`}
                    value={img}
                    onChange={(val) => {
                      const newGallery = [...formData.gallery];
                      newGallery[idx] = val;
                      setFormData({ ...formData, gallery: newGallery });
                    }}
                    aspectRatio="1/1"
                    maxSizeKB={500}
                  />
                  <button 
                    onClick={() => {
                      const newGallery = formData.gallery.filter((_, i) => i !== idx);
                      setFormData({ ...formData, gallery: newGallery });
                    }}
                    className="absolute top-8 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
              {formData.gallery.length < 20 && (
                <button 
                  onClick={() => setFormData({ ...formData, gallery: [...formData.gallery, ''] })}
                  className="aspect-square border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center gap-2 text-white/20 hover:border-[#FFD700] hover:text-[#FFD700] transition-all mt-6"
                >
                  <Plus size={24} />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Tambah Foto</span>
                </button>
              )}
            </div>
            <p className="text-[10px] text-white/40 italic text-center">Maksimal 20 foto galeri. Ukuran maks 500KB per foto.</p>
          </div>
        )}

        {activeSection === 'music' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Link YouTube Music</label>
              <input 
                type="text" 
                value={formData.music.url}
                onChange={(e) => setFormData({
                  ...formData, 
                  music: { ...formData.music, url: e.target.value }
                })}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
                placeholder="https://youtu.be/..."
              />
            </div>
          </div>
        )}

        {activeSection === 'gift' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
            {formData.gift.map((item, idx) => (
              <div key={idx} className="p-6 bg-white/5 border border-white/10 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-[#FFD700]">Rekening #{idx + 1}</h4>
                  <button 
                    onClick={() => {
                      const newGift = formData.gift.filter((_, i) => i !== idx);
                      setFormData({ ...formData, gift: newGift });
                    }}
                    className="text-white/40 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <ImageUpload 
                  label="Icon Bank / QR Code (1:1)"
                  value={item.bankPhoto}
                  onChange={(val) => {
                    const newGift = [...formData.gift];
                    newGift[idx].bankPhoto = val;
                    setFormData({ ...formData, gift: newGift });
                  }}
                  aspectRatio="1/1"
                />
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Nama Bank</label>
                    <input 
                      type="text" 
                      value={item.bank}
                      onChange={(e) => {
                        const newGift = [...formData.gift];
                        newGift[idx].bank = e.target.value;
                        setFormData({ ...formData, gift: newGift });
                      }}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Nomor Rekening</label>
                    <input 
                      type="text" 
                      value={item.accountNumber}
                      onChange={(e) => {
                        const newGift = [...formData.gift];
                        newGift[idx].accountNumber = e.target.value;
                        setFormData({ ...formData, gift: newGift });
                      }}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Atas Nama</label>
                  <input 
                    type="text" 
                    value={item.holderName}
                    onChange={(e) => {
                      const newGift = [...formData.gift];
                      newGift[idx].holderName = e.target.value;
                      setFormData({ ...formData, gift: newGift });
                    }}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
                  />
                </div>
              </div>
            ))}
            <button 
              onClick={() => setFormData({
                ...formData,
                gift: [...formData.gift, { bank: '', accountNumber: '', holderName: '', bankPhoto: '' }]
              })}
              className="w-full py-3 border-2 border-dashed border-white/10 rounded-xl text-xs font-bold text-white/40 hover:border-[#FFD700] hover:text-[#FFD700] transition-all"
            >
              + Tambah Rekening
            </button>
          </div>
        )}

        {activeSection === 'dresscode' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Aktifkan Dresscode</label>
              <button 
                onClick={() => setFormData({
                  ...formData,
                  dresscode: { ...formData.dresscode, enabled: !formData.dresscode?.enabled }
                })}
                className={cn(
                  "w-12 h-6 rounded-full transition-colors relative",
                  formData.dresscode?.enabled ? "bg-[#FFD700]" : "bg-white/10"
                )}
              >
                <div className={cn(
                  "absolute top-1 w-4 h-4 rounded-full bg-white transition-all",
                  formData.dresscode?.enabled ? "left-7" : "left-1"
                )} />
              </button>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Judul Dresscode</label>
              <input 
                type="text" 
                value={formData.dresscode?.title || ''}
                onChange={(e) => setFormData({
                  ...formData, 
                  dresscode: { ...formData.dresscode, title: e.target.value }
                })}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Deskripsi Dresscode</label>
              <textarea 
                value={formData.dresscode?.desc || ''}
                onChange={(e) => setFormData({
                  ...formData, 
                  dresscode: { ...formData.dresscode, desc: e.target.value }
                })}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700] h-32 resize-none"
              />
            </div>
            <div className="space-y-4">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Warna Dresscode</label>
              <div className="grid grid-cols-2 gap-4">
                {formData.dresscode?.colors?.map((color, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 bg-white/5 border border-white/10 rounded-xl">
                    <div 
                      className="w-10 h-10 rounded-lg border border-white/20 relative overflow-hidden flex-shrink-0 shadow-inner"
                      style={{ backgroundColor: color }}
                    >
                      <input 
                        type="color" 
                        value={color}
                        onChange={(e) => {
                          const newColors = [...(formData.dresscode?.colors || [])];
                          newColors[idx] = e.target.value;
                          setFormData({ ...formData, dresscode: { ...formData.dresscode, colors: newColors } });
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer scale-150"
                      />
                    </div>
                    <div className="flex-1">
                      <input 
                        type="text" 
                        value={color}
                        onChange={(e) => {
                          const newColors = [...(formData.dresscode?.colors || [])];
                          newColors[idx] = e.target.value;
                          setFormData({ ...formData, dresscode: { ...formData.dresscode, colors: newColors } });
                        }}
                        className="w-full bg-transparent text-xs text-white/80 uppercase font-mono focus:outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeSection === 'rsvp' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Judul RSVP</label>
              <input 
                type="text" 
                value={formData.rsvp?.title || ''}
                onChange={(e) => setFormData({
                  ...formData, 
                  rsvp: { ...formData.rsvp, title: e.target.value }
                })}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Deskripsi RSVP</label>
              <textarea 
                value={formData.rsvp?.desc || ''}
                onChange={(e) => setFormData({
                  ...formData, 
                  rsvp: { ...formData.rsvp, desc: e.target.value }
                })}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700] h-32 resize-none"
              />
            </div>
          </div>
        )}

        {activeSection === 'live-streaming' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Aktifkan Live Streaming</label>
              <button 
                onClick={() => setFormData({
                  ...formData,
                  liveStreaming: { ...formData.liveStreaming, enabled: !formData.liveStreaming?.enabled }
                })}
                className={cn(
                  "w-12 h-6 rounded-full transition-colors relative",
                  formData.liveStreaming?.enabled ? "bg-[#FFD700]" : "bg-white/10"
                )}
              >
                <div className={cn(
                  "absolute top-1 w-4 h-4 rounded-full bg-white transition-all",
                  formData.liveStreaming?.enabled ? "left-7" : "left-1"
                )} />
              </button>
            </div>
            <ImageUpload 
              label="Background Live Streaming (9:16)"
              value={formData.liveStreaming.photo}
              onChange={(val) => setFormData({
                ...formData,
                liveStreaming: { ...formData.liveStreaming, photo: val }
              })}
              aspectRatio="9/16"
            />
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Judul</label>
              <input 
                type="text" 
                value={formData.liveStreaming.title}
                onChange={(e) => setFormData({
                  ...formData, 
                  liveStreaming: { ...formData.liveStreaming, title: e.target.value }
                })}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Tanggal & Waktu</label>
              <input 
                type="text" 
                value={formData.liveStreaming.date}
                onChange={(e) => setFormData({
                  ...formData, 
                  liveStreaming: { ...formData.liveStreaming, date: e.target.value }
                })}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Link YouTube Live</label>
              <input 
                type="text" 
                value={formData.liveStreaming.url}
                onChange={(e) => setFormData({
                  ...formData, 
                  liveStreaming: { ...formData.liveStreaming, url: e.target.value }
                })}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Teks Tombol</label>
              <input 
                type="text" 
                value={formData.liveStreaming.buttonText}
                onChange={(e) => setFormData({
                  ...formData, 
                  liveStreaming: { ...formData.liveStreaming, buttonText: e.target.value }
                })}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
              />
            </div>
          </div>
        )}

        {activeSection === 'end-section' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <ImageUpload 
              label="Background End Section (9:16)"
              value={formData.endSection.photo}
              onChange={(val) => setFormData({
                ...formData,
                endSection: { ...formData.endSection, photo: val }
              })}
              aspectRatio="9/16"
            />
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Judul Akhir</label>
              <input 
                type="text" 
                value={formData.endSection.title}
                onChange={(e) => setFormData({
                  ...formData, 
                  endSection: { ...formData.endSection, title: e.target.value }
                })}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700]"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Deskripsi Akhir</label>
              <textarea 
                value={formData.endSection.desc}
                onChange={(e) => setFormData({
                  ...formData, 
                  endSection: { ...formData.endSection, desc: e.target.value }
                })}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#FFD700] h-32 resize-none"
              />
            </div>
          </div>
        )}

        {activeSection === 'menu' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="grid grid-cols-1 gap-6">
              {[
                { id: 'home', label: 'Home' },
                { id: 'profile', label: 'Profile' },
                { id: 'event', label: 'Event' },
                { id: 'gallery', label: 'Gallery' },
                { id: 'gift', label: 'Gift' },
                { id: 'rsvp', label: 'RSVP' }
              ].map((item) => (
                <div key={item.id} className="p-4 bg-white/5 border border-white/10 rounded-xl space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest">{item.label} Menu</label>
                    <button 
                      onClick={() => setFormData({
                        ...formData,
                        menu: {
                          ...formData.menu,
                          [item.id]: { ...formData.menu[item.id as keyof typeof formData.menu], enabled: !formData.menu[item.id as keyof typeof formData.menu].enabled }
                        }
                      })}
                      className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-bold uppercase transition-all",
                        formData.menu[item.id as keyof typeof formData.menu].enabled 
                          ? "bg-[#FFD700] text-[#0A0A0A]" 
                          : "bg-white/10 text-white/40"
                      )}
                    >
                      {formData.menu[item.id as keyof typeof formData.menu].enabled ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </div>
                  <input 
                    type="text" 
                    value={formData.menu[item.id as keyof typeof formData.menu].label}
                    onChange={(e) => setFormData({
                      ...formData, 
                      menu: {
                        ...formData.menu,
                        [item.id]: { ...formData.menu[item.id as keyof typeof formData.menu], label: e.target.value }
                      }
                    })}
                    className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-sm focus:border-[#FFD700]"
                    placeholder="Label Menu"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="pt-6 border-t border-white/5">
          <button 
            onClick={() => setActiveSection(null)}
            className="w-full py-4 bg-[#FFD700] text-[#0A0A0A] font-bold rounded-xl shadow-lg hover:scale-[1.02] transition-all"
          >
            Selesai Edit Section
          </button>
        </div>
      </div>
    );
  };

  const content = (
    <div className="h-[calc(100vh-80px)] flex overflow-hidden">
      {/* Workspace Tengah: Preview Area */}
      <div className="flex-1 bg-[#050505] overflow-y-auto p-8 flex flex-col items-center relative">
        {/* Header Preview - Floating Style as requested */}
        <div className="absolute top-8 left-8 z-20">
          <p className="text-[10px] font-bold tracking-[0.3em] uppercase text-[#FFD700]">Live Preview</p>
          <p className="text-[8px] text-white/30 uppercase tracking-widest mt-1">Scroll to see more sections</p>
        </div>

        <div className="absolute top-8 right-8 z-20 flex items-center gap-3">
          <button 
            onClick={handleSave}
            disabled={isSaving || isPublishing}
            className="px-4 py-2 bg-white/5 border border-white/10 text-white text-xs font-bold rounded-lg flex items-center gap-2 hover:bg-white/10 transition-all disabled:opacity-50"
          >
            {isSaving ? (
              <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              <Save size={14} />
            )}
            Simpan Draft
          </button>
          <button 
            onClick={handlePublish}
            disabled={isSaving || isPublishing}
            className="px-4 py-2 bg-[#FFD700] text-[#0A0A0A] text-xs font-bold rounded-lg flex items-center gap-2 hover:scale-105 transition-all disabled:opacity-50 shadow-[0_0_15px_rgba(255,215,0,0.2)]"
          >
            {isPublishing ? (
              <div className="w-4 h-4 border-2 border-[#0A0A0A]/20 border-t-[#0A0A0A] rounded-full animate-spin" />
            ) : (
              <Globe size={14} />
            )}
            Publish
          </button>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-2xl mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-xs flex items-center justify-between z-20"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle size={14} />
              {typeof error === 'string' && error.startsWith('{') ? JSON.parse(error).error : error}
            </div>
            <button onClick={() => setError(null)} className="text-[10px] uppercase font-bold hover:underline">Tutup</button>
          </motion.div>
        )}

        {publishedUrl && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-2xl mt-24 mb-8 p-4 bg-[#FFD700]/10 border border-[#FFD700]/20 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 z-20"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#FFD700] flex items-center justify-center text-[#0A0A0A]">
                <CheckCircle2 size={16} />
              </div>
              <div>
                <div className="text-xs font-bold text-[#FFD700]">Undangan Berhasil Di-publish!</div>
                <div className="text-[10px] text-white/60">Link undanganmu sudah aktif.</div>
              </div>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="flex-1 sm:w-48 bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-[10px] font-mono truncate text-white/60">
                {publishedUrl}
              </div>
              <button 
                onClick={() => window.open(publishedUrl, '_blank')}
                className="p-1.5 bg-[#FFD700] text-[#0A0A0A] rounded-lg hover:scale-110 transition-all"
              >
                <ExternalLink size={14} />
              </button>
            </div>
          </motion.div>
        )}

        <div className="relative mt-12 mb-20">
          {/* Mobile Frame Optimized Size - Matched to Photo 2 */}
          <div 
            ref={previewContainerRef}
            className="bg-[#0A0A0A] overflow-hidden rounded-[3rem] shadow-[0_0_100px_rgba(0,0,0,0.8)] aspect-[9/19] w-[260px] border-[8px] border-[#1A1A1A] relative"
          >
            {/* Phone Notch - Pill Style */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-5 bg-[#1A1A1A] rounded-b-2xl z-50 flex items-center justify-center">
              <div className="w-8 h-1 bg-black/40 rounded-full" />
            </div>

            <div className="h-full overflow-y-auto overflow-x-hidden no-scrollbar bg-black" style={{ touchAction: 'pan-y' }}>
              <div 
                className="origin-top-left"
                style={{ 
                  width: '375px',
                  transform: `scale(${previewScale})`,
                }}
              >
                {activeTemplate?.json ? (
                  <InvitationEngine data={activeTemplate.json} />
                ) : (
                  <div className="h-screen flex flex-col items-center justify-center text-white/20 p-8 text-center">
                    <Loader2 className="animate-spin mb-4" size={48} />
                    <p className="text-sm font-bold uppercase tracking-widest">
                      Memuat Template...
                    </p>
                    <p className="text-[10px] mt-2 italic">
                      Sedang menyiapkan preview undanganmu.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Decorative Side Buttons */}
          <div className="absolute -left-[10px] top-32 flex flex-col gap-4">
            <div className="w-[3px] h-8 bg-[#1A1A1A] rounded-l-full" />
            <div className="w-[3px] h-14 bg-[#1A1A1A] rounded-l-full" />
            <div className="w-[3px] h-14 bg-[#1A1A1A] rounded-l-full" />
          </div>
          <div className="absolute -right-[10px] top-40">
            <div className="w-[3px] h-16 bg-[#1A1A1A] rounded-r-full" />
          </div>
        </div>
        
        <p className="mt-12 text-[9px] text-white/10 uppercase tracking-[0.5em] font-bold">IkatJanji Mobile Engine v3.0</p>
      </div>

      {/* Panel Editor: Sisi Kanan */}
      <div className="w-[400px] bg-[#0A0A0A] border-l border-white/5 flex flex-col">
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <div>
            <h3 className="font-bold">Editor Panel</h3>
            <p className="text-[10px] text-white/40 uppercase tracking-widest">Kustomisasi Undangan</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
          {renderEditor()}
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: showSuccess || showPublishSuccess ? 1 : 0, y: showSuccess || showPublishSuccess ? 0 : 50 }}
        className={`fixed bottom-8 left-1/2 -translate-x-1/2 ${showPublishSuccess ? 'bg-[#FFD700] text-[#0A0A0A]' : 'bg-green-500 text-white'} px-6 py-4 rounded-xl font-bold shadow-2xl flex items-center gap-3 z-50 pointer-events-none`}
      >
        <CheckCircle2 size={20} />
        {showPublishSuccess ? 'Undangan berhasil di-publish!' : 'Perubahan berhasil disimpan!'}
      </motion.div>
    </div>
  );

  if (isStandalone) {
    if (!isAuthReady) {
      return (
        <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-[#FFD700]/20 border-t-[#FFD700] rounded-full animate-spin" />
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-[#0A0A0A] text-white flex flex-col">
        <Sidebar 
          activeTab="edit" 
          isOpen={isSidebarOpen}
          setIsOpen={setIsSidebarOpen}
          userRole={user?.role || 'member'}
        />

        <main className="lg:ml-72 flex-1 flex flex-col transition-all duration-300 overflow-hidden">
          {/* Header */}
          <header className="h-20 border-b border-white/5 bg-[#0A0A0A]/80 backdrop-blur-md sticky top-0 z-30 px-8 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="lg:hidden w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/60 hover:text-white transition-all"
              >
                <Menu size={20} />
              </button>
              {user?.role === 'admin' ? (
                <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-red-500/10 border border-red-500/20 rounded-lg">
                  <Settings size={14} className="text-red-500" />
                  <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest">Admin Mode</span>
                </div>
              ) : (
                <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-[#FFD700]/10 border border-[#FFD700]/20 rounded-lg">
                  <CheckCircle2 size={14} className="text-[#FFD700]" />
                  <span className="text-[10px] font-bold text-[#FFD700] uppercase tracking-widest">Member Mode</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-4">
              <button className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/60 hover:text-white transition-all relative">
                <Bell size={20} />
                <span className="absolute top-2 right-2 w-2 h-2 bg-[#FFD700] rounded-full border-2 border-[#0A0A0A]" />
              </button>
              <div className="h-10 w-px bg-white/5 mx-2" />
              <div className="flex items-center gap-3 pl-2 group cursor-pointer">
                <div className="text-right hidden sm:block">
                  <div className="text-sm font-bold group-hover:text-[#FFD700] transition-colors">{user?.displayName || 'User'}</div>
                  <div className="text-[10px] text-white/40 uppercase tracking-widest">Premium Member</div>
                </div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FFD700] to-[#FFA500] p-0.5">
                  <div className="w-full h-full rounded-full bg-[#0A0A0A] flex items-center justify-center overflow-hidden">
                    {user?.photoURL ? (
                      <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <User size={20} className="text-[#FFD700]" />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </header>

          <div className="flex-1 overflow-hidden">
            {content}
          </div>
        </main>
      </div>
    );
  }

  return content;
};