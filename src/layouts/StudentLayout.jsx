import Tasks from '@/features/tasks/pages/tasks/Tasks'
import ProtectedRoute from '@/protectedRoutes/ProtectedRoute'
import React from 'react'
import { Outlet, Route } from 'react-router'

const StudentLayout = () => {
    return (
        <ProtectedRoute>
            <Outlet />
        </ProtectedRoute>
    )
}

export default StudentLayout

export const StudentRoutes = (
    <>
        <Route index element={<Tasks />}/>
    </>
)