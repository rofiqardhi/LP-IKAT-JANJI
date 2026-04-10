import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Eye, Search, Loader2, Lock } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { Template } from './ManageTemplates';
import { cn } from '../../lib/utils';

export const TemplateCatalog = ({ onSelect, assignedTemplateId }: { onSelect: (id: string) => void, assignedTemplateId?: string }) => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'templates'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (snapshot.empty) {
        const fallbackTemplates = [
          { 
            id: 'modern-era', 
            name: 'Modern Era Template', 
            category: 'Modern', 
            isPremium: true, 
            previewUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80',
            price: '149.000',
            rating: 5.0,
            description: 'Desain minimalis dan elegan dengan sentuhan modern yang bersih.',
            requiredFields: ['Nama Mempelai', 'Tanggal Acara', 'Lokasi', 'Foto Galeri']
          }
        ];
        setTemplates(fallbackTemplates as Template[]);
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

  const filteredTemplates = templates.filter(template => {
    const query = searchQuery.toLowerCase();
    return (
      template.name.toLowerCase().includes(query) ||
      template.category.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold mb-2">
            {assignedTemplateId ? 'Template Kamu' : 'Katalog Template'}
          </h2>
          <p className="text-white/40">
            {assignedTemplateId 
              ? 'Ini adalah template yang telah ditentukan untuk paket kamu.' 
              : 'Pilih template yang ingin kamu gunakan untuk undanganmu.'}
          </p>
        </div>
        
        {!assignedTemplateId && (
          <div className="relative w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
            <input 
              type="text" 
              placeholder="Cari template..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-[#FFD700] transition-colors text-sm"
            />
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="h-64 flex flex-col items-center justify-center text-white/20 bg-[#1A1A1A] rounded-2xl border border-white/5 border-dashed">
          <Loader2 className="animate-spin mb-4" size={48} />
          <p>Memuat katalog...</p>
        </div>
      ) : filteredTemplates.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map((template) => {
            const isActive = assignedTemplateId === template.id;
            const isLocked = assignedTemplateId && !isActive;

            return (
              <motion.div
                key={template.id}
                whileHover={!isLocked ? { y: -5 } : {}}
                className={cn(
                  "glass-card bg-[#1A1A1A] border-white/5 overflow-hidden group relative",
                  isLocked && "opacity-40 grayscale"
                )}
              >
                <div className="aspect-[3/4] relative overflow-hidden">
                  <img 
                    src={template.previewUrl} 
                    alt={template.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                  
                  {isLocked ? (
                    <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center text-[#FFD700] border border-white/10">
                        <Lock size={20} />
                      </div>
                      <span className="text-[10px] font-bold text-white uppercase tracking-widest bg-black/60 px-3 py-1 rounded-full">Locked</span>
                    </div>
                  ) : (
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                      <button className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-all">
                        <Eye size={20} />
                      </button>
                      <button 
                        onClick={() => onSelect(template.id)}
                        className="w-12 h-12 rounded-full bg-[#FFD700] flex items-center justify-center text-[#0A0A0A] hover:scale-110 transition-all"
                      >
                        <CheckCircle2 size={20} />
                      </button>
                    </div>
                  )}

                  {isActive && (
                    <div className="absolute top-4 left-4 px-3 py-1.5 bg-[#FFD700] text-[#0A0A0A] text-[10px] font-bold rounded-full uppercase tracking-widest flex items-center gap-2 shadow-lg">
                      <CheckCircle2 size={12} /> Active Template
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <div className="text-[10px] text-[#FFD700] font-bold uppercase tracking-widest mb-1">{template.category}</div>
                  <h3 className="font-bold text-lg">{template.name}</h3>
                  {!isLocked ? (
                    <button 
                      onClick={() => onSelect(template.id)}
                      className={cn(
                        "mt-4 w-full py-2 border rounded-lg text-sm font-bold transition-all",
                        isActive 
                          ? "bg-[#FFD700] border-[#FFD700] text-[#0A0A0A]" 
                          : "bg-white/5 border-white/10 text-white hover:bg-[#FFD700] hover:text-[#0A0A0A]"
                      )}
                    >
                      {isActive ? 'Template Aktif' : 'Gunakan Template'}
                    </button>
                  ) : (
                    <div className="mt-4 w-full py-2 bg-white/5 border border-white/10 rounded-lg text-sm font-bold text-white/20 text-center cursor-not-allowed">
                      Tidak Tersedia
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="h-64 flex flex-col items-center justify-center text-white/20 bg-[#1A1A1A] rounded-2xl border border-white/5 border-dashed">
          <Search size={48} strokeWidth={1} className="mb-4" />
          <p>Tidak ada template yang ditemukan</p>
        </div>
      )}
    </div>
  );
};
