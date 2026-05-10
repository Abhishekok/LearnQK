import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard, FileText, BookOpen, Brain,
    LogOut, Menu, X, Sparkles, User
} from 'lucide-react';

const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/documents', label: 'Documents', icon: FileText },
    { path: '/flashcards', label: 'Flashcards', icon: BookOpen },
];

const AppLayout = ({ children }) => {

    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="flex h-screen bg-[#0a0a0f] text-white overflow-hidden">
            {/* Sidebar */}
            <AnimatePresence>
                {(sidebarOpen || true) && (
                    <motion.aside
                        initial={{ x: -280 }}
                        animate={{ x: 0 }}
                        className="hidden md:flex w-64 flex-shrink-0 flex-col bg-[#0d0d14] border-r border-white/5"
                    >
                        {/* Logo */}
                        <div className="flex items-center gap-3 px-6 py-5 border-b border-white/5">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center">
                                <Sparkles className="w-4 h-4 text-white" />
                            </div>
                            <span className="text-lg font-bold bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
                                Learner AI
                            </span>
                        </div>

                        {/* Nav */}
                        <nav className="flex-1 px-3 py-4 space-y-1">
                            {navItems.map(({ path, label, icon: Icon }) => {
                                const active = location.pathname === path || location.pathname.startsWith(path + '/');
                                return (
                                    <Link key={path} to={path}>
                                        <motion.div
                                            whileHover={{ x: 4 }}
                                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                                                active
                                                    ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                                                    : 'text-neutral-400 hover:bg-white/5 hover:text-white'
                                            }`}
                                        >
                                            <Icon className="w-4 h-4 flex-shrink-0" />
                                            {label}
                                        </motion.div>
                                    </Link>
                                );
                            })}
                        </nav>

                        {/* User & Logout */}
                        <div className="px-3 py-4 border-t border-white/5 space-y-1">
                            <Link to="/profile">
                                <motion.div whileHover={{ x: 4 }} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-400 hover:bg-white/5 hover:text-white transition-all duration-200">
                                    <User className="w-4 h-4" />
                                    <div className="flex flex-col">
                                        <span className="text-white text-xs font-semibold">{user?.username}</span>
                                        <span className="text-neutral-500 text-xs truncate max-w-[140px]">{user?.email}</span>
                                    </div>
                                </motion.div>
                            </Link>
                            <motion.button
                                whileHover={{ x: 4 }}
                                onClick={handleLogout}
                                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-400 hover:bg-red-500/10 hover:text-red-400 transition-all duration-200"
                            >
                                <LogOut className="w-4 h-4" />
                                Logout
                            </motion.button>
                        </div>
                    </motion.aside>
                )}
            </AnimatePresence>

            {/* Mobile sidebar overlay */}
            <AnimatePresence>
                {sidebarOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/70 z-40 md:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}
            </AnimatePresence>

            {/* Mobile sidebar */}
            <AnimatePresence>
                {sidebarOpen && (
                    <motion.aside
                        initial={{ x: -280 }}
                        animate={{ x: 0 }}
                        exit={{ x: -280 }}
                        transition={{ type: 'spring', damping: 25 }}
                        className="fixed inset-y-0 left-0 z-50 w-64 flex flex-col bg-[#0d0d14] border-r border-white/5 md:hidden"
                    >
                        <div className="flex items-center justify-between px-6 py-5 border-b border-white/5">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center">
                                    <Sparkles className="w-4 h-4 text-white" />
                                </div>
                                <span className="text-lg font-bold text-white">Learner AI</span>
                            </div>
                            <button onClick={() => setSidebarOpen(false)} className="text-neutral-400 hover:text-white">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <nav className="flex-1 px-3 py-4 space-y-1">
                            {navItems.map(({ path, label, icon: Icon }) => {
                                const active = location.pathname === path;
                                return (
                                    <Link key={path} to={path} onClick={() => setSidebarOpen(false)}>
                                        <div className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${active ? 'bg-violet-500/20 text-violet-300' : 'text-neutral-400 hover:text-white hover:bg-white/5'}`}>
                                            <Icon className="w-4 h-4" />
                                            {label}
                                        </div>
                                    </Link>
                                );
                            })}
                        </nav>
                        <div className="px-3 py-4 border-t border-white/5">
                            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-neutral-400 hover:text-red-400 hover:bg-red-500/10">
                                <LogOut className="w-4 h-4" />Logout
                            </button>
                        </div>
                    </motion.aside>
                )}
            </AnimatePresence>

            {/* Main content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Top bar (mobile) */}
                <header className="md:hidden flex items-center justify-between px-4 py-3 border-b border-white/5 bg-[#0d0d14]">
                    <button onClick={() => setSidebarOpen(true)} className="text-neutral-400 hover:text-white">
                        <Menu className="w-5 h-5" />
                    </button>
                    <span className="font-bold text-white">Learner AI</span>
                    <div className="w-5" />
                </header>

                <main className="flex-1 overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default AppLayout;