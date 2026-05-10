import express from 'express';
import {
    chatWithDocument,
    getChatHistory,
    generateQuiz,
    getQuizzes,
    getQuiz,
    generateFlashcards,
    getFlashcards,
} from '../controllers/aiController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/chat/:documentId', chatWithDocument);
router.get('/chat/:documentId', getChatHistory);

router.post('/quiz/:documentId', generateQuiz);
router.get('/quiz/:documentId', getQuizzes);
router.get('/quiz/detail/:quizId', getQuiz);

router.post('/flashcards/:documentId', generateFlashcards);
router.get('/flashcards/:documentId', getFlashcards);

export default router;
