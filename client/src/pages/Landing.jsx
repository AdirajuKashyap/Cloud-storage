import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Cloud, Shield, Zap, Share2, ArrowRight, CheckCircle2, Lock, Globe, Layers, MousePointer2 } from 'lucide-react';

const Landing = () => {
    return (
        <div className="min-h-screen bg-white text-slate-900 overflow-x-hidden font-sans selection:bg-blue-100 selection:text-blue-900">
            <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-50 transition-all duration-300">
                <div className="max-w-7xl mx-auto px-10 h-24 flex items-center justify-between">
                    <div className="flex items-center gap-3 group cursor-pointer">
                        <div className="bg-blue-600 w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:rotate-[360deg] transition-transform duration-700">
                            <Cloud className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <span className="text-xl font-black tracking-tighter text-slate-900 block leading-none">SHNOOR</span>
                            <span className="text-[10px] font-bold text-blue-500 tracking-[0.2em] uppercase">Cloud</span>
                        </div>
                    </div>
                    <div className="hidden lg:flex items-center gap-12 text-[13px] font-bold text-slate-400 uppercase tracking-widest">
                        <a href="#features" className="hover:text-blue-600 transition-colors">Features</a>
                        <a href="#security" className="hover:text-blue-600 transition-colors">Security</a>
                        <a href="#pricing" className="hover:text-blue-600 transition-colors">Pricing</a>
                    </div>

                    <div className="flex items-center gap-8">
                        <Link to="/login" className="text-[13px] font-bold text-slate-500 hover:text-blue-600 transition-colors uppercase tracking-widest">Sign In</Link>
                        <Link
                            to="/login"
                            className="bg-slate-900 hover:bg-blue-600 text-white px-8 py-3.5 rounded-2xl text-[13px] font-bold transition-all hover:scale-105 active:scale-95 shadow-xl shadow-slate-200 uppercase tracking-widest"
                        >
                            Get Started
                        </Link>
                    </div>
                </div>
            </nav>

            <section className="relative pt-64 pb-32 px-10 overflow-hidden">
                <div className="absolute top-0 right-0 -mr-64 -mt-64 w-[800px] h-[800px] bg-blue-50/50 rounded-full blur-[120px] -z-10" />
                <div className="absolute bottom-0 left-0 -ml-64 -mb-64 w-[600px] h-[600px] bg-indigo-50/50 rounded-full blur-[100px] -z-10" />

                <div className="max-w-7xl mx-auto">
                    <div className="max-w-4xl">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                        >
                            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-slate-50 border border-slate-100 text-slate-500 text-[11px] font-bold uppercase tracking-[0.2em] mb-10 shadow-sm">
                                <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                                Simple & Secure Cloud Storage
                            </div>
                            <h1 className="text-6xl md:text-[5.5rem] font-black mb-10 tracking-tighter text-slate-900 leading-[0.95]">
                                Your digital life, <br />
                                <span className="text-blue-600">beautifully organized.</span>
                            </h1>
                            <p className="max-w-2xl text-slate-500 text-xl md:text-2xl mb-14 leading-relaxed font-medium">
                                A premium cloud experience for creators and teams. Minimalist design meets enterprise-grade security.
                            </p>

                            <div className="flex flex-col sm:flex-row items-center gap-6">
                                <Link
                                    to="/login"
                                    className="w-full sm:w-auto bg-blue-600 text-white px-10 py-5 rounded-[2rem] text-lg font-bold hover:bg-blue-700 transition-all shadow-2xl shadow-blue-500/30 active:scale-95 flex items-center justify-center gap-3 group"
                                >
                                    Try it for free <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </Link>
                                <a
                                    href="#features"
                                    className="w-full sm:w-auto bg-white text-slate-900 px-10 py-5 rounded-[2rem] text-lg font-bold border border-slate-100 hover:border-blue-200 hover:bg-blue-50/30 transition-all shadow-sm flex items-center justify-center gap-3"
                                >
                                    Explore Features <MousePointer2 className="w-5 h-5 text-blue-500" />
                                </a>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            <section id="features" className="py-48 px-10 bg-slate-50/50">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row md:items-end justify-between mb-32 gap-10">
                        <div className="max-w-2xl">
                            <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-8 tracking-tighter leading-none">Designed for clarity. Built for speed.</h2>
                            <p className="text-slate-500 text-xl font-medium">We've stripped away the complexity to give you a cloud that just works.</p>
                        </div>
                        <div className="flex gap-4">
                            <div className="w-16 h-[2px] bg-blue-600 rounded-full" />
                        </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-10">
                        {[
                            { icon: <Zap size={24} />, title: "Hyper Sync", desc: "Global edge network ensures your files are synced across continents in milliseconds." },
                            { icon: <Shield size={24} />, title: "Vault Privacy", desc: "Military-grade encryption for every single byte you store. Your data, only yours." },
                            { icon: <Layers size={24} />, title: "Smart Spaces", desc: "Intelligent folder organization that learns how you work and suggests structures." },
                            { icon: <Globe size={24} />, title: "Universal Web", desc: "No app needed. A desktop-class experience right in your favorite browser." },
                            { icon: <Lock size={24} />, title: "Quantum Share", desc: "Password-protected, time-limited, and self-destructing links for total control." },
                            { icon: <CheckCircle2 size={24} />, title: "Full Ledger", desc: "Detailed activity tracking for every file interaction. Audit trails made simple." }
                        ].map((feature, i) => (
                            <motion.div
                                key={i}
                                whileHover={{ y: -10 }}
                                className="bg-white p-12 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-blue-500/5 transition-all group"
                            >
                                <div className="w-16 h-16 rounded-2xl bg-slate-50 text-blue-600 flex items-center justify-center mb-10 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
                                    {feature.icon}
                                </div>
                                <h3 className="text-2xl font-bold text-slate-900 mb-5 tracking-tight">{feature.title}</h3>
                                <p className="text-slate-500 text-base leading-relaxed font-medium">{feature.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="py-48 px-10">
                <div className="max-w-7xl mx-auto">
                    <div className="bg-slate-900 rounded-[4rem] p-20 md:p-32 relative overflow-hidden text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-16 shadow-[0_40px_100px_-15px_rgba(0,0,0,0.3)]">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px]" />
                        <div className="max-w-2xl relative z-10">
                            <h2 className="text-4xl md:text-6xl font-black text-white mb-10 tracking-tighter leading-none">Ready to upgrade your storage experience?</h2>
                            <p className="text-slate-400 text-xl font-medium mb-0">Join 50,000+ professionals who trust Shnoor Cloud every day.</p>
                        </div>
                        <div className="relative z-10 shrink-0">
                            <Link
                                to="/login"
                                className="bg-white text-slate-900 px-12 py-6 rounded-[2.5rem] text-xl font-black hover:bg-blue-50 transition-all inline-block active:scale-95 shadow-2xl"
                            >
                                Start Free Trial
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            <footer className="py-24 px-10 bg-white border-t border-slate-50">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-12 mb-20">
                        <div className="flex items-center gap-3 group cursor-pointer">
                            <div className="bg-blue-600 w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                                <Cloud className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <span className="text-xl font-black tracking-tighter text-slate-900 block leading-none">SHNOOR</span>
                                <span className="text-[10px] font-bold text-blue-500 tracking-[0.2em] uppercase">Cloud</span>
                            </div>
                        </div>
                        <div className="flex gap-12 text-[13px] font-bold text-slate-400 uppercase tracking-widest">
                            <a href="#" className="hover:text-blue-600 transition-colors">Privacy Policy</a>
                            <a href="#" className="hover:text-blue-600 transition-colors">Terms of Service</a>
                            <a href="#" className="hover:text-blue-600 transition-colors">Support Center</a>
                        </div>
                    </div>
                    <div className="flex flex-col md:flex-row items-center justify-between gap-8 pt-12 border-t border-slate-50">
                        <div className="text-slate-400 text-[13px] font-bold uppercase tracking-widest">
                            &copy; 2026 Shnoor Cloud. Crafted with precision.
                        </div>
                        <div className="flex gap-4">
                            <div className="w-8 h-8 rounded-full bg-slate-50 border border-slate-100" />
                            <div className="w-8 h-8 rounded-full bg-slate-50 border border-slate-100" />
                            <div className="w-8 h-8 rounded-full bg-slate-50 border border-slate-100" />
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Landing;