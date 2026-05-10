import path from 'path';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdfModule = require('pdf-parse');
const PDFParse = pdfModule.PDFParse;

import { cloudinary, storage as cloudinaryStorage } from '../config/cloudinary.js';
import Document from '../models/Document.js';

// @desc    Upload a document
// @route   POST /api/documents
// @access  Private
export const uploadDocument = async (req, res, next) => {
    let parser = null;
    try {
        if (!req.file) {
            res.status(400);
            throw new Error('No file uploaded');
        }

        const { title } = req.body;
        const buffer = req.file.buffer;
        const originalName = req.file.originalname;
        const fileSize = req.file.size;

        console.log(`--- Processing Upload: ${originalName} ---`);

        // 1. Extract text from PDF using the buffer
        parser = new PDFParse({ data: buffer });
        const pdfData = await parser.getText();
        const extractedText = pdfData.text;
        const pageCount = pdfData.total;
        
        console.log(`Extracted: ${extractedText.length} characters, ${pageCount} pages.`);

        // 2. Upload to Cloudinary using upload_stream
        const uploadToCloudinary = () => {
            return new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    {
                        folder: 'learner_docs',
                        resource_type: 'raw',
                        public_id: `doc_${Date.now()}_${path.parse(originalName).name}`,
                    },
                    (error, result) => {
                        if (error) reject(error);
                        else resolve(result);
                    }
                );
                stream.end(buffer);
            });
        };

        console.log('Uploading to Cloudinary...');
        const cloudinaryResult = await uploadToCloudinary();
        console.log('Cloudinary Upload Success:', cloudinaryResult.secure_url);

        // 3. Save to MongoDB
        const document = await Document.create({
            user: req.user._id,
            title: title || path.parse(originalName).name,
            originalName,
            filePath: cloudinaryResult.secure_url, // Now storing the Cloudinary URL
            fileSize,
            extractedText,
            pageCount,
        });

        res.status(201).json({
            success: true,
            data: document,
        });
    } catch (error) {
        console.error('Upload Process Failed:', error);
        next(error);
    } finally {
        if (parser) {
            await parser.destroy();
        }
    }
};

// @desc    Get all documents for a user
export const getDocuments = async (req, res, next) => {
    try {
        if (!req.user) {
            res.status(401);
            throw new Error('Not authorized, user not found');
        }
        const documents = await Document.find({ user: req.user._id })

            .select('-extractedText')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: documents.length,
            data: documents,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get a single document
export const getDocument = async (req, res, next) => {
    try {
        const document = await Document.findOne({
            _id: req.params.id,
            user: req.user._id,
        });

        if (!document) {
            res.status(404);
            throw new Error('Document not found');
        }

        res.json({
            success: true,
            data: document,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a document
export const deleteDocument = async (req, res, next) => {
    try {
        const document = await Document.findOne({
            _id: req.params.id,
            user: req.user._id,
        });

        if (!document) {
            res.status(404);
            throw new Error('Document not found');
        }

        // Note: In a full implementation, you would also delete the file from Cloudinary here
        // await cloudinary.uploader.destroy(document.publicId);

        await document.deleteOne();
        res.json({ success: true, message: 'Document removed' });
    } catch (error) {
        next(error);
    }
};
