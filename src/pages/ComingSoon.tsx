import React from 'react';
import { motion } from 'motion/react';
import { Construction, Sparkles } from 'lucide-react';

export function ComingSoon({ title, t }: { title: string; t: any }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 bg-slate-50 dark:bg-slate-900 transition-colors duration-300 min-h-[60vh]">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center max-w-md"
      >
        <div className="w-24 h-24 bg-medical-light/20 text-medical-primary rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-inner ring-1 ring-medical-light">
          <Construction size={48} />
        </div>
        <div className="flex items-center justify-center gap-2 mb-4">
          <Sparkles size={20} className="text-amber-500" />
          <h2 className="text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight">{t.underDev}</h2>
        </div>
        <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
           The <span className="text-medical-primary font-bold">"{title}"</span> {t.moduleFinalized}
        </p>
        <div className="mt-12 flex justify-center gap-4">
          <div className="w-3 h-3 rounded-full bg-medical-primary animate-bounce" style={{ animationDelay: '0ms' }} />
          <div className="w-3 h-3 rounded-full bg-medical-primary animate-bounce" style={{ animationDelay: '150ms' }} />
          <div className="w-3 h-3 rounded-full bg-medical-primary animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </motion.div>
    </div>
  );
}
