import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const Settings = () => {
    const { user } = useAuth();
    const [name, setName] = useState(user?.name || '');
    const [loading, setLoading] = useState(false);
    const [saved, setSaved] = useState(false);

    const handleUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.patch('/auth/update-profile', { name });
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
            window.location.reload();
        } catch (error) {
            alert('Error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-xl">
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-10 pb-4 border-b border-slate-50">Identity</h2>
            <form onSubmit={handleUpdate} className="space-y-10">
                <div className="space-y-6">
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Display Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-transparent border-b border-slate-200 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:border-slate-900 transition-all"
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Login Email</label>
                        <input
                            type="email"
                            value={user?.email}
                            disabled
                            className="w-full bg-transparent border-b border-slate-100 py-2 text-sm font-bold text-slate-300 cursor-not-allowed"
                        />
                    </div>
                </div>

                <div className="pt-6">
                    <button
                        type="submit"
                        disabled={loading || name === user?.name}
                        className={`text-[10px] font-black uppercase tracking-[0.2em] transition-all ${saved ? 'text-green-600' : 'text-slate-900 hover:text-blue-600 disabled:text-slate-300'}`}
                    >
                        {saved ? "Profile Updated" : loading ? "Updating..." : "Save Identity"}
                    </button>
                </div>
            </form>

            <div className="mt-20 pt-10 border-t border-slate-50">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Security</h3>
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-600">2-Factor Auth</span>
                        <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Disabled</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-600">Session Status</span>
                        <span className="text-[10px] font-black text-green-600 uppercase tracking-widest">Active</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;