  import React from 'react'
  import {BrowserRouter as Router, Routes, Route, Navigate} from "react-router-dom"
  import RegisterPage from "../src/pages/Auth/RegisterPage"
  import NotFoundPage from "../src/pages/NotFoundPage"
  import LoginPage from "../src/pages/Auth/LoginPage"
import DashboardPage from './pages/Dashboard/DashboardPage'
import DocumentListPage from './pages/Documents/DocumentListPage'
import DocumentDetailPage from './pages/Documents/DocumentDetailPage'
import Flashcardpage from './pages/FlashCards/Flashcardpage'
import FlashcardListPage from './pages/FlashCards/FlashcardListPage'
import QuizTakePage from './pages/Quizzes/QuizTakePage'
import QuizResultPage from './pages/Quizzes/QuizResultPage'
import ProfilePage from './pages/Profile/ProfilePage'
import ProtectedRoute from './components/auth/ProtectedRoute'
import { useAuth } from './context/AuthContext'

  const App = () => {
    const { user, loading } = useAuth();
    const isAuthenticated = !!user;

    if(loading){
      return(
        <div className='flex items-center justify-center h-screen bg-black text-white'>
          <p>Loading Learner...</p>
        </div>

      );

    }


    return (
      <Router>
        <Routes>
      

        <Route path='/' element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />} />
        <Route path='/login' element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        
        <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/documents" element={<DocumentListPage />} />
        <Route path="/documents/:id" element={<DocumentDetailPage />} />
        <Route path="/flashcards" element={<FlashcardListPage />} />
        <Route path="/documents/:id/flashcards" element={<Flashcardpage />} />
        <Route path="/quizzes/:quizId" element={<QuizTakePage />} />
        <Route path="/quizzes/:quizId/results" element={<QuizResultPage />} />
        <Route path="/profile" element={<ProfilePage />} />





        </Route>
        
        
        
        
        
        
        
        <Route path='*' element={<NotFoundPage />} />   







        </Routes>





      </Router>
    )
  }

  export default App