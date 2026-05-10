import React from 'react'
import { Navigate, Outlet } from 'react-router-dom';
import AppLayout from '../layout/AppLayout';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = () => {
    const { user, loading } = useAuth();
    
    if(loading){
        return <div> Loading.... </div>
    }

    return user ? (
        <AppLayout>
            <Outlet />
        </AppLayout>

    ): (
        <Navigate to="/login" replace />
    );
};

export default ProtectedRoute;