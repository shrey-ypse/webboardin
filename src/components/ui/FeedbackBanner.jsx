import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, ArrowRight, X } from 'lucide-react';
import FeedbackModal from './FeedbackModal';

export default function FeedbackBanner() {
  const [showBanner, setShowBanner] = useState(true);
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <AnimatePresence>
        {showBanner && (
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-6 left-6 right-6 z-[200] md:left-auto md:w-96"
          >
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-magenta-500/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative cyber-card rounded-2xl p-4 flex items-center justify-between bg-[#0A0A0F]/90 backdrop-blur-xl border border-white/10 shadow-2xl">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center">
                    <MessageSquare className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-white italic">Spotted_a_Bug?</h4>
                    <button 
                      onClick={() => setShowModal(true)}
                      className="text-[8px] font-black uppercase tracking-[0.3em] text-cyan-400 flex items-center gap-1 hover:text-white transition-colors"
                    >
                      REPORT_NOW <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <button 
                  onClick={() => setShowBanner(false)}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors"
                >
                  <X className="w-4 h-4 text-white/20" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <FeedbackModal isOpen={showModal} onClose={() => setShowModal(false)} />
    </>
  );
}
