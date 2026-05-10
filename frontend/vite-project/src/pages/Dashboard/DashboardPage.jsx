import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
    Upload, FileText, Brain, BookOpen, TrendingUp,
    Plus, Loader2, Sparkles, Trash2, ArrowRight
} from 'lucide-react';
import toast from 'react-hot-toast';

const API = 'http://localhost:8000/api';

const DashboardPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [dragOver, setDragOver] = useState(false);

    const authHeaders = { headers: { Authorization: `Bearer ${user?.token}` } };

    useEffect(() => {
        fetchDocuments();
    }, []);

    const fetchDocuments = async () => {
        try {
            const { data } = await axios.get(`${API}/documents`, authHeaders);
            setDocuments(data.data);
        } catch (err) {
            toast.error('Failed to load documents');
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = async (file) => {
        if (!file || file.type !== 'application/pdf') {
            toast.error('Please upload a PDF file');
            return;
        }
        setUploading(true);
        const formData = new FormData();
        formData.append('document', file);
        formData.append('title', file.name.replace('.pdf', ''));
        try {
            const { data } = await axios.post(`${API}/documents`, formData, {
                headers: {
                    Authorization: `Bearer ${user?.token}`,
                    'Content-Type': 'multipart/form-data',
                },
            });
            toast.success('Document uploaded successfully!');
            setDocuments(prev => [data.data, ...prev]);
        } catch (err) {
            toast.error(err.response?.data?.error || 'Upload failed');
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        try {
            await axios.delete(`${API}/documents/${id}`, authHeaders);
            setDocuments(prev => prev.filter(d => d._id !== id));
            toast.success('Document deleted');
        } catch {
            toast.error('Failed to delete document');
        }
    };

    const formatSize = (bytes) => {
        if (!bytes) return '—';
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
    };

    const stats = [
        { label: 'Documents', value: documents.length, icon: FileText, color: 'from-violet-500 to-indigo-500' },
        { label: 'AI Sessions', value: '∞', icon: Brain, color: 'from-cyan-500 to-blue-500' },
        { label: 'Quizzes', value: 'Ready', icon: TrendingUp, color: 'from-emerald-500 to-teal-500' },
        { label: 'Flashcards', value: 'Ready', icon: BookOpen, color: 'from-orange-500 to-amber-500' },
    ];

    return (
        <div className="min-h-full p-6 md:p-8 bg-[#0a0a0f]">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                <h1 className="text-3xl font-bold text-white">
                    Welcome back, <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">{user?.username}</span> 👋
                </h1>
                <p className="text-neutral-400 mt-1">Upload a PDF and let AI supercharge your learning.</p>
            </motion.div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {stats.map(({ label, value, icon: Icon, color }, i) => (
                    <motion.div
                        key={label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm"
                    >
                        <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center mb-3`}>
                            <Icon className="w-4 h-4 text-white" />
                        </div>
                        <div className="text-2xl font-bold text-white">{value}</div>
                        <div className="text-xs text-neutral-500 mt-0.5">{label}</div>
                    </motion.div>
                ))}
            </div>

            {/* Upload Zone */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mb-8"
            >
                <div
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(e) => {
                        e.preventDefault();
                        setDragOver(false);
                        const file = e.dataTransfer.files[0];
                        if (file) handleFileUpload(file);
                    }}
                    className={`relative border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300 cursor-pointer group ${dragOver
                            ? 'border-violet-500 bg-violet-500/10'
                            : 'border-white/10 hover:border-violet-500/50 hover:bg-white/[0.02]'
                        }`}
                    onClick={() => document.getElementById('file-input').click()}
                >
                    <input
                        id="file-input"
                        type="file"
                        accept=".pdf"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e.target.files[0])}
                    />
                    {uploading ? (
                        <div className="flex flex-col items-center gap-3">
                            <Loader2 className="w-10 h-10 text-violet-400 animate-spin" />
                            <p className="text-neutral-300 font-medium">Uploading & parsing PDF...</p>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-3">
                            <div className="w-14 h-14 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Upload className="w-6 h-6 text-violet-400" />
                            </div>
                            <div>
                                <p className="text-neutral-200 font-semibold">Drop your PDF here</p>
                                <p className="text-neutral-500 text-sm mt-1">or click to browse · PDF only · Max 20MB</p>
                            </div>
                        </div>
                    )}
                </div>
            </motion.div>

            {/* Documents List */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                        <FileText className="w-5 h-5 text-violet-400" />
                        Your Documents
                    </h2>
                </div>

                {loading ? (
                    <div className="flex justify-center py-12">
                        <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
                    </div>
                ) : documents.length === 0 ? (
                    <div className="text-center py-16 border border-white/5 rounded-2xl bg-white/[0.02]">
                        <Sparkles className="w-10 h-10 text-neutral-600 mx-auto mb-3" />
                        <p className="text-neutral-400 font-medium">No documents yet</p>
                        <p className="text-neutral-600 text-sm mt-1">Upload a PDF to get started</p>
                    </div>
                ) : (
                    <div className="grid gap-3">
                        {documents.map((doc, i) => (
                            <motion.div
                                key={doc._id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.05 }}
                                onClick={() => navigate(`/documents/${doc._id}`)}
                                className="group flex items-center gap-4 p-4 bg-white/5 border border-white/10 rounded-xl cursor-pointer hover:bg-white/8 hover:border-violet-500/30 transition-all duration-200"
                            >
                                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-violet-500/20 to-indigo-500/20 border border-violet-500/20 flex items-center justify-center flex-shrink-0">
                                    <FileText className="w-5 h-5 text-violet-400" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-white font-medium truncate">{doc.title}</p>
                                    <p className="text-neutral-500 text-xs mt-0.5">
                                        {doc.pageCount} pages · {formatSize(doc.fileSize)} · {new Date(doc.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={(e) => handleDelete(doc._id, e)}
                                        className="p-1.5 rounded-lg hover:bg-red-500/20 text-neutral-500 hover:text-red-400 transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                    <ArrowRight className="w-4 h-4 text-violet-400" />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </motion.div>
        </div>
    );
};

export default DashboardPage;