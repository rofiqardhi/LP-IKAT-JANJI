import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Grid, Plus, Search, Edit2, Trash2, Eye, CheckCircle2, X, Image as ImageIcon, Tag, Layout, Loader2, AlertTriangle } from 'lucide-react';
import { cn } from '../../lib/utils';
import { storage, db, auth, handleFirestoreError, OperationType } from '../../lib/firebase';
import { collection, getDocs, addDoc, deleteDoc, doc, setDoc, onSnapshot, query, orderBy, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { onAuthStateChanged } from 'firebase/auth';
import { InvitationEngine } from '../InvitationEngine';

export interface Template {
  id: string;
  name: string;
  category: string;
  type: 'Premium' | 'Gold';
  isPremium: boolean;
  previewUrl: string;
  gifUrl?: string;
  demoUrl?: string;
  price?: string;
  rating?: number;
  description?: string;
  requiredFields?: string[];
  jsonData?: any;
}

export const ManageTemplates = () => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [previewingTemplate, setPreviewingTemplate] = useState<Template | null>(null);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [newTemplate, setNewTemplate] = useState<Omit<Template, 'id'>>({
    name: '',
    category: 'Modern',
    type: 'Premium',
    isPremium: true,
    previewUrl: '',
    price: '149.000',
    rating: 5.0,
    description: '',
    requiredFields: ['Nama Mempelai', 'Tanggal Acara', 'Lokasi', 'Foto Galeri'],
    jsonData: {
      config: {
        globalVideo: 'f2wm5ZfmPbY',
        overlayOpacity: 0.6,
        primaryColor: '#FFD700',
      },
      sections: [
        { type: 'cover', fields: {} },
        { type: 'profile', fields: { side: 'groom' } },
        { type: 'profile', fields: { side: 'bride' } },
        { type: 'event', fields: {} },
        { type: 'gallery', fields: {} },
        { type: 'rsvp', fields: {} }
      ]
    }
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
      } else {
        const dummyUser = localStorage.getItem('dummy_user');
        if (dummyUser) {
          setUser(JSON.parse(dummyUser));
        }
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'templates'));
    const unsubscribe = onSnapshot(q, async (snapshot) => {
      if (snapshot.empty) {
        // Seed initial templates if empty
        const initialTemplates = [
          { 
            id: 'modern-era', 
            name: 'Modern Era Template', 
            category: 'Modern', 
            type: 'Premium',
            isPremium: true, 
            previewUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80',
            price: '149.000',
            rating: 5.0,
            description: 'Desain minimalis dan elegan dengan sentuhan modern yang bersih.',
            requiredFields: ['Nama Mempelai', 'Tanggal Acara', 'Lokasi', 'Foto Galeri'],
            jsonData: {
              config: { globalVideo: 'f2wm5ZfmPbY', overlayOpacity: 0.6, primaryColor: '#FFD700' },
              sections: [
                { type: 'cover', fields: {} },
                { type: 'quote', fields: {} },
                { type: 'profile', fields: { side: 'groom' } },
                { type: 'profile', fields: { side: 'bride' } },
                { type: 'countdown', fields: {} },
                { type: 'event', fields: {} },
                { type: 'gallery', fields: {} },
                { type: 'rsvp', fields: {} },
                { type: 'closing', fields: {} }
              ]
            }
          },
          { 
            id: 'cinematic', 
            name: 'Cinematic Template', 
            category: 'Elegant', 
            type: 'Premium',
            isPremium: true, 
            previewUrl: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&q=80',
            price: '199.000',
            rating: 4.9,
            description: 'Tampilan sinematik yang dramatis dan romantis.',
            requiredFields: ['Nama Mempelai', 'Tanggal Acara', 'Lokasi', 'Foto Galeri', 'Video Background'],
            jsonData: {
              config: { globalVideo: 'f2wm5ZfmPbY', overlayOpacity: 0.8, primaryColor: '#FFFFFF' },
              sections: [
                { type: 'cover', fields: {} },
                { type: 'profile', fields: { side: 'groom' } },
                { type: 'profile', fields: { side: 'bride' } },
                { type: 'event', fields: {} },
                { type: 'gallery', fields: {} },
                { type: 'rsvp', fields: {} }
              ]
            }
          },
          { 
            id: 'classic-white', 
            name: 'Classic White', 
            category: 'Classic', 
            type: 'Free',
            isPremium: false, 
            previewUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80',
            price: '0',
            rating: 4.8,
            description: 'Desain klasik putih yang abadi dan suci.',
            requiredFields: ['Nama Mempelai', 'Tanggal Acara', 'Lokasi'],
            jsonData: {
              config: { globalVideo: '', overlayOpacity: 0.4, primaryColor: '#F5F5F5' },
              sections: [
                { type: 'cover', fields: {} },
                { type: 'profile', fields: { side: 'groom' } },
                { type: 'profile', fields: { side: 'bride' } },
                { type: 'event', fields: {} },
                { type: 'rsvp', fields: {} }
              ]
            }
          },
          {
            id: 'dynamic-engine',
            name: 'Dynamic Engine (Data-Driven)',
            category: 'Modern',
            type: 'Premium',
            isPremium: true,
            previewUrl: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&q=80',
            price: '249.000',
            rating: 5.0,
            description: 'Sistem undangan berbasis JSON yang sangat modular dan fleksibel.',
            requiredFields: ['JSON Data', 'Global Video'],
            jsonData: {
              config: { globalVideo: 'f2wm5ZfmPbY', overlayOpacity: 0.6, primaryColor: '#FFD700' },
              sections: [
                { type: 'cover', fields: {} },
                { type: 'quote', fields: {} },
                { type: 'profile', fields: { side: 'groom' } },
                { type: 'profile', fields: { side: 'bride' } },
                { type: 'countdown', fields: {} },
                { type: 'event', fields: {} },
                { type: 'gallery', fields: {} },
                { type: 'rsvp', fields: {} },
                { type: 'closing', fields: {} }
              ]
            }
          },
          {
            id: 'rofiq-nikah',
            name: 'ROFIQ NIKAH',
            category: 'Elegant',
            type: 'Premium',
            isPremium: true,
            previewUrl: 'https://groovepublic.com/wp-content/uploads/2025/11/BAE_3967_compressed-1.jpg',
            price: '249.000',
            rating: 5.0,
            description: 'Template eksklusif dengan latar belakang video dan desain tipografi mewah.',
            requiredFields: ['Nama Mempelai', 'Tanggal Acara', 'Lokasi', 'Foto Galeri', 'Video Background', 'Love Story'],
            jsonData: {
              config: { globalVideo: 'f2wm5ZfmPbY', overlayOpacity: 0.7, primaryColor: '#FFD700' },
              sections: [
                { type: 'cover', fields: {} },
                { type: 'profile', fields: { side: 'groom' } },
                { type: 'profile', fields: { side: 'bride' } },
                { type: 'event', fields: {} },
                { type: 'gallery', fields: {} },
                { type: 'rsvp', fields: {} }
              ]
            }
          }
        ];

        try {
          for (const t of initialTemplates) {
            await setDoc(doc(db, 'templates', t.id), t);
          }
        } catch (e) {
          console.error('Failed to seed templates:', e);
          // If seeding fails (e.g. not admin), still show the initial templates locally
          setTemplates(initialTemplates as Template[]);
        }
        setIsLoading(false);
        return;
      }

      const templateData = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      })) as Template[];
      setTemplates(templateData);
      setIsLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'templates');
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredTemplates = templates.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    t.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Hanya file gambar yang diperbolehkan.');
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const storageRef = ref(storage, `templates/${Date.now()}_${file.name}`);
      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);
      setNewTemplate(prev => ({ ...prev, previewUrl: downloadURL }));
    } catch (err: any) {
      console.error('Upload error:', err);
      setError('Gagal mengunggah gambar: ' + err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      setError('Anda harus login terlebih dahulu untuk mengelola template.');
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      const id = editingTemplateId || newTemplate.name.toLowerCase().replace(/\s+/g, '-');
      const templateRef = doc(db, 'templates', id);
      
      const templateData = {
        ...newTemplate,
        previewUrl: newTemplate.previewUrl || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80',
        id,
        updatedAt: new Date().toISOString()
      };

      await setDoc(templateRef, templateData, { merge: true });
      
      setIsModalOpen(false);
      setEditingTemplateId(null);
      resetForm();
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    } catch (err: any) {
      console.error('Save error:', err);
      let message = 'Gagal menyimpan template.';
      if (err.message.includes('permission-denied')) {
        message = 'Akses ditolak. Anda tidak memiliki izin untuk mengelola template (Harus Admin).';
      } else if (err.message.includes('quota-exceeded')) {
        message = 'Kuota Firestore terlampaui.';
      }
      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  const resetForm = () => {
    setNewTemplate({ 
      name: '', 
      category: 'Modern', 
      type: 'Premium',
      isPremium: true, 
      previewUrl: '',
      price: '149.000',
      rating: 5.0,
      description: '',
      requiredFields: ['Nama Mempelai', 'Tanggal Acara', 'Lokasi', 'Foto Galeri'],
      jsonData: {
        config: { globalVideo: 'f2wm5ZfmPbY', overlayOpacity: 0.6, primaryColor: '#FFD700' },
        sections: [
          { type: 'cover', fields: {} },
          { type: 'profile', fields: { side: 'groom' } },
          { type: 'profile', fields: { side: 'bride' } },
          { type: 'event', fields: {} },
          { type: 'gallery', fields: {} },
          { type: 'rsvp', fields: {} }
        ]
      }
    });
  };

  const handleEditClick = (template: Template) => {
    setEditingTemplateId(template.id);
    setNewTemplate({
      name: template.name,
      category: template.category,
      type: template.type,
      isPremium: template.isPremium,
      previewUrl: template.previewUrl,
      price: template.price || '149.000',
      rating: template.rating || 5.0,
      description: template.description || '',
      requiredFields: template.requiredFields || [],
      jsonData: template.jsonData || {}
    });
    setIsModalOpen(true);
  };

  const handlePreviewClick = (template: Template) => {
    setPreviewingTemplate(template);
    setIsPreviewModalOpen(true);
  };

  const handleDeleteTemplate = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus template ini?')) return;
    try {
      await deleteDoc(doc(db, 'templates', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `templates/${id}`);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Kelola Template</h2>
          <p className="text-white/40">Tambah, edit, atau hapus template undangan yang tersedia.</p>
        </div>
        <button 
          onClick={() => {
            setEditingTemplateId(null);
            resetForm();
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 px-6 py-3 bg-[#FFD700] text-[#0A0A0A] font-bold rounded-xl hover:scale-[1.02] transition-transform"
        >
          <Plus size={20} /> Tambah Template Baru
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={20} />
        <input 
          type="text"
          placeholder="Cari template..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-[#1A1A1A] border border-white/5 rounded-2xl pl-12 pr-4 py-4 focus:outline-none focus:border-[#FFD700] transition-colors"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full h-64 flex flex-col items-center justify-center text-white/20">
            <Loader2 className="animate-spin mb-4" size={48} />
            <p>Memuat template...</p>
          </div>
        ) : filteredTemplates.map((template) => (
          <div key={template.id} className="glass-card bg-[#1A1A1A] border-white/5 overflow-hidden group hover:border-white/10 transition-all">
            <div className="aspect-video relative overflow-hidden">
              <img src={template.previewUrl} alt={template.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                <button 
                  onClick={() => handlePreviewClick(template)}
                  className="p-3 bg-white/10 rounded-full text-white hover:bg-[#FFD700] hover:text-[#0A0A0A] transition-all"
                >
                  <Eye size={20} />
                </button>
                <button 
                  onClick={() => handleEditClick(template)}
                  className="p-3 bg-white/10 rounded-full text-white hover:bg-blue-500 transition-all"
                >
                  <Edit2 size={20} />
                </button>
                <button 
                  onClick={() => handleDeleteTemplate(template.id)}
                  className="p-3 bg-white/10 rounded-full text-white hover:bg-red-500 transition-all"
                >
                  <Trash2 size={20} />
                </button>
              </div>
              {template.type && (
                <div className={cn(
                  "absolute top-4 right-4 px-3 py-1 text-[#0A0A0A] text-[10px] font-bold rounded-full uppercase tracking-widest",
                  template.type === 'Gold' ? "bg-[#FFD700]" : "bg-white/90"
                )}>
                  {template.type}
                </div>
              )}
            </div>
            <div className="p-6">
              <div className="text-[10px] font-bold text-[#FFD700] uppercase tracking-widest mb-1">{template.category}</div>
              <h3 className="text-lg font-bold text-white mb-4">{template.name}</h3>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-white/40 text-xs">
                  <CheckCircle2 size={14} className="text-green-500" />
                  Aktif
                </div>
                <button className="text-xs font-bold text-[#FFD700] hover:underline">Detail Template</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Template Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-[#1A1A1A] border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className="p-8 border-b border-white/5 flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold">{editingTemplateId ? 'Edit Template' : 'Tambah Template Baru'}</h3>
                  <p className="text-white/40 text-sm">{editingTemplateId ? 'Perbarui detail template undangan.' : 'Masukkan detail template undangan baru.'}</p>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:text-white transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleAddTemplate} className="p-8 space-y-6">
                {error && (
                  <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-500 animate-in fade-in slide-in-from-top-2">
                    <AlertTriangle className="shrink-0 mt-0.5" size={18} />
                    <p className="text-sm font-medium">{error}</p>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Nama Template</label>
                  <div className="relative">
                    <Layout className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                    <input 
                      type="text" 
                      required
                      value={newTemplate.name}
                      onChange={(e) => setNewTemplate({...newTemplate, name: e.target.value})}
                      placeholder="Contoh: Modern Elegant"
                      className="w-full bg-black/40 border border-white/10 rounded-xl pl-12 pr-4 py-4 focus:outline-none focus:border-[#FFD700] transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Kategori</label>
                    <div className="relative">
                      <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                      <select 
                        value={newTemplate.category}
                        onChange={(e) => setNewTemplate({...newTemplate, category: e.target.value})}
                        className="w-full bg-black/40 border border-white/10 rounded-xl pl-12 pr-4 py-4 focus:outline-none focus:border-[#FFD700] transition-colors appearance-none"
                      >
                        <option value="Modern">Modern</option>
                        <option value="Elegant">Elegant</option>
                        <option value="Classic">Classic</option>
                        <option value="Minimalist">Minimalist</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Tipe</label>
                    <div className="flex gap-2 p-1 bg-black/40 border border-white/10 rounded-xl">
                      <button
                        type="button"
                        onClick={() => setNewTemplate({...newTemplate, type: 'Premium', isPremium: true})}
                        className={cn(
                          "flex-1 py-3 rounded-lg text-xs font-bold transition-all",
                          newTemplate.type === 'Premium' ? "bg-white/10 text-white" : "text-white/40 hover:text-white"
                        )}
                      >
                        PREMIUM
                      </button>
                      <button
                        type="button"
                        onClick={() => setNewTemplate({...newTemplate, type: 'Gold', isPremium: true})}
                        className={cn(
                          "flex-1 py-3 rounded-lg text-xs font-bold transition-all",
                          newTemplate.type === 'Gold' ? "bg-[#FFD700] text-[#0A0A0A]" : "text-white/40 hover:text-white"
                        )}
                      >
                        GOLD
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Gambar Preview</label>
                  <div className="flex items-center gap-4">
                    <div 
                      onClick={() => document.getElementById('template-image-upload')?.click()}
                      className="w-24 h-24 bg-black/40 border border-white/10 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-[#FFD700] transition-all overflow-hidden relative group"
                    >
                      {newTemplate.previewUrl ? (
                        <>
                          <img src={newTemplate.previewUrl} className="w-full h-full object-cover" alt="Preview" />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <Plus size={20} className="text-white" />
                          </div>
                        </>
                      ) : (
                        <>
                          {isUploading ? <Loader2 className="animate-spin text-[#FFD700]" size={20} /> : <Plus size={20} className="text-white/20" />}
                          <span className="text-[10px] font-bold text-white/20 uppercase">Upload</span>
                        </>
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-white/40 mb-2">Unggah gambar preview template (Opsional, Maksimal 2MB).</p>
                      <input 
                        id="template-image-upload"
                        type="file" 
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                      {isUploading && (
                        <div className="flex items-center gap-2 text-[#FFD700] text-[10px] font-bold uppercase tracking-widest">
                          <Loader2 size={12} className="animate-spin" />
                          Mengunggah...
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest">JSON Data (Sections & Config)</label>
                  <textarea 
                    value={JSON.stringify(newTemplate.jsonData, null, 2)}
                    onChange={(e) => {
                      try {
                        const parsed = JSON.parse(e.target.value);
                        setNewTemplate({...newTemplate, jsonData: parsed});
                      } catch (err) {
                        // Keep as string while editing
                      }
                    }}
                    placeholder='{"config": {...}, "sections": [...]}'
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-xs font-mono focus:outline-none focus:border-[#FFD700] h-32 resize-none"
                  />
                  <p className="text-[10px] text-white/40 italic">Struktur JSON untuk mendefinisikan section dan konfigurasi template.</p>
                </div>

                <button 
                  type="submit"
                  disabled={isSaving}
                  className="w-full py-4 bg-[#FFD700] text-[#0A0A0A] font-bold rounded-xl hover:scale-[1.02] transition-transform shadow-[0_0_30px_-5px_rgba(255,215,0,0.3)] mt-4 disabled:opacity-50 disabled:hover:scale-100"
                >
                  {isSaving ? 'Menyimpan...' : (editingTemplateId ? 'Perbarui Template' : 'Simpan Template')}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Preview Modal */}
      <AnimatePresence>
        {isPreviewModalOpen && previewingTemplate && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 md:p-10">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsPreviewModalOpen(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative w-full max-w-md h-[80vh] bg-[#0A0A0A] rounded-[2.5rem] overflow-hidden shadow-2xl border border-white/10 flex flex-col"
            >
              <div className="absolute top-6 right-6 z-50">
                <button 
                  onClick={() => setIsPreviewModalOpen(false)}
                  className="w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-white/10 transition-colors backdrop-blur-md"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar">
                <InvitationEngine data={previewingTemplate.jsonData} />
              </div>
              
              <div className="p-6 bg-[#1A1A1A] border-t border-white/5 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold text-[#FFD700] uppercase tracking-widest">{previewingTemplate.category}</div>
                  <div className="text-sm font-bold text-white">{previewingTemplate.name}</div>
                </div>
                <div className="text-xs font-bold text-white/40 uppercase tracking-widest">Preview Mode</div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Success Toast */}
      <AnimatePresence>
        {showSuccessToast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 right-8 bg-[#FFD700] text-[#0A0A0A] px-6 py-4 rounded-xl font-bold shadow-2xl flex items-center gap-3 z-50"
          >
            <CheckCircle2 size={20} />
            Template berhasil disimpan!
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
