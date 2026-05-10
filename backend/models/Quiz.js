import mongoose from 'mongoose';

const optionSchema = new mongoose.Schema({
    label: String,
    text: String,
    isCorrect: Boolean,
});

const questionSchema = new mongoose.Schema({
    questionText: String,
    options: [optionSchema],
    explanation: String,
});

const quizSchema = new mongoose.Schema({
    document: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Document',
        required: true,
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    title: {
        type: String,
        default: 'AI Generated Quiz',
    },
    questions: [questionSchema],
}, { timestamps: true });

const Quiz = mongoose.model('Quiz', quizSchema);
export default Quiz;
