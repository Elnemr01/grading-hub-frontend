import AddTask from '@/features/tasks/pages/tasks/AddTask'
import Tasks from '@/features/tasks/pages/tasks/Tasks'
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
        <Route index element={<Tasks />} />
        <Route path="add" element={<AddTask />} />
        <Route path="edit/:id" element={<AddTask />} />
    </>
)