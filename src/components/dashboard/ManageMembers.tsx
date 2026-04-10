import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Users, Plus, Search, Mail, Lock, Package, Grid, Trash2, Edit2, CheckCircle2, AlertCircle } from 'lucide-react';
import { db, auth } from '../../lib/firebase';
import { collection, query, where, getDocs, addDoc, serverTimestamp, doc, updateDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import { createUserWithEmailAndPassword, signOut, signInWithEmailAndPassword } from 'firebase/auth';
import { cn } from '../../lib/utils';
import { Template } from './ManageTemplates';

interface Member {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  role: 'member';
  package: 'Premium' | 'Gold';
  templateId: string;
  createdAt: any;
}

export const ManageMembers = () => {
  const [members, setMembers] = useState<Member[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [editingMember, setEditingMember] = useState<(Member & { password?: string }) | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [newMember, setNewMember] = useState({
    email: '',
    password: '',
    displayName: '',
    package: 'Premium' as 'Premium' | 'Gold',
    templateId: ''
  });
  
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  useEffect(() => {
    // Fetch Members
    const qMembers = query(collection(db, 'users'), where('role', '==', 'member'));
    const unsubscribeMembers = onSnapshot(qMembers, (snapshot) => {
      const membersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Member[];
      setMembers(membersData);
      setIsLoading(false);
    }, (error) => {
      console.error('Error fetching members:', error);
      setIsLoading(false);
    });

    // Fetch Templates
    const qTemplates = query(collection(db, 'templates'));
    const unsubscribeTemplates = onSnapshot(qTemplates, (snapshot) => {
      const templateData = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      })) as Template[];
      setTemplates(templateData);
      if (templateData.length > 0 && !newMember.templateId) {
        setNewMember(prev => ({ ...prev, templateId: templateData[0].id }));
      }
    });

    return () => {
      unsubscribeMembers();
      unsubscribeTemplates();
    };
  }, []);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setStatus(null);

    try {
      const dummyUid = `member-${Math.random().toString(36).substring(7)}`;
      
      await addDoc(collection(db, 'users'), {
        uid: dummyUid,
        email: newMember.email,
        password: newMember.password,
        displayName: newMember.displayName,
        role: 'member',
        package: newMember.package,
        templateId: newMember.templateId,
        createdAt: serverTimestamp()
      });

      setStatus({ type: 'success', message: 'Member berhasil ditambahkan!' });
      setIsAdding(false);
      setNewMember({ email: '', password: '', displayName: '', package: 'Premium', templateId: templates[0]?.id || '' });
    } catch (error: any) {
      setStatus({ type: 'error', message: 'Gagal menambahkan member: ' + error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    setIsLoading(true);
    setStatus(null);

    try {
      const memberRef = doc(db, 'users', editingMember.id);
      const updateData: any = {
        displayName: editingMember.displayName,
        email: editingMember.email,
        package: editingMember.package,
        templateId: editingMember.templateId
      };

      if (editingMember.password) {
        updateData.password = editingMember.password;
      }

      await updateDoc(memberRef, updateData);

      setStatus({ type: 'success', message: 'Data member berhasil diperbarui!' });
      setEditingMember(null);
    } catch (error: any) {
      setStatus({ type: 'error', message: 'Gagal memperbarui member: ' + error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteMember = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus member ini?')) return;
    setIsLoading(true);
    try {
      await deleteDoc(doc(db, 'users', id));
      setStatus({ type: 'success', message: 'Member berhasil dihapus!' });
    } catch (error: any) {
      setStatus({ type: 'error', message: 'Gagal menghapus member: ' + error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const filteredMembers = members.filter(m => 
    m.email.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.displayName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Kelola Member</h2>
          <p className="text-white/40">Daftar pengguna yang telah berlangganan paket undangan.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 px-6 py-3 bg-[#FFD700] text-[#0A0A0A] font-bold rounded-xl hover:scale-[1.02] transition-transform"
        >
          <Plus size={20} /> Tambah Member Baru
        </button>
      </div>

      {status && (
        <div className={cn(
          "p-4 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4",
          status.type === 'success' ? "bg-green-500/10 border border-green-500/20 text-green-500" : "bg-red-500/10 border border-red-500/20 text-red-500"
        )}>
          {status.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <p className="text-sm font-medium">{status.message}</p>
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={20} />
        <input 
          type="text"
          placeholder="Cari member berdasarkan nama atau email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-[#1A1A1A] border border-white/5 rounded-2xl pl-12 pr-4 py-4 focus:outline-none focus:border-[#FFD700] transition-colors"
        />
      </div>

      <div className="grid grid-cols-1 gap-4">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-2 border-[#FFD700]/20 border-t-[#FFD700] rounded-full animate-spin" />
          </div>
        ) : filteredMembers.length > 0 ? (
          filteredMembers.map((member) => (
            <div key={member.id} className="glass-card p-6 bg-[#1A1A1A] border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-white/10 transition-all">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-[#FFD700]">
                  <Users size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-white">{member.displayName}</h3>
                  <p className="text-sm text-white/40">{member.email}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div className="px-3 py-1.5 bg-[#FFD700]/10 border border-[#FFD700]/20 rounded-lg flex items-center gap-2">
                  <Package size={14} className="text-[#FFD700]" />
                  <span className="text-[10px] font-bold text-[#FFD700] uppercase tracking-widest">{member.package}</span>
                </div>
                <div className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg flex items-center gap-2">
                  <Grid size={14} className="text-white/40" />
                  <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">{member.templateId}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setEditingMember(member)}
                  className="p-3 bg-white/5 rounded-xl text-white/40 hover:text-white hover:bg-white/10 transition-all"
                >
                  <Edit2 size={18} />
                </button>
                <button 
                  onClick={() => handleDeleteMember(member.id)}
                  className="p-3 bg-red-500/10 rounded-xl text-red-500 hover:bg-red-500/20 transition-all"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12 bg-white/5 rounded-2xl border border-dashed border-white/10">
            <Users size={48} className="mx-auto text-white/10 mb-4" />
            <p className="text-white/40">Tidak ada member ditemukan.</p>
          </div>
        )}
      </div>

      {/* Add Member Modal */}
      {isAdding && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg bg-[#1A1A1A] border border-white/10 rounded-[2.5rem] p-10 relative"
          >
            <button 
              onClick={() => setIsAdding(false)}
              className="absolute top-8 right-8 text-white/40 hover:text-white transition-colors"
            >
              <Plus size={24} className="rotate-45" />
            </button>

            <h2 className="text-2xl font-bold mb-2">Tambah Member Baru</h2>
            <p className="text-white/40 mb-8">Masukkan detail akun untuk member baru.</p>

            <form onSubmit={handleAddMember} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Nama Lengkap</label>
                <div className="relative">
                  <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                  <input 
                    type="text" 
                    required
                    value={newMember.displayName}
                    onChange={(e) => setNewMember({...newMember, displayName: e.target.value})}
                    placeholder="Contoh: Budi Santoso"
                    className="w-full bg-black/40 border border-white/10 rounded-xl pl-12 pr-4 py-4 focus:outline-none focus:border-[#FFD700] transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                  <input 
                    type="email" 
                    required
                    value={newMember.email}
                    onChange={(e) => setNewMember({...newMember, email: e.target.value})}
                    placeholder="email@member.com"
                    className="w-full bg-black/40 border border-white/10 rounded-xl pl-12 pr-4 py-4 focus:outline-none focus:border-[#FFD700] transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                  <input 
                    type="password" 
                    required
                    value={newMember.password}
                    onChange={(e) => setNewMember({...newMember, password: e.target.value})}
                    placeholder="••••••••"
                    className="w-full bg-black/40 border border-white/10 rounded-xl pl-12 pr-4 py-4 focus:outline-none focus:border-[#FFD700] transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Paket</label>
                  <select 
                    value={newMember.package}
                    onChange={(e) => setNewMember({...newMember, package: e.target.value as any})}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 focus:outline-none focus:border-[#FFD700] transition-colors appearance-none"
                  >
                    <option value="Premium">Premium</option>
                    <option value="Gold">Gold</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Template</label>
                  <select 
                    value={newMember.templateId}
                    onChange={(e) => setNewMember({...newMember, templateId: e.target.value})}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 focus:outline-none focus:border-[#FFD700] transition-colors appearance-none"
                  >
                    {templates.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button 
                type="submit"
                disabled={isLoading}
                className="w-full py-4 bg-[#FFD700] text-[#0A0A0A] font-bold rounded-xl text-lg flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform disabled:opacity-50"
              >
                {isLoading ? (
                  <div className="w-6 h-6 border-2 border-[#0A0A0A]/20 border-t-[#0A0A0A] rounded-full animate-spin" />
                ) : (
                  'Simpan Member'
                )}
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* Edit Member Modal */}
      {editingMember && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg bg-[#1A1A1A] border border-white/10 rounded-[2.5rem] p-10 relative"
          >
            <button 
              onClick={() => setEditingMember(null)}
              className="absolute top-8 right-8 text-white/40 hover:text-white transition-colors"
            >
              <Plus size={24} className="rotate-45" />
            </button>

            <h2 className="text-2xl font-bold mb-2">Edit Data Member</h2>
            <p className="text-white/40 mb-8">Perbarui informasi akun member.</p>

            <form onSubmit={handleUpdateMember} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Nama Lengkap</label>
                <div className="relative">
                  <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                  <input 
                    type="text" 
                    required
                    value={editingMember.displayName}
                    onChange={(e) => setEditingMember({...editingMember, displayName: e.target.value})}
                    placeholder="Contoh: Budi Santoso"
                    className="w-full bg-black/40 border border-white/10 rounded-xl pl-12 pr-4 py-4 focus:outline-none focus:border-[#FFD700] transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                  <input 
                    type="email" 
                    required
                    value={editingMember.email}
                    onChange={(e) => setEditingMember({...editingMember, email: e.target.value})}
                    placeholder="email@member.com"
                    className="w-full bg-black/40 border border-white/10 rounded-xl pl-12 pr-4 py-4 focus:outline-none focus:border-[#FFD700] transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Password (Kosongkan jika tidak ingin diubah)</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                  <input 
                    type="password" 
                    value={editingMember.password || ''}
                    onChange={(e) => setEditingMember({...editingMember, password: e.target.value})}
                    placeholder="••••••••"
                    className="w-full bg-black/40 border border-white/10 rounded-xl pl-12 pr-4 py-4 focus:outline-none focus:border-[#FFD700] transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Paket</label>
                  <select 
                    value={editingMember.package}
                    onChange={(e) => setEditingMember({...editingMember, package: e.target.value as any})}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 focus:outline-none focus:border-[#FFD700] transition-colors appearance-none"
                  >
                    <option value="Premium">Premium</option>
                    <option value="Gold">Gold</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Template</label>
                  <select 
                    value={editingMember.templateId}
                    onChange={(e) => setEditingMember({...editingMember, templateId: e.target.value})}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 focus:outline-none focus:border-[#FFD700] transition-colors appearance-none"
                  >
                    {templates.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button 
                type="submit"
                disabled={isLoading}
                className="w-full py-4 bg-[#FFD700] text-[#0A0A0A] font-bold rounded-xl text-lg flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform disabled:opacity-50"
              >
                {isLoading ? (
                  <div className="w-6 h-6 border-2 border-[#0A0A0A]/20 border-t-[#0A0A0A] rounded-full animate-spin" />
                ) : (
                  'Perbarui Member'
                )}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
