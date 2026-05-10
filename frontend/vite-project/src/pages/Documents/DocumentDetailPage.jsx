import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
    ArrowLeft, Brain, BookOpen, TrendingUp, Send,
    Loader2, FileText, Sparkles, User, Bot, RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';

const API = 'http://localhost:8000/api';

const DocumentDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [document, setDocument] = useState(null);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [activeTab, setActiveTab] = useState('chat');
    const [generating, setGenerating] = useState(false);
    const [quizzes, setQuizzes] = useState([]);
    const [flashcardSets, setFlashcardSets] = useState([]);
    const messagesEndRef = useRef(null);
    const textareaRef = useRef(null);

    const authHeaders = { headers: { Authorization: `Bearer ${user?.token}` } };

    useEffect(() => {
        fetchDocument();
        fetchChatHistory();
    }, [id]);

    useEffect(() => {
        if (activeTab === 'quiz') fetchQuizzes();
        if (activeTab === 'flashcards') fetchFlashcards();
    }, [activeTab]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const fetchDocument = async () => {
        try {
            const { data } = await axios.get(`${API}/documents/${id}`, authHeaders);
            setDocument(data.data);
        } catch {
            toast.error('Document not found');
            navigate('/documents');
        } finally {
            setLoading(false);
        }
    };

    const fetchChatHistory = async () => {
        try {
            const { data } = await axios.get(`${API}/ai/chat/${id}`, authHeaders);
            setMessages(data.data || []);
        } catch { }
    };

    const fetchQuizzes = async () => {
        try {
            const { data } = await axios.get(`${API}/ai/quiz/${id}`, authHeaders);
            setQuizzes(data.data);
        } catch { }
    };

    const fetchFlashcards = async () => {
        try {
            const { data } = await axios.get(`${API}/ai/flashcards/${id}`, authHeaders);
            setFlashcardSets(data.data);
        } catch { }
    };

    const sendMessage = async () => {
        if (!input.trim() || sending) return;
        const userMsg = input.trim();
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setSending(true);
        try {
            const { data } = await axios.post(`${API}/ai/chat/${id}`, { message: userMsg }, authHeaders);
            setMessages(prev => [...prev, { role: 'model', content: data.response }]);
        } catch {
            toast.error('Failed to get AI response');
            setMessages(prev => [...prev, { role: 'model', content: 'Sorry, I encountered an error. Please try again.' }]);
        } finally {
            setSending(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const handleGenerateQuiz = async () => {
        setGenerating(true);
        try {
            const { data } = await axios.post(`${API}/ai/quiz/${id}`, { numQuestions: 5 }, authHeaders);
            setQuizzes(prev => [data.data, ...prev]);
            toast.success('Quiz generated!');
        } catch {
            toast.error('Failed to generate quiz');
        } finally {
            setGenerating(false);
        }
    };

    const handleGenerateFlashcards = async () => {
        setGenerating(true);
        try {
            const { data } = await axios.post(`${API}/ai/flashcards/${id}`, { numCards: 10 }, authHeaders);
            setFlashcardSets(prev => [data.data, ...prev]);
            toast.success('Flashcards generated!');
        } catch {
            toast.error('Failed to generate flashcards');
        } finally {
            setGenerating(false);
        }
    };

    const tabs = [
        { id: 'chat', label: 'AI Chat', icon: Brain },
        { id: 'quiz', label: 'Quizzes', icon: TrendingUp },
        { id: 'flashcards', label: 'Flashcards', icon: BookOpen },
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full bg-[#0a0a0f]">
                <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full bg-[#0a0a0f]">
            {/* Header */}
            <div className="flex items-center gap-4 px-6 py-4 border-b border-white/5 bg-[#0d0d14] flex-shrink-0">
                <button onClick={() => navigate('/dashboard')} className="p-2 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-white transition-colors">
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500/20 to-indigo-500/20 border border-violet-500/20 flex items-center justify-center">
                    <FileText className="w-4 h-4 text-violet-400" />
                </div>
                <div className="flex-1 min-w-0">
                    <h1 className="text-white font-semibold truncate">{document?.title}</h1>
                    <p className="text-neutral-500 text-xs">{document?.pageCount} pages</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 px-6 py-3 border-b border-white/5 flex-shrink-0">
                {tabs.map(({ id, label, icon: Icon }) => (
                    <button
                        key={id}
                        onClick={() => setActiveTab(id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${activeTab === id
                                ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                                : 'text-neutral-400 hover:text-white hover:bg-white/5'
                            }`}
                    >
                        <Icon className="w-4 h-4" />
                        {label}
                    </button>
                ))}
            </div>

            {/* Chat Tab */}
            {activeTab === 'chat' && (
                <div className="flex flex-col flex-1 overflow-hidden">
                    <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-4">
                        {messages.length === 0 && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center h-full text-center gap-4 py-12">
                                <div className="w-16 h-16 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                                    <Sparkles className="w-8 h-8 text-violet-400" />
                                </div>
                                <div>
                                    <h3 className="text-white font-semibold">Ask anything about this document</h3>
                                    <p className="text-neutral-500 text-sm mt-1">Gemini AI has read the full content and is ready to help.</p>
                                </div>
                                <div className="flex flex-wrap gap-2 justify-center mt-2">
                                    {['Summarize this document', 'What are the key concepts?', 'Explain the main ideas'].map(s => (
                                        <button key={s} onClick={() => setInput(s)} className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-full text-sm text-neutral-300 hover:border-violet-500/50 hover:text-white transition-all">
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </motion.div>
                        )}

                        <AnimatePresence>
                            {messages.map((msg, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    {msg.role === 'model' && (
                                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center flex-shrink-0 mt-1">
                                            <Bot className="w-4 h-4 text-white" />
                                        </div>
                                    )}
                                    <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${msg.role === 'user'
                                            ? 'bg-violet-500/20 border border-violet-500/30 text-white rounded-br-sm'
                                            : 'bg-white/5 border border-white/10 text-neutral-200 rounded-bl-sm'
                                        }`}>
                                        {msg.role === 'model' ? (
                                            <ReactMarkdown
                                                remarkPlugins={[remarkGfm]}
                                                className="prose prose-invert prose-sm max-w-none"
                                            >
                                                {msg.content}
                                            </ReactMarkdown>
                                        ) : msg.content}
                                    </div>
                                    {msg.role === 'user' && (
                                        <div className="w-7 h-7 rounded-full bg-white/10 border border-white/20 flex items-center justify-center flex-shrink-0 mt-1">
                                            <User className="w-3.5 h-3.5 text-neutral-300" />
                                        </div>
                                    )}
                                </motion.div>
                            ))}
                        </AnimatePresence>

                        {sending && (
                            <div className="flex gap-3 justify-start">
                                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center flex-shrink-0">
                                    <Bot className="w-4 h-4 text-white" />
                                </div>
                                <div className="bg-white/5 border border-white/10 rounded-2xl rounded-bl-sm px-4 py-3">
                                    <div className="flex gap-1 items-center h-4">
                                        <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                        <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                        <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <div className="px-4 md:px-8 py-4 border-t border-white/5 flex-shrink-0">
                        <div className="flex gap-3 items-end bg-white/5 border border-white/10 rounded-2xl p-3 focus-within:border-violet-500/50 transition-colors">
                            <textarea
                                ref={textareaRef}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Ask anything about this document..."
                                rows={1}
                                className="flex-1 bg-transparent text-white text-sm placeholder:text-neutral-500 resize-none focus:outline-none max-h-32"
                            />
                            <button
                                onClick={sendMessage}
                                disabled={!input.trim() || sending}
                                className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 transition-transform flex-shrink-0"
                            >
                                <Send className="w-4 h-4 text-white" />
                            </button>
                        </div>
                        <p className="text-neutral-600 text-xs mt-2 text-center">Press Enter to send · Shift+Enter for new line</p>
                    </div>
                </div>
            )}

            {/* Quiz Tab */}
            {activeTab === 'quiz' && (
                <div className="flex-1 overflow-y-auto p-6 md:p-8">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-semibold text-white">AI Quizzes</h2>
                        <button
                            onClick={handleGenerateQuiz}
                            disabled={generating}
                            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-500 to-indigo-500 text-white text-sm font-medium rounded-lg hover:opacity-90 transition disabled:opacity-50"
                        >
                            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                            Generate Quiz
                        </button>
                    </div>
                    {quizzes.length === 0 ? (
                        <div className="text-center py-16 border border-white/5 rounded-2xl bg-white/[0.02]">
                            <TrendingUp className="w-10 h-10 text-neutral-600 mx-auto mb-3" />
                            <p className="text-neutral-400">No quizzes yet. Generate one!</p>
                        </div>
                    ) : (
                        <div className="grid gap-3">
                            {quizzes.map((quiz) => (
                                <motion.div
                                    key={quiz._id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    onClick={() => navigate(`/quizzes/${quiz._id}`)}
                                    className="flex items-center gap-4 p-4 bg-white/5 border border-white/10 rounded-xl cursor-pointer hover:border-violet-500/30 hover:bg-white/8 transition-all"
                                >
                                    <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                                        <TrendingUp className="w-5 h-5 text-emerald-400" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-white font-medium">{quiz.title}</p>
                                        <p className="text-neutral-500 text-xs mt-0.5">{new Date(quiz.createdAt).toLocaleDateString()}</p>
                                    </div>
                                    <span className="text-xs text-violet-400 border border-violet-500/30 bg-violet-500/10 px-2 py-1 rounded-full">Take Quiz →</span>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Flashcards Tab */}
            {activeTab === 'flashcards' && (
                <div className="flex-1 overflow-y-auto p-6 md:p-8">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-semibold text-white">AI Flashcards</h2>
                        <button
                            onClick={handleGenerateFlashcards}
                            disabled={generating}
                            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-sm font-medium rounded-lg hover:opacity-90 transition disabled:opacity-50"
                        >
                            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                            Generate Flashcards
                        </button>
                    </div>
                    {flashcardSets.length === 0 ? (
                        <div className="text-center py-16 border border-white/5 rounded-2xl bg-white/[0.02]">
                            <BookOpen className="w-10 h-10 text-neutral-600 mx-auto mb-3" />
                            <p className="text-neutral-400">No flashcards yet. Generate a set!</p>
                        </div>
                    ) : (
                        <div className="grid gap-3">
                            {flashcardSets.map((set) => (
                                <motion.div
                                    key={set._id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    onClick={() => navigate(`/documents/${id}/flashcards`, { state: { flashcardSetId: set._id } })}
                                    className="flex items-center gap-4 p-4 bg-white/5 border border-white/10 rounded-xl cursor-pointer hover:border-cyan-500/30 hover:bg-white/8 transition-all"
                                >
                                    <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                                        <BookOpen className="w-5 h-5 text-cyan-400" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-white font-medium">{set.title}</p>
                                        <p className="text-neutral-500 text-xs mt-0.5">{set.cards.length} cards · {new Date(set.createdAt).toLocaleDateString()}</p>
                                    </div>
                                    <span className="text-xs text-cyan-400 border border-cyan-500/30 bg-cyan-500/10 px-2 py-1 rounded-full">Study →</span>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default DocumentDetailPage;