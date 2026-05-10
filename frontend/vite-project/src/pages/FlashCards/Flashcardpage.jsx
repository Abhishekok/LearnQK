import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight, RotateCcw, Loader2, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';

const API = 'http://localhost:8000/api';

const FlashcardPage = () => {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [flashcardSet, setFlashcardSet] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [flipped, setFlipped] = useState(false);

    const flashcardSetId = location.state?.flashcardSetId;
    const authHeaders = { headers: { Authorization: `Bearer ${user?.token}` } };

    useEffect(() => {
        const fetchFlashcards = async () => {
            try {
                const { data } = await axios.get(`${API}/ai/flashcards/${id}`, authHeaders);
                if (flashcardSetId) {
                    const set = data.data.find(s => s._id === flashcardSetId);
                    setFlashcardSet(set || data.data[0]);
                } else {
                    setFlashcardSet(data.data[0]);
                }
            } catch {
                toast.error('Failed to load flashcards');
                navigate(-1);
            } finally {
                setLoading(false);
            }
        };
        fetchFlashcards();
    }, [id]);

    const handlePrev = () => {
        setFlipped(false);
        setTimeout(() => setCurrentIndex(prev => Math.max(0, prev - 1)), 150);
    };

    const handleNext = () => {
        setFlipped(false);
        setTimeout(() => setCurrentIndex(prev => Math.min(flashcardSet.cards.length - 1, prev + 1)), 150);
    };

    if (loading) return (
        <div className="flex items-center justify-center h-full bg-[#0a0a0f]">
            <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
        </div>
    );

    if (!flashcardSet || flashcardSet.cards.length === 0) return (
        <div className="flex items-center justify-center h-full bg-[#0a0a0f] text-neutral-400">
            No flashcards available.
        </div>
    );

    const card = flashcardSet.cards[currentIndex];

    return (
        <div className="min-h-full p-6 md:p-10 bg-[#0a0a0f]">
            <div className="max-w-2xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                    <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-white transition-colors">
                        <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div className="flex-1">
                        <h1 className="text-white font-semibold">{flashcardSet.title}</h1>
                        <p className="text-neutral-500 text-xs">{currentIndex + 1} / {flashcardSet.cards.length} cards</p>
                    </div>
                </div>

                {/* Progress */}
                <div className="w-full bg-white/10 rounded-full h-1.5 mb-8">
                    <div
                        className="bg-gradient-to-r from-cyan-500 to-blue-500 h-1.5 rounded-full transition-all duration-300"
                        style={{ width: `${((currentIndex + 1) / flashcardSet.cards.length) * 100}%` }}
                    />
                </div>

                {/* Flashcard */}
                <div
                    className="relative h-64 md:h-72 cursor-pointer perspective-1000 mb-8"
                    onClick={() => setFlipped(f => !f)}
                    style={{ perspective: '1000px' }}
                >
                    <motion.div
                        animate={{ rotateY: flipped ? 180 : 0 }}
                        transition={{ duration: 0.5, type: 'spring', damping: 20 }}
                        className="w-full h-full relative"
                        style={{ transformStyle: 'preserve-3d' }}
                    >
                        {/* Front */}
                        <div
                            className="absolute inset-0 flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#1a1a2e] to-[#16213e] border border-white/10 rounded-2xl backface-hidden"
                            style={{ backfaceVisibility: 'hidden' }}
                        >
                            <BookOpen className="w-6 h-6 text-cyan-400 mb-4" />
                            <p className="text-xl font-semibold text-white text-center">{card.front}</p>
                            <p className="text-neutral-500 text-xs mt-4">Click to reveal answer</p>
                        </div>
                        {/* Back */}
                        <div
                            className="absolute inset-0 flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#1a2e1a] to-[#162116] border border-emerald-500/20 rounded-2xl"
                            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                        >
                            <p className="text-xl font-semibold text-emerald-300 text-center">{card.back}</p>
                            <p className="text-neutral-500 text-xs mt-4">Click to flip back</p>
                        </div>
                    </motion.div>
                </div>

                {/* Controls */}
                <div className="flex items-center justify-center gap-4">
                    <button
                        onClick={handlePrev}
                        disabled={currentIndex === 0}
                        className="p-3 rounded-xl bg-white/5 border border-white/10 text-neutral-300 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                        onClick={() => { setFlipped(false); setCurrentIndex(0); }}
                        className="p-3 rounded-xl bg-white/5 border border-white/10 text-neutral-300 hover:bg-white/10 transition-all"
                    >
                        <RotateCcw className="w-5 h-5" />
                    </button>
                    <button
                        onClick={handleNext}
                        disabled={currentIndex === flashcardSet.cards.length - 1}
                        className="p-3 rounded-xl bg-white/5 border border-white/10 text-neutral-300 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FlashcardPage;