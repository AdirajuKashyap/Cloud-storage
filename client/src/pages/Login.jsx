import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Cloud, ShieldCheck, Lock, ArrowLeft, Mail, Key, LayoutGrid } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import TermsModal from '../components/modals/TermsModal';

const Login = () => {
    const { user, loading, login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [agreed, setAgreed] = useState(false);
    const [isTermsOpen, setIsTermsOpen] = useState(false);
    const [error, setError] = useState('');
    const [loginLoading, setLoginLoading] = useState(false);

    useEffect(() => {
        if (!loading && user) {
            navigate('/dashboard');
        }
    }, [user, loading, navigate]);

    const handleGoogleLogin = () => {
        window.location.href = window.location.origin.replace('3000', '5000') + '/api/auth/google';
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!agreed) {
            setError('Please agree to the Terms of Service');
            return;
        }
        setError('');
        setLoginLoading(true);
        try {
            await login(email, password);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid credentials');
        } finally {
            setLoginLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 font-sans transition-all selection:bg-blue-100 selection:text-blue-900">
            <div className="fixed top-0 right-0 -mr-32 -mt-32 w-96 h-96 bg-blue-100/40 rounded-full blur-[100px] -z-10" />
            <div className="fixed bottom-0 left-0 -ml-32 -mb-32 w-80 h-80 bg-indigo-100/40 rounded-full blur-[100px] -z-10" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="w-full max-w-[460px]"
            >
                <div className="flex items-center justify-between mb-10">
                    <Link to="/" className="inline-flex items-center gap-2.5 text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 text-[13px] font-bold uppercase tracking-widest transition-all group">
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
                        <h1 className="text-4xl font-black text-slate-900 dark:text-slate-100 mb-3 tracking-tighter">Sign In</h1>
                        <p className="text-slate-400 dark:text-slate-500 text-[15px] font-medium leading-relaxed">Access your secure cloud workspace.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">Email Address</label>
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
                            <div className="flex justify-between items-end ml-1">
                                <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Password</label>
                                <a href="#" className="text-[11px] font-bold text-blue-500 hover:text-blue-600 uppercase tracking-widest transition-colors">Forgot?</a>
                            </div>
                            <div className="relative">
                                <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                                <input
                                    type="password"
                                    required
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-slate-50 dark:bg-slate-950/50 border border-transparent focus:border-blue-500/20 focus:bg-white dark:focus:bg-slate-900 rounded-2xl py-4 pl-12 pr-4 text-[14px] text-slate-900 dark:text-slate-100 placeholder:text-slate-300 transition-all outline-none"
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-3 px-1 py-1">
                            <div className="relative flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    id="terms-login"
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
                            <label htmlFor="terms-login" className="text-[12px] font-medium text-slate-500 dark:text-slate-400 cursor-pointer select-none">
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
                            disabled={loginLoading}
                            className={`w-full font-black py-5 rounded-2xl shadow-xl transition-all active:scale-[0.98] uppercase tracking-[0.2em] text-[11px] mt-2 ${agreed ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed shadow-none'}`}
                        >
                            {loginLoading ? (
                                <div className="flex items-center justify-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    <span>Authorizing...</span>
                                </div>
                            ) : 'Sign In To Account'}
                        </button>

                        <div className="relative py-4">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-slate-50 dark:border-slate-800"></div>
                            </div>
                            <div className="relative flex justify-center text-[10px] uppercase tracking-[0.3em] font-bold">
                                <span className="bg-white dark:bg-slate-900 px-6 text-slate-400">Social Connect</span>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleGoogleLogin}
                            className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800 hover:border-blue-500/10 hover:bg-white dark:hover:bg-slate-900 text-slate-600 dark:text-slate-300 font-bold py-4 rounded-2xl flex items-center justify-center gap-4 transition-all active:scale-[0.98] text-[12px] uppercase tracking-widest"
                        >
                            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-4 h-4 grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 transition-all" />
                            Google Account
                        </button>
                    </form>

                    <p className="mt-10 text-center text-slate-400 dark:text-slate-500 text-[13px] font-medium leading-relaxed">
                        New to Shnoor Cloud? <br />
                        <Link to="/register" className="text-blue-600 font-bold hover:text-blue-700 transition-colors">Create a account</Link>
                    </p>
                </div>

                <div className="mt-12 text-center text-slate-400 text-[10px] font-bold uppercase tracking-[0.4em] opacity-40">
                    Secure Ledger Authentication &bull; v2.4
                </div>
            </motion.div>

            <TermsModal isOpen={isTermsOpen} onClose={() => setIsTermsOpen(false)} />
        </div>
    );
};

export default Login;