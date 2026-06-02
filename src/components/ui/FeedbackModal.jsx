import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Zap, Bug, Sparkles, Star } from 'lucide-react';
import { useSession } from '../../context/SessionContext';
import { supabase } from '../../lib/supabase';
import { toast } from 'react-hot-toast';
import { cn } from '../../lib/helpers';

export default function FeedbackModal({ isOpen, onClose }) {
  const { session, currentUser } = useSession();
  const [category, setCategory] = useState('bug');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('feedback').insert({
        session_id: session?.id,
        rating: rating,
        tags: [category],
        comment: comment
      });

      if (error) throw error;

      toast.success("FEEDBACK_TRANSMITTED_SUCCESSFULLY");
      setComment('');
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("TRANSMISSION_FAILURE");
    } finally {
      setIsSubmitting(false);
    }
  };

  const categories = [
    { id: 'bug', label: 'BUG_REPORT', icon: Bug, color: 'text-red-400' },
    { id: 'suggestion', label: 'SUGGESTION', icon: Zap, color: 'text-cyan-400' },
    { id: 'vibe', label: 'VIBE_CHECK', icon: Sparkles, color: 'text-magenta-400' }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[300] bg-black/80 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-0 m-auto z-[301] w-full max-w-md h-fit p-6 cyber-card rounded-[32px] bg-[#0A0A0F] border border-white/10 shadow-[0_0_100px_rgba(0,242,255,0.1)]"
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <h2 className="text-lg font-black tracking-tighter uppercase italic">System_Feedback</h2>
                  <p className="text-[8px] font-black uppercase tracking-[0.4em] text-white/20">Transmission_Protocol_v4</p>
                </div>
              </div>
              <button onClick={onClose} className="w-10 h-10 rounded-full hover:bg-white/5 flex items-center justify-center transition-colors">
                <X className="w-5 h-5 text-white/40" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Category Selector */}
              <div className="grid grid-cols-3 gap-3">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={cn(
                      "flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all duration-300",
                      category === cat.id 
                        ? "bg-white/10 border-white/20 shadow-[0_0_20px_rgba(255,255,255,0.05)]" 
                        : "bg-white/[0.02] border-white/5 opacity-40 hover:opacity-100"
                    )}
                  >
                    <cat.icon className={cn("w-5 h-5", cat.color)} />
                    <span className="text-[7px] font-black uppercase tracking-widest">{cat.label}</span>
                  </button>
                ))}
              </div>

              {/* Rating */}
              <div className="space-y-3">
                <p className="text-[8px] font-black uppercase tracking-[0.4em] text-white/20 text-center">Satisfaction_Level</p>
                <div className="flex justify-center gap-3">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="transition-transform active:scale-90"
                    >
                      <Star 
                        className={cn(
                          "w-6 h-6 transition-colors",
                          star <= rating ? "text-yellow-400 fill-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.3)]" : "text-white/10"
                        )} 
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Message */}
              <div className="relative">
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="SPOTTED_A_GLITCH?_OR_GOT_A_DOPE_IDEA?"
                  className="w-full h-32 bg-white/[0.03] border border-white/10 rounded-2xl p-4 text-sm font-medium placeholder:text-white/10 focus:outline-none focus:border-cyan-500/50 transition-colors resize-none"
                  required
                />
                <div className="absolute bottom-3 right-3 text-[7px] font-black text-white/10 uppercase tracking-widest">
                  {comment.length}/500
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !comment.trim()}
                className="w-full h-16 bg-white text-black rounded-2xl font-black text-sm uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-cyan-400 transition-all active:scale-95 disabled:opacity-30 disabled:grayscale"
              >
                {isSubmitting ? "TRANSMITTING..." : (
                  <>
                    SEND_FEEDBACK <Send className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
