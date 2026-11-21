import React from 'react'
import { Navigate } from 'react-router'

const ProtectedRoute = ({ children }) => {
    
    const user = JSON.parse(localStorage.getItem('gradingUser'))

    if (!user) {
        return <Navigate to="/login" replace={true} />
    }

    if (user && user.role === 'admin') {
        return <Navigate to="/admin" replace={true} />
    }


    return (
        children
    )
}

export default ProtectedRoute