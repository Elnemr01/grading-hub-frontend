import Login from '@/features/auth/pages/Login'
import Register from '@/features/auth/pages/Register'
import InverseProtected from '@/protectedRoutes/InverseProtected'
import React from 'react'
import { Navigate, Outlet, Route } from 'react-router'

const UserLayout = () => {
    return (
        <InverseProtected>
            <Outlet/>
        </InverseProtected>
    )
}

export default UserLayout


export const UserRoutes=(
    <>
        <Route index element={<Navigate to="/login" replace />} />
        <Route path='login' element={<Login />} />
        <Route path="/register" element={<Register />} />
    </>
)