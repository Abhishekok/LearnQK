import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, CheckCircle, XCircle, ChevronRight, Trophy, RefreshCw, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const API = 'http://localhost:8000/api';

const QuizTakePage = () => {
    const { quizId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [quiz, setQuiz] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentQ, setCurrentQ] = useState(0);
    const [selected, setSelected] = useState(null);
    const [answers, setAnswers] = useState([]);
    const [showResult, setShowResult] = useState(false);

    useEffect(() => {
        const fetchQuiz = async () => {
            try {
                const { data } = await axios.get(`${API}/ai/quiz/detail/${quizId}`, {
                    headers: { Authorization: `Bearer ${user?.token}` }
                });
                setQuiz(data.data);
            } catch {
                toast.error('Quiz not found');
                navigate(-1);
            } finally {
                setLoading(false);
            }
        };
        fetchQuiz();
    }, [quizId]);

    const handleAnswer = (option) => {
        if (selected) return;
        setSelected(option);
        setAnswers(prev => [...prev, { questionIndex: currentQ, selectedLabel: option.label, isCorrect: option.isCorrect }]);
    };

    const handleNext = () => {
        if (currentQ + 1 >= quiz.questions.length) {
            setShowResult(true);
        } else {
            setCurrentQ(prev => prev + 1);
            setSelected(null);
        }
    };

    const score = answers.filter(a => a.isCorrect).length;

    if (loading) return (
        <div className="flex items-center justify-center h-full bg-[#0a0a0f]">
            <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
        </div>
    );

    if (showResult) {
        const pct = Math.round((score / quiz.questions.length) * 100);
        return (
            <div className="min-h-full flex items-center justify-center p-6 bg-[#0a0a0f]">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="max-w-md w-full text-center"
                >
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center mx-auto mb-6">
                        <Trophy className="w-10 h-10 text-white" />
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-2">Quiz Complete!</h2>
                    <p className="text-neutral-400 mb-8">You scored <span className="text-violet-400 font-bold">{score}/{quiz.questions.length}</span> ({pct}%)</p>
                    <div className="w-full bg-white/10 rounded-full h-3 mb-8">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ delay: 0.3, duration: 0.8 }}
                            className="bg-gradient-to-r from-violet-500 to-indigo-500 h-3 rounded-full"
                        />
                    </div>
                    <div className="flex gap-3 justify-center">
                        <button onClick={() => navigate(-1)} className="px-5 py-2.5 border border-white/10 text-neutral-300 rounded-xl hover:bg-white/5 transition">
                            Back
                        </button>
                        <button onClick={() => { setCurrentQ(0); setSelected(null); setAnswers([]); setShowResult(false); }}
                            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-500 to-indigo-500 text-white rounded-xl hover:opacity-90 transition">
                            <RefreshCw className="w-4 h-4" /> Retry
                        </button>
                    </div>
                </motion.div>
            </div>
        );
    }

    const question = quiz.questions[currentQ];

    return (
        <div className="min-h-full p-6 md:p-10 bg-[#0a0a0f]">
            <div className="max-w-2xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                    <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-white transition-colors">
                        <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div className="flex-1">
                        <div className="flex justify-between text-xs text-neutral-500 mb-1.5">
                            <span>Question {currentQ + 1} of {quiz.questions.length}</span>
                            <span>{score} correct</span>
                        </div>
                        <div className="w-full bg-white/10 rounded-full h-1.5">
                            <div
                                className="bg-gradient-to-r from-violet-500 to-indigo-500 h-1.5 rounded-full transition-all duration-300"
                                style={{ width: `${((currentQ) / quiz.questions.length) * 100}%` }}
                            />
                        </div>
                    </div>
                </div>

                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentQ}
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -30 }}
                        transition={{ duration: 0.2 }}
                    >
                        <h2 className="text-xl font-semibold text-white mb-6">{question.questionText}</h2>
                        <div className="grid gap-3 mb-6">
                            {question.options.map((opt) => {
                                let style = 'border-white/10 bg-white/5 text-neutral-200 hover:border-violet-500/50 hover:bg-violet-500/10';
                                if (selected) {
                                    if (opt.isCorrect) style = 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300';
                                    else if (selected.label === opt.label && !opt.isCorrect) style = 'border-red-500/50 bg-red-500/10 text-red-300';
                                    else style = 'border-white/5 bg-white/[0.02] text-neutral-500';
                                }
                                return (
                                    <motion.button
                                        key={opt.label}
                                        whileHover={!selected ? { x: 4 } : {}}
                                        onClick={() => handleAnswer(opt)}
                                        className={`flex items-center gap-4 p-4 border rounded-xl text-left transition-all duration-200 ${style} ${!selected ? 'cursor-pointer' : 'cursor-default'}`}
                                    >
                                        <span className="w-7 h-7 rounded-lg border border-current flex items-center justify-center text-xs font-bold flex-shrink-0">{opt.label}</span>
                                        <span className="text-sm font-medium">{opt.text}</span>
                                        {selected && opt.isCorrect && <CheckCircle className="w-5 h-5 text-emerald-400 ml-auto flex-shrink-0" />}
                                        {selected && selected.label === opt.label && !opt.isCorrect && <XCircle className="w-5 h-5 text-red-400 ml-auto flex-shrink-0" />}
                                    </motion.button>
                                );
                            })}
                        </div>

                        {selected && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 p-4 bg-white/5 border border-white/10 rounded-xl">
                                <p className="text-sm text-neutral-300"><span className="text-violet-400 font-semibold">Explanation: </span>{question.explanation}</p>
                            </motion.div>
                        )}

                        {selected && (
                            <motion.button
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                onClick={handleNext}
                                className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-violet-500 to-indigo-500 text-white font-medium rounded-xl hover:opacity-90 transition"
                            >
                                {currentQ + 1 >= quiz.questions.length ? 'See Results' : 'Next Question'}
                                <ChevronRight className="w-4 h-4" />
                            </motion.button>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
};

export default QuizTakePage;