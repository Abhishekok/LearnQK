import React from 'react';
import { useNavigate } from 'react-router-dom';

const QuizResultPage = () => {
    const navigate = useNavigate();
    return (
        <div className="flex items-center justify-center h-full bg-[#0a0a0f] text-white">
            <div className="text-center">
                <h1 className="text-2xl font-bold mb-4">Quiz Results</h1>
                <button onClick={() => navigate(-1)} className="px-6 py-3 bg-violet-500 rounded-xl hover:bg-violet-600 transition">Go Back</button>
            </div>
        </div>
    );
};

export default QuizResultPage;