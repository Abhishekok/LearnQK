import express from 'express';
import { uploadDocument, getDocuments, getDocument, deleteDocument } from '../controllers/documentController.js';
import protect from '../middleware/authMiddleware.js';
import upload from '../config/multer.js';

const router = express.Router();

router.use(protect);

router.post('/', upload.single('document'), uploadDocument);
router.get('/', getDocuments);
router.get('/:id', getDocument);
router.delete('/:id', deleteDocument);

export default router;
