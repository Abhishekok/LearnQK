import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { motion } from 'framer-motion';
import { BookOpen, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

const API = 'http://localhost:8000/api';

const FlashcardListPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);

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

    return (
        <div className="min-h-full p-6 md:p-8 bg-[#0a0a0f]">
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                <h1 className="text-3xl font-bold text-white">Flashcards</h1>
                <p className="text-neutral-400 mt-1">Select a document to study its flashcards.</p>
            </motion.div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
                </div>
            ) : documents.length === 0 ? (
                <div className="text-center py-16 border border-white/5 rounded-2xl bg-white/[0.02]">
                    <Sparkles className="w-10 h-10 text-neutral-600 mx-auto mb-3" />
                    <p className="text-neutral-400">No documents yet. Upload one first.</p>
                </div>
            ) : (
                <div className="grid gap-3">
                    {documents.map((doc, i) => (
                        <motion.div
                            key={doc._id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.05 }}
                            onClick={() => navigate(`/documents/${doc._id}/flashcards`)}
                            className="group flex items-center gap-4 p-4 bg-white/5 border border-white/10 rounded-xl cursor-pointer hover:bg-white/8 hover:border-cyan-500/30 transition-all duration-200"
                        >
                            <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center flex-shrink-0">
                                <BookOpen className="w-5 h-5 text-cyan-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-white font-medium truncate">{doc.title}</p>
                                <p className="text-neutral-500 text-xs mt-0.5">{doc.pageCount} pages</p>
                            </div>
                            <ArrowRight className="w-4 h-4 text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default FlashcardListPage;