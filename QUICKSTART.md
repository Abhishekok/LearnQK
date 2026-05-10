# AI-Powered Learning Assistant: Setup Guide

## 1. Credentials
Update `backend/.env` with:
- `MONGODB_URI`: Your MongoDB Atlas connection string.
- `GEMINI_API_KEY`: Your key from Google AI Studio.

## 2. Install Dependencies
Run these commands in separate terminals:
- **Backend**: `cd backend && npm install`
- **Frontend**: `cd frontend/vite-project && npm install`

## 3. Launch
- **Backend**: `node server.js` (in the `backend` folder)
- **Frontend**: `npm run dev` (in the `frontend/vite-project` folder)

## 4. Access
Visit **http://localhost:5173** to start learning!
