import AddTask from '@/features/tasks/pages/tasks/AddTask'
import AdminProtected from '@/protectedRoutes/AdminProtected'
import React from 'react'
import { Outlet, Route } from 'react-router'

const AdminLayout = () => {
    return (
        <AdminProtected>
            <Outlet/>
        </AdminProtected>
    )
}

export default AdminLayout

export const AdminRoutes = (
    <>
        <Route index element={<AddTask />} />
    </>
)