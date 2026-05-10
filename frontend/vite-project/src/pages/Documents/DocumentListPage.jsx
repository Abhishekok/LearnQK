import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { motion } from 'framer-motion';
import { FileText, ArrowRight, Loader2, Sparkles, Trash2, Search } from 'lucide-react';
import toast from 'react-hot-toast';

const API = 'http://localhost:8000/api';

const DocumentListPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    const authHeaders = { headers: { Authorization: `Bearer ${user?.token}` } };

    useEffect(() => {
        const fetchDocs = async () => {
            try {
                const { data } = await axios.get(`${API}/documents`, authHeaders);
                setDocuments(data.data);
            } catch {
                toast.error('Failed to load documents');
            } finally {
                setLoading(false);
            }
        };
        fetchDocs();
    }, []);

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
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
    };

    const filtered = documents.filter(d => d.title.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="min-h-full p-6 md:p-8 bg-[#0a0a0f]">
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                <h1 className="text-3xl font-bold text-white">Documents</h1>
                <p className="text-neutral-400 mt-1">All your uploaded PDFs in one place.</p>
            </motion.div>

            <div className="relative mb-6">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search documents..."
                    className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-violet-500/50 transition-colors"
                />
            </div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-16 border border-white/5 rounded-2xl bg-white/[0.02]">
                    <Sparkles className="w-10 h-10 text-neutral-600 mx-auto mb-3" />
                    <p className="text-neutral-400">{search ? 'No documents match your search' : 'No documents yet — upload one from the Dashboard'}</p>
                </div>
            ) : (
                <div className="grid gap-3">
                    {filtered.map((doc, i) => (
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
        </div>
    );
};

export default DocumentListPage;