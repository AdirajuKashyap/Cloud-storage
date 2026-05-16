import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Cloud, Download, FileText, Lock, Edit2, Check, X } from 'lucide-react';
import api from '../api/axios';

const SharePage = () => {
    const { token } = useParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [newName, setNewName] = useState('');

    useEffect(() => {
        fetchSharedFile();
    }, [token]);

    const fetchSharedFile = async () => {
        try {
            const res = await api.get(`/shares/${token}`);
            setData(res.data.data);
            setNewName(res.data.data.file.fileName);
        } catch (err) {
            setError(err.response?.data?.message || 'Link invalid or expired');
        } finally {
            setLoading(false);
        }
    };

    const handleRename = async () => {
        try {
            await api.patch(`/shares/${token}/rename`, { fileName: newName });
            setIsEditing(false);
            fetchSharedFile();
        } catch (err) {
            alert('Failed to rename file');
        }
    };

    if (loading) return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    if (error) return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
            <div className="glass p-10 rounded-3xl text-center max-w-md">
                <Lock className="w-16 h-16 text-red-400 mx-auto mb-4" />
                <h1 className="text-2xl font-bold text-white mb-2">Access Denied</h1>
                <p className="text-slate-400 mb-8">{error}</p>
                <a href="/login" className="text-blue-400 hover:underline">Go to Login</a>
            </div>
        </div>
    );

    const { file, permission } = data;

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4 font-sans selection:bg-blue-100 selection:text-blue-900 transition-all">
            <div className="fixed top-0 right-0 -mr-32 -mt-32 w-96 h-96 bg-blue-100/40 rounded-full blur-[100px] -z-10" />
            <div className="fixed bottom-0 left-0 -ml-32 -mb-32 w-80 h-80 bg-indigo-100/40 rounded-full blur-[100px] -z-10" />

            <div className="bg-white dark:bg-slate-900 p-10 rounded-[3rem] w-full max-w-xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-slate-100 dark:border-slate-800 relative z-10">
                <div className="flex items-center gap-3 mb-10 pb-6 border-b border-slate-50 dark:border-slate-800">
                    <div className="bg-blue-600 w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                        <Cloud className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xl font-black text-slate-900 dark:text-slate-100 tracking-tighter">SHNOOR CLOUD</span>
                </div>

                <div className="flex flex-col items-center text-center mb-10">
                    <div className="bg-slate-50 dark:bg-slate-800 p-8 rounded-[2rem] mb-6 border border-slate-100 dark:border-slate-800 shadow-inner group transition-all text-blue-500">
                        <FileText className="w-24 h-24 group-hover:scale-110 transition-transform duration-500" />
                    </div>
                    {isEditing ? (
                        <div className="flex items-center gap-2 mb-2 w-full px-10">
                            <input
                                type="text"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                className="flex-1 bg-slate-50 dark:bg-slate-800 border-2 border-blue-500/30 rounded-xl py-3 px-4 text-center font-bold text-slate-900 dark:text-slate-100 focus:outline-none"
                            />
                            <button onClick={handleRename} className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all"><Check size={18} /></button>
                            <button onClick={() => setIsEditing(false)} className="p-3 bg-slate-100 dark:bg-slate-800 text-slate-400 rounded-xl hover:text-red-500 transition-all"><X size={18} /></button>
                        </div>
                    ) : (
                        <div className="group flex items-center gap-3 mb-2">
                            <h2 className="text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tight">{file.fileName}</h2>
                            {permission === 'edit' && (
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="p-2 text-slate-300 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                >
                                    <Edit2 size={16} />
                                </button>
                            )}
                        </div>
                    )}
                    <p className="text-slate-400 dark:text-slate-500 text-[13px] font-bold uppercase tracking-widest leading-relaxed">
                        Shared with you as <span className="text-blue-500 font-black">{permission === 'view' ? 'View only' : 'Edit access'}</span>
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <button
                        onClick={() => window.open(`${window.location.origin.replace('3000', '5000')}/api/shares/${token}/download`, '_blank')}
                        className="flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-black py-5 px-6 rounded-2xl transition-all shadow-xl shadow-blue-500/20 active:scale-[0.98] uppercase tracking-widest text-[11px]"
                    >
                        <Download className="w-5 h-5" /> Download
                    </button>
                    <button
                        onClick={() => window.open(`${window.location.origin.replace('3000', '5000')}/api/shares/${token}/view`, '_blank')}
                        className="flex items-center justify-center gap-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-black py-5 px-6 rounded-2xl border border-slate-100 dark:border-slate-800 transition-all active:scale-[0.98] uppercase tracking-widest text-[11px]"
                    >
                        Preview File
                    </button>
                </div>

                <div className="mt-12 text-center text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] opacity-40">
                    Secure Ledger Link Protocol &bull; v2.1
                </div>
            </div>
        </div>
    );
};

export default SharePage;