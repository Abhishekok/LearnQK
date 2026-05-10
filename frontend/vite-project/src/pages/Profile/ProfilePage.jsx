import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Mail, LogOut, Sparkles } from 'lucide-react';

const ProfilePage = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="min-h-full p-6 md:p-8 bg-[#0a0a0f]">
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                <h1 className="text-3xl font-bold text-white">Profile</h1>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-md bg-white/5 border border-white/10 rounded-2xl p-6"
            >
                <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center">
                        <span className="text-2xl font-bold text-white">{user?.username?.charAt(0).toUpperCase()}</span>
                    </div>
                    <div>
                        <h2 className="text-white font-bold text-xl">{user?.username}</h2>
                        <p className="text-neutral-400 text-sm">{user?.email}</p>
                    </div>
                </div>

                <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                        <User className="w-4 h-4 text-violet-400" />
                        <div>
                            <p className="text-xs text-neutral-500">Username</p>
                            <p className="text-white text-sm font-medium">{user?.username}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                        <Mail className="w-4 h-4 text-violet-400" />
                        <div>
                            <p className="text-xs text-neutral-500">Email</p>
                            <p className="text-white text-sm font-medium">{user?.email}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                        <Sparkles className="w-4 h-4 text-violet-400" />
                        <div>
                            <p className="text-xs text-neutral-500">AI Model</p>
                            <p className="text-white text-sm font-medium">Gemini 2.0 Flash</p>
                        </div>
                    </div>
                </div>

                <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 py-3 border border-red-500/30 text-red-400 rounded-xl hover:bg-red-500/10 transition-all"
                >
                    <LogOut className="w-4 h-4" />
                    Logout
                </button>
            </motion.div>
        </div>
    );
};

export default ProfilePage;