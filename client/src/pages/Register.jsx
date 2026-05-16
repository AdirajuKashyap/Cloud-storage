import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Cloud, User, Mail, Key, ArrowLeft, ArrowRight, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import TermsModal from '../components/modals/TermsModal';

const Register = () => {
    const { user, loading, register } = useAuth();
    const navigate = useNavigate();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [agreed, setAgreed] = useState(false);
    const [isTermsOpen, setIsTermsOpen] = useState(false);
    const [error, setError] = useState('');
    const [regLoading, setRegLoading] = useState(false);

    useEffect(() => {
        if (!loading && user) {
            navigate('/dashboard');
        }
    }, [user, loading, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!agreed) {
            setError('Please agree to the Terms of Service');
            return;
        }
        setError('');
        setRegLoading(true);
        try {
            await register(name, email, password);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        } finally {
            setRegLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 font-sans transition-all selection:bg-blue-100 selection:text-blue-900">
            <div className="fixed top-0 left-0 -ml-32 -mt-32 w-96 h-96 bg-indigo-100/40 rounded-full blur-[100px] -z-10" />
            <div className="fixed bottom-0 right-0 -mr-32 -mb-32 w-80 h-80 bg-blue-100/40 rounded-full blur-[100px] -z-10" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="w-full max-w-[460px]"
            >
                <div className="flex items-center justify-between mb-10">
                    <Link to="/login" className="inline-flex items-center gap-2.5 text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 text-[13px] font-bold uppercase tracking-widest transition-all group">
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back
                    </Link>
                    <div className="flex items-center gap-2">
                        <div className="bg-blue-600 w-8 h-8 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                            <Cloud className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-[13px] font-black tracking-tight text-slate-900 dark:text-slate-100 uppercase">Shnoor</span>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 md:p-12 border border-slate-100 dark:border-slate-800 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)]">
                    <div className="mb-10 text-center">
                        <h1 className="text-4xl font-black text-slate-900 dark:text-slate-100 mb-3 tracking-tighter">Join Space</h1>
                        <p className="text-slate-400 dark:text-slate-500 text-[15px] font-medium leading-relaxed">Create your free-forever account.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">Full Identity</label>
                            <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                                <input
                                    type="text"
                                    required
                                    placeholder="John Doe"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full bg-slate-50 dark:bg-slate-950/50 border border-transparent focus:border-blue-500/20 focus:bg-white dark:focus:bg-slate-900 rounded-2xl py-4 pl-12 pr-4 text-[14px] text-slate-900 dark:text-slate-100 placeholder:text-slate-300 transition-all outline-none"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">Email Connection</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                                <input
                                    type="email"
                                    required
                                    placeholder="your@email.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-slate-50 dark:bg-slate-950/50 border border-transparent focus:border-blue-500/20 focus:bg-white dark:focus:bg-slate-900 rounded-2xl py-4 pl-12 pr-4 text-[14px] text-slate-900 dark:text-slate-100 placeholder:text-slate-300 transition-all outline-none"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">Secure Key</label>
                            <div className="relative">
                                <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                                <input
                                    type="password"
                                    required
                                    placeholder="Minimum 8 characters"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-slate-50 dark:bg-slate-950/50 border border-transparent focus:border-blue-500/20 focus:bg-white dark:focus:bg-slate-900 rounded-2xl py-4 pl-12 pr-4 text-[14px] text-slate-900 dark:text-slate-100 placeholder:text-slate-300 transition-all outline-none"
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-3 px-1 py-2">
                            <div className="relative flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    id="terms"
                                    checked={agreed}
                                    onChange={(e) => setAgreed(e.target.checked)}
                                    className="peer h-5 w-5 cursor-pointer appearance-none rounded-lg border-2 border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 transition-all checked:bg-blue-600 checked:border-blue-600"
                                />
                                <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white opacity-0 transition-opacity peer-checked:opacity-100">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" stroke="currentColor" strokeWidth="1">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path>
                                    </svg>
                                </div>
                            </div>
                            <label htmlFor="terms" className="text-[12px] font-medium text-slate-500 dark:text-slate-400 cursor-pointer select-none">
                                I agree to the <button type="button" onClick={() => setIsTermsOpen(true)} className="text-blue-500 font-bold hover:underline">Terms of Service</button>
                            </label>
                        </div>

                        {error && (
                            <motion.p
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="text-red-500 text-[11px] font-bold uppercase tracking-widest px-1 text-center"
                            >
                                {error}
                            </motion.p>
                        )}

                        <button
                            type="submit"
                            disabled={regLoading}
                            className={`w-full font-black py-5 rounded-2xl shadow-xl transition-all active:scale-[0.98] uppercase tracking-[0.2em] text-[11px] mt-2 flex items-center justify-center gap-3 group ${agreed ? 'bg-slate-900 dark:bg-blue-600 text-white shadow-slate-900/10' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed shadow-none'}`}
                        >
                            {regLoading ? (
                                <div className="flex items-center justify-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    <span>Provisioning...</span>
                                </div>
                            ) : (
                                <>
                                    Complete Setup
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <p className="mt-10 text-center text-slate-400 dark:text-slate-500 text-[13px] font-medium leading-relaxed">
                        Already have an account? <br />
                        <Link to="/login" className="text-blue-600 font-bold hover:text-blue-700 transition-colors">Sign in to your dashboard</Link>
                    </p>
                </div>

                <div className="mt-12 flex items-center justify-center gap-3 opacity-30 grayscale">
                    <Shield size={14} className="text-slate-400" />
                    <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400">End-to-End Encryption Enabled</span>
                </div>
            </motion.div>

            <TermsModal isOpen={isTermsOpen} onClose={() => setIsTermsOpen(false)} />
        </div>
    );
};

export default Register;