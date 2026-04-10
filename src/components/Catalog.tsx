import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Eye, ShoppingCart, Heart, Star, X, ExternalLink, CheckCircle2, CreditCard, ArrowRight, Loader2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { Template } from './dashboard/ManageTemplates';

export const Catalog = () => {
  const [allItems, setAllItems] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [previewItem, setPreviewItem] = useState<Template | null>(null);
  const [showCheckout, setShowCheckout] = useState(false);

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
        setAllItems(fallbackTemplates as Template[]);
        setIsLoading(false);
        return;
      }
      const templateData = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      })) as Template[];
      setAllItems(templateData);
      setIsLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'templates');
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const categories = ['Semua', ...new Set(allItems.map(item => item.category))];

  const filteredItems = activeCategory === 'Semua' 
    ? allItems 
    : allItems.filter(item => item.category === activeCategory);

  const handleLiveDemo = (url: string) => {
    if (url === '#') {
      alert('Demo link akan segera tersedia!');
      return;
    }
    window.open(url, '_blank');
  };

  const handleCheckout = () => {
    setShowCheckout(true);
  };

  return (
    <section id="catalog" className="py-24 bg-brand-accent/20">
      <div className="container mx-auto px-6">
        <div className="flex flex-col mb-16 gap-8">
          <div className="max-w-2xl">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Katalog <span className="neon-yellow-text">Desain</span>
            </h2>
            <p className="text-white/60">
              Pilih dari puluhan desain eksklusif yang telah kami siapkan untuk hari spesialmu. Semua desain dapat dikustomisasi sepenuhnya.
            </p>
          </div>
          
          <div className="flex flex-wrap gap-2 p-1 bg-white/5 rounded-2xl border border-white/10 w-fit">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  activeCategory === cat ? 'bg-brand-primary text-brand-secondary shadow-lg' : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {isLoading ? (
            <div className="col-span-full py-20 flex flex-col items-center justify-center text-white/20">
              <Loader2 className="animate-spin mb-4" size={48} />
              <p>Memuat katalog...</p>
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item, i) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3, delay: i * 0.02 }}
                  className="group relative glass-card overflow-hidden cursor-pointer"
                  onClick={() => setPreviewItem(item)}
                >
                  <div className="aspect-[3/4] overflow-hidden relative">
                    <img 
                      src={item.previewUrl} 
                      alt={item.name} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-white text-brand-secondary flex items-center justify-center hover:scale-110 transition-transform">
                        <Eye size={20} />
                      </div>
                    </div>
                    <div className="absolute top-4 right-4 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full flex items-center gap-1">
                      <Star size={12} className="text-brand-primary fill-brand-primary" />
                      <span className="text-[10px] font-bold">{item.rating || 5.0}</span>
                    </div>
                  </div>
                  
                  <div className="p-5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] uppercase tracking-widest text-brand-primary font-bold">{item.category}</span>
                      <Heart size={16} className="text-white/20 hover:text-red-500 cursor-pointer transition-colors" />
                    </div>
                    <h3 className="text-lg font-bold mb-1 group-hover:text-brand-primary transition-colors">{item.name}</h3>
                    <div className="text-md font-extrabold text-white/90">Rp {item.price || '149.000'}</div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>

        {filteredItems.length === 0 && (
          <div className="py-20 text-center">
            <p className="text-white/40 italic">Belum ada desain untuk kategori ini.</p>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      <AnimatePresence>
        {previewItem && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPreviewItem(null)}
              className="absolute inset-0 bg-black/90 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-5xl h-full max-h-[850px] bg-brand-secondary rounded-3xl overflow-hidden flex flex-col md:flex-row shadow-2xl border border-white/10"
            >
              <button 
                onClick={() => setPreviewItem(null)}
                className="absolute top-6 right-6 z-10 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-white/10 transition-colors"
              >
                <X size={24} />
              </button>

              {/* Preview Content */}
              <div className="w-full md:w-1/2 h-64 md:h-auto bg-brand-accent relative overflow-hidden group/img">
                {previewItem.gifUrl ? (
                  <img 
                    src={previewItem.gifUrl} 
                    alt={previewItem.name} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <img 
                    src={previewItem.previewUrl} 
                    alt={previewItem.name} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                )}
                <div className="absolute inset-0 bg-linear-to-t from-brand-secondary via-transparent to-transparent" />
                <div className="absolute bottom-8 left-8">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-primary/20 border border-brand-primary/30 text-brand-primary text-[10px] font-bold uppercase tracking-widest mb-2">
                    <span className="w-1.5 h-1.5 bg-brand-primary rounded-full animate-pulse" />
                    Live Preview
                  </div>
                </div>
              </div>

              <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col overflow-y-auto">
                <span className="text-xs uppercase tracking-widest text-brand-primary font-bold mb-4">{previewItem.category}</span>
                <h2 className="text-4xl font-bold mb-6">{previewItem.name}</h2>
                
                <div className="space-y-8 mb-10">
                  <p className="text-white/60 leading-relaxed">
                    {previewItem.description || `Template ini dirancang khusus untuk memberikan kesan ${previewItem.category.toLowerCase()} yang kental namun tetap modern.`}
                  </p>

                  <div className="glass-card p-6 border-brand-primary/20">
                    <h4 className="text-xs font-bold text-white/40 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-brand-primary" /> Data yang Dibutuhkan
                    </h4>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {previewItem.requiredFields?.map((field, idx) => (
                        <li key={idx} className="text-sm text-white/80 flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-brand-primary/50" />
                          {field}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="flex items-center gap-12">
                    <div>
                      <div className="text-xs text-white/40 uppercase tracking-widest mb-1">Harga Paket</div>
                      <div className="text-3xl font-extrabold text-brand-primary">Rp {previewItem.price || '149.000'}</div>
                    </div>
                    <div>
                      <div className="text-xs text-white/40 uppercase tracking-widest mb-1">Rating Tamu</div>
                      <div className="flex items-center gap-1">
                        <Star size={20} className="text-brand-primary fill-brand-primary" />
                        <span className="text-xl font-bold">{previewItem.rating || 5.0}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 mt-auto">
                  <button 
                    onClick={handleCheckout}
                    className="flex-1 py-4 bg-brand-primary text-brand-secondary font-bold rounded-2xl text-lg hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
                  >
                    Gunakan Template <ShoppingCart size={20} />
                  </button>
                  <button 
                    onClick={() => handleLiveDemo(previewItem.demoUrl || '#')}
                    className="flex-1 py-4 bg-white/5 border border-white/10 text-white font-bold rounded-2xl text-lg hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
                  >
                    Live Demo <ExternalLink size={20} />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Checkout Modal Overlay */}
      <AnimatePresence>
        {showCheckout && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCheckout(false)}
              className="absolute inset-0 bg-black/95 backdrop-blur-md"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative w-full max-w-xl glass-card p-10 border-brand-primary/30"
            >
              <button 
                onClick={() => setShowCheckout(false)}
                className="absolute top-6 right-6 text-white/40 hover:text-white"
              >
                <X size={24} />
              </button>

              <div className="text-center mb-10">
                <div className="w-20 h-20 bg-brand-primary/10 rounded-3xl flex items-center justify-center text-brand-primary mx-auto mb-6">
                  <CreditCard size={40} />
                </div>
                <h2 className="text-3xl font-bold mb-2">Selesaikan Pembayaran</h2>
                <p className="text-white/60">Pilih metode pembayaran untuk template <span className="text-white font-bold">{previewItem?.name}</span></p>
              </div>

              <div className="space-y-4 mb-10">
                {['Transfer Bank (BCA/Mandiri)', 'E-Wallet (OVO/Dana/Gopay)', 'QRIS (Instant Confirmation)'].map((method, i) => (
                  <button key={i} className="w-full p-5 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-between hover:border-brand-primary/50 hover:bg-white/10 transition-all group">
                    <span className="font-medium text-white/80">{method}</span>
                    <ArrowRight size={18} className="text-white/20 group-hover:text-brand-primary group-hover:translate-x-1 transition-all" />
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between p-6 bg-brand-primary/10 rounded-2xl border border-brand-primary/20">
                <div>
                  <div className="text-xs text-white/40 uppercase tracking-widest">Total Bayar</div>
                  <div className="text-2xl font-extrabold text-brand-primary">Rp {previewItem?.price}</div>
                </div>
                <button className="px-8 py-3 bg-brand-primary text-brand-secondary font-bold rounded-xl hover:scale-105 transition-transform">
                  Bayar Sekarang
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};


