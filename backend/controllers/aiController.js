import { GoogleGenAI } from '@google/genai';
import Document from '../models/Document.js';
import ChatHistory from '../models/ChatHistory.js';
import Quiz from '../models/Quiz.js';
import Flashcard from '../models/Flashcard.js';

const getAI = () => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// @desc    Chat with document context
// @route   POST /api/ai/chat/:documentId
// @access  Private
export const chatWithDocument = async (req, res, next) => {
    try {
        const { message } = req.body;
        const document = await Document.findOne({
            _id: req.params.documentId,
            user: req.user._id,
        });

        if (!document) {
            res.status(404);
            throw new Error('Document not found');
        }

        let chatHistory = await ChatHistory.findOne({
            document: document._id,
            user: req.user._id,
        });

        if (!chatHistory) {
            chatHistory = await ChatHistory.create({
                document: document._id,
                user: req.user._id,
                messages: [],
            });
        }

        // Build conversation history for Gemini
        const history = chatHistory.messages.map((msg) => ({
            role: msg.role,
            parts: [{ text: msg.content }],
        }));

        const ai = getAI();
        const systemInstruction = `You are an expert AI learning assistant. You have been provided the full text of a document titled "${document.title}". Answer questions based strictly on this document content. Be helpful, clear, and concise. If the answer is not in the document, say so.

DOCUMENT CONTENT:
---
${document.extractedText.substring(0, 100000)}
---`;

        const chat = ai.chats.create({
            model: 'gemini-2.0-flash',
            config: { systemInstruction },
            history,
        });

        const response = await chat.sendMessage({ message });
        // Handle different SDK response formats
        const aiResponse = typeof response.text === 'function' ? response.text() : response.text;


        // Save messages
        chatHistory.messages.push({ role: 'user', content: message });
        chatHistory.messages.push({ role: 'model', content: aiResponse });
        await chatHistory.save();

        res.json({ success: true, response: aiResponse, messageId: chatHistory._id });
    } catch (error) {
        next(error);
    }
};

// @desc    Get chat history for a document
// @route   GET /api/ai/chat/:documentId
// @access  Private
export const getChatHistory = async (req, res, next) => {
    try {
        const chatHistory = await ChatHistory.findOne({
            document: req.params.documentId,
            user: req.user._id,
        });

        res.json({
            success: true,
            data: chatHistory ? chatHistory.messages : [],
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Generate a quiz from document
// @route   POST /api/ai/quiz/:documentId
// @access  Private
export const generateQuiz = async (req, res, next) => {
    try {
        const { numQuestions = 5 } = req.body;
        const document = await Document.findOne({
            _id: req.params.documentId,
            user: req.user._id,
        });

        if (!document) {
            res.status(404);
            throw new Error('Document not found');
        }

        const ai = getAI();
        const prompt = `Based on the following document, generate exactly ${numQuestions} multiple-choice quiz questions. Return ONLY a valid JSON array with this structure, no markdown, no extra text:
[
  {
    "questionText": "Question here?",
    "options": [
      { "label": "A", "text": "Option A text", "isCorrect": false },
      { "label": "B", "text": "Option B text", "isCorrect": true },
      { "label": "C", "text": "Option C text", "isCorrect": false },
      { "label": "D", "text": "Option D text", "isCorrect": false }
    ],
    "explanation": "Why this answer is correct."
  }
]

DOCUMENT CONTENT:
${document.extractedText.substring(0, 20000)}`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.0-flash',
            contents: prompt,
        });

        let jsonText = (typeof response.text === 'function' ? response.text() : response.text).trim();

        if (jsonText.startsWith('```')) {
            jsonText = jsonText.replace(/```json?/g, '').replace(/```/g, '').trim();
        }

        const questions = JSON.parse(jsonText);

        const quiz = await Quiz.create({
            document: document._id,
            user: req.user._id,
            title: `Quiz: ${document.title}`,
            questions,
        });

        res.status(201).json({ success: true, data: quiz });
    } catch (error) {
        next(error);
    }
};

// @desc    Get quizzes for a document
// @route   GET /api/ai/quiz/:documentId
// @access  Private
export const getQuizzes = async (req, res, next) => {
    try {
        const quizzes = await Quiz.find({
            document: req.params.documentId,
            user: req.user._id,
        }).select('-questions');

        res.json({ success: true, data: quizzes });
    } catch (error) {
        next(error);
    }
};

// @desc    Get a single quiz
// @route   GET /api/ai/quiz/detail/:quizId
// @access  Private
export const getQuiz = async (req, res, next) => {
    try {
        const quiz = await Quiz.findOne({ _id: req.params.quizId, user: req.user._id });
        if (!quiz) {
            res.status(404);
            throw new Error('Quiz not found');
        }
        res.json({ success: true, data: quiz });
    } catch (error) {
        next(error);
    }
};

// @desc    Generate flashcards from document
// @route   POST /api/ai/flashcards/:documentId
// @access  Private
export const generateFlashcards = async (req, res, next) => {
    try {
        const { numCards = 10 } = req.body;
        const document = await Document.findOne({
            _id: req.params.documentId,
            user: req.user._id,
        });

        if (!document) {
            res.status(404);
            throw new Error('Document not found');
        }

        const ai = getAI();
        const prompt = `Based on the following document, generate exactly ${numCards} flashcards for studying. Return ONLY a valid JSON array with this structure, no markdown, no extra text:
[
  { "front": "Term or question on front of card", "back": "Definition or answer on back of card" }
]

DOCUMENT CONTENT:
${document.extractedText.substring(0, 20000)}`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.0-flash',
            contents: prompt,
        });

        let jsonText = (typeof response.text === 'function' ? response.text() : response.text).trim();

        if (jsonText.startsWith('```')) {
            jsonText = jsonText.replace(/```json?/g, '').replace(/```/g, '').trim();
        }

        const cards = JSON.parse(jsonText);

        const flashcard = await Flashcard.create({
            document: document._id,
            user: req.user._id,
            title: `Flashcards: ${document.title}`,
            cards,
        });

        res.status(201).json({ success: true, data: flashcard });
    } catch (error) {
        next(error);
    }
};

// @desc    Get flashcards for a document
// @route   GET /api/ai/flashcards/:documentId
// @access  Private
export const getFlashcards = async (req, res, next) => {
    try {
        const flashcards = await Flashcard.find({
            document: req.params.documentId,
            user: req.user._id,
        });

        res.json({ success: true, data: flashcards });
    } catch (error) {
        next(error);
    }
};
