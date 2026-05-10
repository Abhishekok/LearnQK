import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    title: {
        type: String,
        required: true,
        trim: true,
    },
    originalName: {
        type: String,
        required: true,
    },
    filePath: {
        type: String,
        required: true,
    },
    fileSize: {
        type: Number,
    },
    extractedText: {
        type: String,
        default: '',
    },
    pageCount: {
        type: Number,
        default: 0,
    },
}, { timestamps: true });

const Document = mongoose.model('Document', documentSchema);
export default Document;
