import mongoose from 'mongoose';

const flashcardItemSchema = new mongoose.Schema({
    front: { type: String, required: true },
    back: { type: String, required: true },
});

const flashcardSchema = new mongoose.Schema({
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
        default: 'AI Generated Flashcards',
    },
    cards: [flashcardItemSchema],
}, { timestamps: true });

const Flashcard = mongoose.model('Flashcard', flashcardSchema);
export default Flashcard;
