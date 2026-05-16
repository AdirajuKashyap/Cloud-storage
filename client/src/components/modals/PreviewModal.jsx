import React, { useState, useEffect } from 'react';
import { X, Download, ExternalLink, FileText, Image as ImageIcon, Loader2, Music, Video, AlertCircle, Maximize2, RotateCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import handleDownload from '../../utils/downloadHelper';
import api from '../../api/axios';

const PreviewModal = ({ isOpen, onClose, file }) => {
    const [loading, setLoading] = useState(true);
    const [showFallback, setShowFallback] = useState(false);
    const [viewerMode, setViewerMode] = useState('proxy');
    const [signedUrl, setSignedUrl] = useState(null);
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        if (!file) return;

        const fetchSignedUrl = async () => {
            try {
                const response = await api.get(`/files/signed-url/${file._id}`);
                setSignedUrl(response.data.signedUrl);
            } catch (err) {
                console.error('Error fetching signed URL', err);
            }
        };

        setLoading(true);
        setShowFallback(false);
        setSignedUrl(null);

        const fileType = file.type || '';
        const isDoc = !fileType.startsWith('image/') && !fileType.startsWith('video/') && !fileType.startsWith('audio/') && fileType !== 'application/pdf';

        if (isDoc) {
            setViewerMode('google');
            fetchSignedUrl();
        } else {
            setViewerMode('proxy');
        }

        const timer = setTimeout(() => {
            if (loading) setShowFallback(true);
        }, 12000);

        return () => clearTimeout(timer);
    }, [file, retryCount]);

    if (!file) return null;

    const fileType = file.type || '';
    const isImage = fileType.startsWith('image/');
    const isVideo = fileType.startsWith('video/');
    const isAudio = fileType.startsWith('audio/');
    const isPDF = fileType === 'application/pdf';

    const proxyViewUrl = `/api/files/view/${file._id}?v=${retryCount}`;

    const googleViewerUrl = signedUrl
        ? `https://docs.google.com/viewer?url=${encodeURIComponent(signedUrl)}&embedded=true`
        : null;

    const getViewerSrc = () => {
        if (viewerMode === 'google') return googleViewerUrl;
        return proxyViewUrl;
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8 bg-white/60 dark:bg-slate-950/60 backdrop-blur-md">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.98, y: 10 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="w-full max-w-7xl h-full flex flex-col bg-white dark:bg-slate-900 rounded-[2rem] overflow-hidden shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] border border-slate-100 dark:border-slate-800"
                    >
                        
                        <div className="px-8 py-5 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between">
                            <div className="flex items-center gap-4 min-w-0">
                                <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                                    {isImage ? <ImageIcon size={20} /> :
                                     isVideo ? <Video size={20} /> :
                                     isAudio ? <Music size={20} /> :
                                     <FileText size={20} />}
                                </div>
                                <div className="min-w-0">
                                    <h2 className="text-slate-900 dark:text-slate-100 font-semibold truncate text-base leading-tight">
                                        {file.fileName}
                                    </h2>
                                    <p className="text-[11px] text-slate-400 font-medium tracking-wide uppercase">
                                        {(file.size / (1024 * 1024)).toFixed(2)} MB • {fileType.split('/')[1] || 'File'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setRetryCount(prev => prev + 1)}
                                    className="p-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
                                    title="Reload"
                                >
                                    <RotateCw size={18} className={loading ? 'animate-spin' : ''} />
                                </button>
                                <button
                                    onClick={() => window.open(proxyViewUrl, '_blank')}
                                    className="p-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
                                    title="Open in new tab"
                                >
                                    <ExternalLink size={18} />
                                </button>
                                <div className="w-px h-6 bg-slate-100 dark:bg-slate-800 mx-1" />
                                <button
                                    onClick={onClose}
                                    className="p-2.5 text-slate-400 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        
                        <div className="flex-1 bg-slate-50/50 dark:bg-slate-950/20 relative overflow-hidden flex flex-col items-center justify-center">
                            {loading && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-white/40 dark:bg-slate-900/40 backdrop-blur-[2px]">
                                    <div className="w-12 h-12 border-[3px] border-slate-200 dark:border-slate-800 border-t-blue-500 rounded-full animate-spin mb-4" />
                                    <p className="text-xs font-medium text-slate-500 animate-pulse">Loading preview...</p>
                                </div>
                            )}

                            {showFallback && !loading && (
                                <div className="z-10 flex flex-col items-center gap-4 p-8 text-center max-w-sm">
                                    <div className="w-16 h-16 rounded-3xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center text-amber-500">
                                        <AlertCircle size={32} />
                                    </div>
                                    <div>
                                        <h3 className="text-slate-900 dark:text-slate-100 font-semibold mb-1">Preview taking too long?</h3>
                                        <p className="text-sm text-slate-500">This might be a large file. Try opening it in a new tab or downloading it.</p>
                                    </div>
                                    <button
                                        onClick={() => window.open(proxyViewUrl, '_blank')}
                                        className="text-xs font-semibold text-blue-600 hover:text-blue-700 underline underline-offset-4"
                                    >
                                        Open in New Tab
                                    </button>
                                </div>
                            )}

                            <div className="w-full h-full flex items-center justify-center overflow-auto p-4 sm:p-12">
                                {isImage ? (
                                    <img
                                        src={proxyViewUrl}
                                        alt={file.fileName}
                                        onLoad={() => setLoading(false)}
                                        className="max-w-full max-h-full object-contain rounded-xl shadow-2xl bg-white dark:bg-slate-800"
                                    />
                                ) : isVideo ? (
                                    <video
                                        controls
                                        className="max-w-full max-h-full rounded-xl shadow-2xl bg-black"
                                        src={proxyViewUrl}
                                        onLoadedData={() => setLoading(false)}
                                    >
                                        Your browser does not support the video tag.
                                    </video>
                                ) : isAudio ? (
                                    <div className="bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] shadow-xl border border-slate-100 dark:border-slate-800 w-full max-w-md text-center">
                                        <div className="w-20 h-20 rounded-3xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-500 mx-auto mb-6">
                                            <Music size={32} />
                                        </div>
                                        <h3 className="text-slate-900 dark:text-slate-100 font-semibold mb-6 truncate">{file.fileName}</h3>
                                        <audio
                                            controls
                                            className="w-full"
                                            src={proxyViewUrl}
                                            onLoadedData={() => setLoading(false)}
                                        >
                                            Your browser does not support the audio element.
                                        </audio>
                                    </div>
                                ) : (
                                    <iframe
                                        key={`${file._id}-${retryCount}-${viewerMode}`}
                                        src={getViewerSrc()}
                                        className="w-full h-full border-none bg-white rounded-xl shadow-inner"
                                        title={file.fileName}
                                        onLoad={() => { if (getViewerSrc()) setLoading(false); }}
                                    />
                                )}
                            </div>
                        </div>

                        
                        <div className="px-8 py-6 border-t border-slate-50 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md flex items-center justify-between">
                            <div className="hidden sm:block">
                                <p className="text-xs text-slate-400 font-medium italic">
                                    Securely streamed via Shnoor Cloud Proxy
                                </p>
                            </div>
                            <button
                                onClick={() => handleDownload(file._id, file.fileName)}
                                className="flex items-center gap-2.5 bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 text-white px-8 py-3.5 rounded-2xl text-sm font-semibold transition-all shadow-lg shadow-slate-200 dark:shadow-none"
                            >
                                <Download size={18} />
                                Download File
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default PreviewModal;
