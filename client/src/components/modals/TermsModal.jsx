import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldCheck, ScrollText, CheckCircle2 } from 'lucide-react';

const TermsModal = ({ isOpen, onClose }) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-[0_30px_100px_rgba(0,0,0,0.2)] overflow-hidden flex flex-col max-h-[80vh]"
                    >
                        <div className="p-8 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600">
                                    <ScrollText size={24} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">Terms of Service</h2>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Last Updated: May 2026</p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-2xl text-slate-400 hover:text-slate-900 transition-all"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-8 overflow-y-auto no-scrollbar space-y-8">
                            <section>
                                <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
                                    <CheckCircle2 size={18} className="text-blue-500" />
                                    1. Acceptance of Terms
                                </h3>
                                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed font-medium">
                                    By accessing and using Shnoor Cloud, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services. We reserve the right to modify these terms at any time.
                                </p>
                            </section>

                            <section>
                                <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
                                    <ShieldCheck size={18} className="text-blue-500" />
                                    2. User Responsibilities
                                </h3>
                                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed font-medium">
                                    You are responsible for maintaining the confidentiality of your account credentials. Any activity occurring under your account is your sole responsibility. You agree not to use Shnoor Cloud for any illegal or unauthorized purposes.
                                </p>
                            </section>

                            <section>
                                <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
                                    <ShieldCheck size={18} className="text-blue-500" />
                                    3. Data Privacy & Storage
                                    </h3>
                                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed font-medium">
                                    Your data is encrypted and stored securely. Shnoor Cloud does not claim ownership of the content you upload. You retain all rights to your data. We do not share your private files with third parties without your explicit consent.
                                </p>
                            </section>

                            <section>
                                <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
                                    <CheckCircle2 size={18} className="text-blue-500" />
                                    4. Termination
                                </h3>
                                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed font-medium">
                                    We reserve the right to suspend or terminate your account if you violate these terms or engage in any behavior that threatens the security or integrity of our platform.
                                </p>
                            </section>
                        </div>

                        <div className="p-8 border-t border-slate-50 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                            <button
                                onClick={onClose}
                                className="w-full bg-slate-900 dark:bg-blue-600 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-slate-900/10 hover:scale-[0.98] transition-all"
                            >
                                I Understand & Agree
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default TermsModal;