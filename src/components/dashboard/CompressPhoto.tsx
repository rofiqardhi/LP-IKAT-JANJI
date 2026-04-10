import { useState, useRef } from 'react';
import { 
  Upload, 
  Trash2, 
  Download, 
  Settings,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';

interface CompressedImage {
  id: string;
  originalFile: File;
  compressedUrl: string;
  compressedName: string;
  originalSize: number;
  compressedSize: number;
  width: number;
  height: number;
  status: 'processing' | 'done' | 'error';
}

export default function CompressPhoto() {
  const [images, setImages] = useState<CompressedImage[]>([]);
  const [quality, setQuality] = useState(90);
  const [format, setFormat] = useState<'jpeg' | 'png' | 'webp'>('jpeg');
  const [maxSizeKB, setMaxSizeKB] = useState(500);
  const [isMaxSizeEnabled, setIsMaxSizeEnabled] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / 1048576).toFixed(2) + ' MB';
  };

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    let newFiles = Array.from(files).filter(f => f.type.startsWith('image/'));
    
    if (newFiles.length > 20) {
      alert('Maksimal 20 foto sekaligus');
      newFiles = newFiles.slice(0, 20);
    }
    
    const newImages: CompressedImage[] = newFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      originalFile: file,
      compressedUrl: '',
      compressedName: '',
      originalSize: file.size,
      compressedSize: 0,
      width: 0,
      height: 0,
      status: 'processing'
    }));

    setImages(prev => [...newImages, ...prev]);
    
    newImages.forEach(img => compressImage(img));
  };

  const compressImage = async (imgData: CompressedImage) => {
    const { originalFile } = imgData;
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const img = new Image();
      img.src = e.target?.result as string;
      
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        
        // Max dimensions
        const MAX_DIM = 2100;
        if (width > MAX_DIM || height > MAX_DIM) {
          const ratio = Math.min(MAX_DIM / width, MAX_DIM / height);
          width *= ratio;
          height *= ratio;
        }
        
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        
        const mimeType = `image/${format}`;
        const targetBytes = maxSizeKB * 1024;
        
        let currentQuality = quality / 100;
        let iterations = 0;
        const MAX_ITERATIONS = 5;

        const attemptCompression = (q: number) => {
          canvas.toBlob((blob) => {
            if (!blob) return;

            if (isMaxSizeEnabled && blob.size > targetBytes && iterations < MAX_ITERATIONS) {
              iterations++;
              attemptCompression(q * 0.8);
              return;
            }

            const url = URL.createObjectURL(blob);
            const originalName = originalFile.name.substring(0, originalFile.name.lastIndexOf('.'));
            const ext = format === 'jpeg' ? 'jpg' : format;
            
            setImages(prev => prev.map(item => 
              item.id === imgData.id ? {
                ...item,
                compressedUrl: url,
                compressedName: `${originalName}_compressed.${ext}`,
                compressedSize: blob.size,
                width: Math.round(width),
                height: Math.round(height),
                status: 'done'
              } : item
            ));
          }, mimeType, q);
        };

        attemptCompression(currentQuality);
      };
    };
    reader.readAsDataURL(originalFile);
  };

  const downloadImage = (img: CompressedImage) => {
    const a = document.createElement('a');
    a.href = img.compressedUrl;
    a.download = img.compressedName;
    a.click();
  };

  const removeImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
  };

  const clearAll = () => {
    setImages([]);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Compress Photo</h2>
          <p className="text-gray-400 mt-1">Optimalkan ukuran foto Anda untuk performa website yang lebih cepat.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Settings */}
        <div className="lg:col-span-4 space-y-8 bg-[#1A1A1A] p-8 rounded-[2rem] border border-white/5 shadow-2xl h-fit">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#FFD700]/10 rounded-xl flex items-center justify-center text-[#FFD700]">
              <Settings size={24} />
            </div>
            <h3 className="text-xl font-bold text-white">Settings</h3>
          </div>

          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-sm font-bold text-gray-300">Kualitas</label>
                <span className="text-xs font-bold text-[#FFD700] px-2 py-1 bg-[#FFD700]/10 rounded-lg">{quality}%</span>
              </div>
              <input 
                type="range" 
                min="10" max="100" 
                value={quality}
                onChange={(e) => setQuality(parseInt(e.target.value))}
                className="w-full accent-[#FFD700] h-1.5 bg-[#0A0A0A] rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div className="space-y-3">
              <label className="text-sm font-bold text-gray-300">Format Output</label>
              <div className="grid grid-cols-3 gap-2">
                {(['jpeg', 'webp', 'png'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFormat(f)}
                    className={cn(
                      "py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all border",
                      format === f 
                        ? "bg-[#FFD700] text-black border-[#FFD700]" 
                        : "bg-[#0A0A0A] text-gray-500 border-white/5 hover:border-gray-700"
                    )}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4 pt-2 border-t border-white/5">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className={cn(
                  "w-5 h-5 rounded border-2 flex items-center justify-center transition-all",
                  isMaxSizeEnabled ? "bg-[#FFD700] border-[#FFD700]" : "border-white/5 group-hover:border-gray-600"
                )}>
                  <input 
                    type="checkbox" 
                    checked={isMaxSizeEnabled}
                    onChange={(e) => setIsMaxSizeEnabled(e.target.checked)}
                    className="hidden" 
                  />
                  {isMaxSizeEnabled && <CheckCircle2 size={12} className="text-black" />}
                </div>
                <span className="text-sm font-bold text-gray-300 group-hover:text-white transition-colors">
                  Batasi Ukuran Maksimal
                </span>
              </label>
              
              <div className={cn("flex items-center gap-3 transition-all", !isMaxSizeEnabled && "opacity-30 pointer-events-none grayscale")}>
                <input 
                  type="number" 
                  value={maxSizeKB}
                  onChange={(e) => setMaxSizeKB(parseInt(e.target.value))}
                  className="w-full p-4 bg-[#0A0A0A] border border-white/5 rounded-2xl text-sm font-bold text-white outline-none focus:ring-2 focus:ring-[#FFD700]/20"
                />
                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">KB</span>
              </div>
            </div>
          </div>
        </div>

        {/* Upload & Results */}
        <div className="lg:col-span-8 space-y-8">
          <div 
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFiles(e.dataTransfer.files);
            }}
            className="group relative border-2 border-dashed border-white/5 hover:border-[#FFD700] bg-[#1A1A1A] p-16 rounded-[2rem] text-center cursor-pointer transition-all hover:bg-[#FFD700]/[0.02] shadow-2xl"
          >
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={(e) => handleFiles(e.target.files)}
              multiple 
              accept="image/*"
              className="hidden" 
            />
            <div className="flex flex-col items-center gap-6">
              <div className="w-20 h-20 bg-[#FFD700]/10 text-[#FFD700] rounded-[1.5rem] flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-[#FFD700]/10">
                <Upload size={40} />
              </div>
              <div>
                <p className="text-xl font-bold text-white">Pilih atau Tarik Foto</p>
                <p className="text-sm text-gray-500 mt-2">Mendukung format JPG, PNG, WEBP (Maks 10MB)</p>
              </div>
            </div>
          </div>

          {images.length > 0 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white">Hasil Kompresi ({images.length})</h3>
                <button 
                  onClick={clearAll}
                  className="text-xs font-bold text-red-500 hover:text-red-400 flex items-center gap-2"
                >
                  <Trash2 size={16} />
                  HAPUS SEMUA
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <AnimatePresence initial={false}>
                  {images.map((img) => (
                    <motion.div
                      key={img.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="bg-[#1A1A1A] p-6 rounded-[2rem] border border-white/5 shadow-xl flex flex-col gap-6 group relative overflow-hidden"
                    >
                      <div className="relative aspect-video bg-[#0A0A0A] rounded-2xl overflow-hidden border border-white/5">
                        {img.status === 'done' ? (
                          <img 
                            src={img.compressedUrl} 
                            alt={img.compressedName}
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <RefreshCw className="animate-spin text-[#FFD700]" size={32} />
                          </div>
                        )}
                        <button 
                          onClick={() => removeImage(img.id)}
                          className="absolute top-3 right-3 p-2 bg-black/60 text-white rounded-xl opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-bold text-white truncate max-w-[180px]">
                            {img.originalFile.name}
                          </p>
                          {img.status === 'done' && (
                            <span className="text-[10px] font-bold text-[#FFD700] bg-[#FFD700]/10 px-3 py-1 rounded-full flex items-center gap-2 border border-[#FFD700]/20">
                              <CheckCircle2 size={12} />
                              OPTIMIZED
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="p-3 bg-[#0A0A0A]/50 border border-white/5 rounded-xl">
                            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Original</p>
                            <p className="text-sm font-bold text-gray-300 mt-1">{formatFileSize(img.originalSize)}</p>
                          </div>
                          <div className="p-3 bg-[#FFD700]/5 border border-[#FFD700]/10 rounded-xl">
                            <p className="text-[10px] text-[#FFD700]/50 uppercase font-bold tracking-widest">Compressed</p>
                            <p className="text-sm font-bold text-[#FFD700] mt-1">
                              {img.status === 'done' ? formatFileSize(img.compressedSize) : '...'}
                            </p>
                          </div>
                        </div>

                        {img.status === 'done' && (
                          <button 
                            onClick={() => downloadImage(img)}
                            className="w-full py-4 bg-[#FFD700] text-black rounded-2xl font-bold uppercase tracking-widest hover:bg-white transition-all shadow-lg shadow-[#FFD700]/10 flex items-center justify-center gap-3 text-sm"
                          >
                            <Download size={20} />
                            Download
                          </button>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
