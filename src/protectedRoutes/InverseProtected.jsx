import React from 'react'
import { Navigate } from 'react-router'

const InverseProtected = ({children}) => {
    
    const user = JSON.parse(localStorage.getItem('gradingUser'))
    
    if (user && user.role === 'admin') {
        return <Navigate to="/admin" replace={true} />
    }


    if (user && user.role === 'student') {
        return <Navigate to="/student" replace={true} />
    }


    return (
        children
    )
}

export default InverseProtected