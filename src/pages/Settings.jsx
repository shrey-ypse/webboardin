import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSession } from '../context/SessionContext';
import { 
  ChevronLeft, 
  User, 
  Volume2, 
  Vibrate, 
  LogOut, 
  Save, 
  Globe, 
  Zap, 
  Sparkles, 
  Shield, 
  Power,
  Cpu,
  Fingerprint,
  Radio,
  Activity
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { cn } from '../lib/helpers';
import { sounds } from '../lib/audio';

export default function Settings() {
  const navigate = useNavigate();
  const { currentUser, setCurrentUser, settings, setSettings, terminateSession, logout } = useSession();

  const [name, setName] = useState(currentUser?.name || '');
  const [avatar, setAvatar] = useState(currentUser?.avatar_emoji || '😎');
  const [localSettings, setLocalSettings] = useState(settings || { sfx: true, haptics: true });

  const emojis = ['😎', '🔥', '💀', '👻', '🎮', '🎲', '🎯', '🌙', '⚡', '🦊', '🐺', '🦁'];

  const handleSaveProfile = () => {
    if (!name.trim()) {
      toast.error("IDENT_TAG_REQUIRED");
      return;
    }
    sounds.success();
    setCurrentUser(prev => ({ ...prev, name: name.trim(), avatar_emoji: avatar }));
    toast.success("IDENTITY_STABILIZED");
  };

  const handleToggle = (key) => {
    const newVal = !localSettings[key];
    const newSettings = { ...localSettings, [key]: newVal };
    setLocalSettings(newSettings);
    setSettings(newSettings);
    if (newVal) sounds.tap();
  };

  const handleTerminate = () => {
    // Immediate termination for high-stakes feel
    terminateSession();
    navigate('/');
    toast.error("PROTOCOL_TERMINATED");
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white selection:bg-cyan-500/30 overflow-x-hidden">
      <div className="noise-overlay" />
      <div className="fixed inset-0 mesh-gradient opacity-60 pointer-events-none" />

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 px-8 py-10 flex items-center justify-between backdrop-blur-2xl border-b border-white/[0.05]">
        <button 
          onClick={() => { sounds.tap(); navigate(-1); }}
          className="group w-14 h-14 cyber-card rounded-2xl flex items-center justify-center transition-all hover:scale-110 active:scale-95"
        >
          <ChevronLeft className="w-6 h-6 text-white/30 group-hover:text-cyan-400 transition-colors" />
        </button>
        <div className="text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.5em] text-cyan-500 mb-1">System_Config</p>
          <h1 className="text-sm font-black uppercase tracking-[0.2em] text-white/60">Vault_Override_01</h1>
        </div>
        <div className="w-14" />
      </header>

      <main className="max-w-4xl mx-auto px-8 pt-40 pb-48 space-y-12 relative z-10">
        
        {/* Identity Bento */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-12 gap-6"
        >
          <div className="md:col-span-8 cyber-card rounded-[48px] p-10 space-y-10 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
              <Fingerprint className="w-32 h-32 text-cyan-400" />
            </div>
            
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20 shadow-[0_0_20px_rgba(0,242,255,0.1)]">
                <Cpu className="w-8 h-8 text-cyan-400" />
              </div>
              <div>
                <h2 className="text-3xl font-black tracking-tighter uppercase">Entity_Kernel</h2>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20">Core Identity Synchronization</p>
              </div>
            </div>

            <div className="space-y-10">
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20 ml-1">Symbol_Matrix</label>
                <div className="flex gap-4 overflow-x-auto no-scrollbar py-2 -mx-2 px-2">
                  {emojis.map(e => (
                    <button
                      key={e}
                      onClick={() => { setAvatar(e); sounds.tap(); }}
                      className={cn(
                        "w-20 h-20 shrink-0 rounded-[24px] flex items-center justify-center text-4xl transition-all duration-500 relative group",
                        avatar === e 
                          ? "bg-cyan-500 scale-110 shadow-[0_0_40px_rgba(0,242,255,0.3)] border-cyan-400" 
                          : "bg-white/[0.03] border border-white/5 hover:bg-white/10"
                      )}
                    >
                      {e}
                      {avatar === e && (
                        <motion.div layoutId="activeEmoji" className="absolute -inset-1 border-2 border-cyan-400 rounded-[24px]" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20 ml-1">Identity_Tag</label>
                <div className="relative">
                  <input 
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full h-20 bg-white/[0.02] border border-white/[0.08] rounded-[28px] px-8 text-2xl font-black focus:outline-none focus:border-cyan-500/50 transition-all placeholder:text-white/5 uppercase tracking-widest"
                    placeholder="PROTOCOL_NAME"
                  />
                  <div className="absolute right-6 top-1/2 -translate-y-1/2 opacity-20">
                    <Radio className="w-6 h-6" />
                  </div>
                </div>
              </div>

              <button
                onClick={handleSaveProfile}
                className="w-full h-20 bg-white text-black rounded-[28px] font-black text-xs uppercase tracking-[0.4em] transition-all flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-95 shadow-[0_20px_40px_rgba(255,255,255,0.1)]"
              >
                <Save className="w-5 h-5" /> Commit_Identity_Sync
              </button>
            </div>
          </div>

          <div className="md:col-span-4 flex flex-col gap-6">
            {/* Feedback Loops */}
            <div className="flex-1 cyber-card rounded-[48px] p-8 space-y-8">
              <div className="flex items-center justify-between">
                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-white/30">Feedback_Loops</h3>
                <Activity className="w-4 h-4 text-magenta-500" />
              </div>
              <div className="space-y-4">
                <PreferenceToggle 
                  icon={<Volume2 className="w-5 h-5 text-cyan-400" />} 
                  title="SFX_OVERRIDE" 
                  active={localSettings.sfx} 
                  onChange={() => handleToggle('sfx')} 
                />
                <PreferenceToggle 
                  icon={<Vibrate className="w-5 h-5 text-magenta-400" />} 
                  title="HAPTIC_LINK" 
                  active={localSettings.haptics} 
                  onChange={() => handleToggle('haptics')} 
                />
              </div>
            </div>

            {/* System Status */}
            <div className="flex-1 cyber-card rounded-[48px] p-8 space-y-6">
              <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-white/30">Vault_Status</h3>
              <div className="space-y-3">
                 <div className="flex items-center justify-between p-5 bg-white/[0.02] rounded-3xl border border-white/5">
                   <span className="text-[9px] font-black uppercase text-white/20 tracking-widest">Build</span>
                   <span className="text-[9px] font-black text-cyan-400 uppercase tracking-widest">v1.0.4_LUXE</span>
                 </div>
                 <div className="flex items-center justify-between p-5 bg-white/[0.02] rounded-3xl border border-white/5">
                   <span className="text-[9px] font-black uppercase text-white/20 tracking-widest">Network</span>
                   <div className="flex items-center gap-2">
                     <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
                     <span className="text-[9px] font-black text-green-500 uppercase tracking-widest">Optimal</span>
                   </div>
                 </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Global Destruction */}
        <div className="pt-12">
          <motion.button 
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleTerminate}
            className="w-full h-24 bg-white/5 border border-white/10 text-white/60 rounded-[40px] font-black text-xl flex items-center justify-center gap-4 transition-all hover:bg-white hover:text-black group relative overflow-hidden mb-6"
          >
            <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-10 transition-opacity" />
            <Power className="w-8 h-8 group-hover:rotate-90 transition-transform duration-500" /> 
            <span className="tracking-[0.2em]">TERMINATE_SESSION</span>
          </motion.button>

          <motion.button 
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              if (window.confirm("PURGE_IDENTITY_DATA_AND_LOGOUT?")) {
                logout();
                navigate('/');
              }
            }}
            className="w-full h-20 bg-red-500/10 border border-red-500/20 text-red-500 rounded-[40px] font-black text-sm flex items-center justify-center gap-4 transition-all hover:bg-red-500 hover:text-white group relative overflow-hidden"
          >
            <LogOut className="w-5 h-5" /> 
            <span className="tracking-[0.2em]">LOGOUT_PROFILE</span>
          </motion.button>
          <p className="text-center mt-6 text-[8px] font-black uppercase tracking-[0.5em] text-white/10">WARNING: Terminating session keeps your profile. Logging out purges EVERYTHING.</p>
        </div>

      </main>
    </div>
  );
}

function PreferenceToggle({ icon, title, active, onChange }) {
  return (
    <div className="flex items-center justify-between p-5 bg-white/[0.02] rounded-3xl border border-white/5 group hover:border-white/20 hover:bg-white/[0.04] hover:shadow-[0_0_30px_rgba(255,255,255,0.02)] transition-all duration-300">
      <div className="flex items-center gap-4">
        <div className={cn(
          "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500",
          active ? "bg-white/10 shadow-[0_0_20px_rgba(0,242,255,0.1)]" : "bg-white/5"
        )}>
          {icon}
        </div>
        <span className={cn(
          "font-black text-[9px] tracking-[0.2em] uppercase transition-colors",
          active ? "text-cyan-400" : "text-white/20 group-hover:text-white/40"
        )}>{title}</span>
      </div>
      <button 
        onClick={onChange}
        className={cn(
          "w-14 h-8 rounded-full p-1.5 transition-all duration-700 relative group/toggle",
          active ? "bg-cyan-500/40 border border-cyan-500/50 shadow-[0_0_20px_rgba(0,242,255,0.2)]" : "bg-white/5 border border-white/10"
        )}
      >
        <motion.div 
          className={cn(
            "w-5 h-5 rounded-full shadow-lg transition-all", 
            active ? "bg-white" : "bg-white/20 group-hover/toggle:bg-white/40"
          )}
          animate={{ x: active ? 22 : 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
        />
      </button>
    </div>
  );
}
