import React, { useState, useCallback } from 'react';
import { X, Upload as UploadIcon, File, CheckCircle, AlertCircle } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import api from '../../api/axios';
import { motion, AnimatePresence } from 'framer-motion';

const UploadModal = ({ isOpen, onClose, folderId }) => {
    const [files, setFiles] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [status, setStatus] = useState('idle');

    const onDrop = useCallback(acceptedFiles => {
        setFiles(acceptedFiles.map(file => Object.assign(file, {
            preview: URL.createObjectURL(file)
        })));
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

    const handleUpload = async () => {
        if (files.length === 0) return;
        setUploading(true);
        setStatus('uploading');
        try {
            const formData = new FormData();
            formData.append('file', files[0]);
            if (folderId) formData.append('folderId', folderId);

            await api.post('/files/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setStatus('success');
            setTimeout(() => {
                onClose();
                window.location.reload();
            }, 1500);
        } catch (error) {
            setStatus('error');
            setUploading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[2rem] overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800"
                    >
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 tracking-tight">Upload Center</h2>
                            <button onClick={onClose} className="text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="p-8">
                            {status === 'success' ? (
                                <div className="flex flex-col items-center justify-center py-10 text-center">
                                    <CheckCircle className="w-16 h-16 text-emerald-500 mb-6" />
                                    <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 mb-2">Upload Complete!</h3>
                                    <p className="text-slate-500 dark:text-slate-400 font-medium">Your file is now securely stored.</p>
                                </div>
                            ) : (
                                <>
                                    <div
                                        {...getRootProps()}
                                        className={`border-2 border-dashed rounded-3xl p-14 text-center transition-all cursor-pointer
                                            ${isDragActive ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/10' : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 bg-slate-50 dark:bg-slate-950'}
                                        `}
                                    >
                                        <input {...getInputProps()} />
                                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 ${isDragActive ? 'bg-blue-600 text-white shadow-lg' : 'bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-slate-400 shadow-sm'}`}>
                                            <UploadIcon className="w-8 h-8" />
                                        </div>
                                        <p className="text-slate-900 dark:text-slate-100 font-bold text-lg mb-2">
                                            {isDragActive ? "Release to upload" : "Drop files here"}
                                        </p>
                                        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium leading-relaxed px-10">
                                            Drag and drop or <span className="text-blue-600 font-black uppercase tracking-widest text-[10px]">Browse Local Files</span>
                                        </p>
                                    </div>

                                    {files.length > 0 && (
                                        <div className="mt-8">
                                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">Preparation Queue</h4>
                                            <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                                                <div className="bg-blue-600 w-10 h-10 rounded-xl flex items-center justify-center shadow-md">
                                                    <File className="w-5 h-5 text-white" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm text-slate-900 dark:text-slate-100 font-bold truncate">{files[0].name}</p>
                                                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-tighter">{(files[0].size / 1024).toFixed(1)} KB &bull; Waiting</p>
                                                </div>
                                                <button onClick={() => setFiles([])} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-all">
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    <div className="mt-10 flex gap-4">
                                        <button
                                            onClick={onClose}
                                            className="flex-1 py-4 px-6 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-sm"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={handleUpload}
                                            disabled={files.length === 0 || uploading}
                                            className="flex-[1.5] py-4 px-10 rounded-2xl bg-blue-600 text-white font-black uppercase tracking-widest text-[10px] hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-600/20"
                                        >
                                            {uploading ? "Transferring..." : "Start Secure Upload"}
                                        </button>
                                    </div>
                                </>
                            )}
                            {status === 'error' && (
                                <div className="mt-6 flex items-center gap-3 text-red-600 text-xs bg-red-50 dark:bg-red-950/20 p-4 rounded-xl font-bold border border-red-100 dark:border-red-900/30">
                                    <AlertCircle className="w-5 h-5" />
                                    <span>Verification failed. Please check the file size and type.</span>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default UploadModal;