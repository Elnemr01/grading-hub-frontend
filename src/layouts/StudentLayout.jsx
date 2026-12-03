import TaskDetail from '@/features/tasks/pages/tasks/TaskDetail'
import Tasks from '@/features/tasks/pages/tasks/Tasks'
import ProtectedRoute from '@/protectedRoutes/ProtectedRoute'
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
        <Route path="tasks/:id" element={<TaskDetail />} />
    </>
)