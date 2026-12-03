import TaskSubmissions from '@/features/submission/pages/submissions/TaskSubmissions'
import AddTask from '@/features/tasks/pages/tasks/AddTask'
import TaskDetail from '@/features/tasks/pages/tasks/TaskDetail'
import Tasks from '@/features/tasks/pages/tasks/Tasks'
import AdminProtected from '@/protectedRoutes/AdminProtected'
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
        <Route path="tasks/:id" element={<TaskDetail />} />
        <Route path="tasks/:id/submissions" element={<TaskSubmissions />} />
    </>
)