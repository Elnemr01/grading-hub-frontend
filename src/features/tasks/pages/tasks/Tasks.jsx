import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useAuth } from '@/contextAPI/UserProvider'
import useTasks from '../../hooks/useTasks'
import useDeleteTask from '../../hooks/useDeleteTask'

const SKELETON_ROWS = [0, 1, 2, 3, 4]

const formatDate = (value) => {
    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return '—'

    return new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(date)
}

const getStatus = (task) => {
    if (task.isDeleted) return { label: 'Deleted', className: 'pill pill-danger' }

    const deadline = new Date(task.deadline)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (!Number.isNaN(deadline.getTime()) && deadline < today) {
        return { label: 'Overdue', className: 'pill pill-danger' }
    }

    return { label: 'Open', className: 'pill' }
}

const Tasks = () => {
    const { gradingUser } = useAuth()
    const isAdmin = gradingUser?.role === 'admin'

    const [searchParams, setSearchParams] = useSearchParams()
    const rawPage = Number(searchParams.get('page'))
    const page = Number.isFinite(rawPage) && rawPage > 1 ? Math.floor(rawPage) : 1

    const {
        tasks,
        hasNext,
        isPending,
        isError,
        error,
        refetch,
        isPlaceholderData,
    } = useTasks(page)

    const { deleteTask, isPending: isDeleting } = useDeleteTask()
    const [confirmId, setConfirmId] = useState(null)

    const goToPage = (nextPage) => {
        setConfirmId(null)
        setSearchParams(nextPage > 1 ? { page: String(nextPage) } : {})
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const renderActions = (task) => {
        if (confirmId === task._id) {
            return (
                <div className="row-actions">
                    <span className="cell-muted">Delete this task?</span>
                    <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled={isDeleting}
                        onClick={() =>
                            deleteTask(task._id, { onSettled: () => setConfirmId(null) })
                        }
                    >
                        {isDeleting ? 'Deleting…' : 'Confirm'}
                    </button>
                    <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        disabled={isDeleting}
                        onClick={() => setConfirmId(null)}
                    >
                        Cancel
                    </button>
                </div>
            )
        }

        return (
            <div className="row-actions">
                <Link className="btn btn-ghost btn-sm" to={`/admin/edit/${task._id}`}>
                    Edit
                </Link>
                <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setConfirmId(task._id)}
                    disabled={isDeleting}
                >
                    Delete
                </button>
            </div>
        )
    }

    const renderBody = () => {
        if (isPending) {
            return (
                <div className="table-wrap">
                    <table className="data-table" aria-hidden="true">
                        <tbody>
                            {SKELETON_ROWS.map((row) => (
                                <tr key={row}>
                                    <td>
                                        <div className="skeleton-bar w-1/2" />
                                        <div className="skeleton-bar mt-2 w-3/4" />
                                    </td>
                                    <td>
                                        <div className="skeleton-bar w-20" />
                                    </td>
                                    <td>
                                        <div className="skeleton-bar w-12" />
                                    </td>
                                    <td>
                                        <div className="skeleton-bar w-16" />
                                    </td>
                                    {isAdmin && (
                                        <td>
                                            <div className="skeleton-bar ml-auto w-24" />
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )
        }

        if (isError) {
            return (
                <div className="state">
                    <span className="state-title">Could not load tasks</span>
                    <span className="state-message">
                        {error?.response?.data?.message ||
                            error?.message ||
                            'Something went wrong, please try again.'}
                    </span>
                    <button type="button" className="btn btn-primary" onClick={refetch}>
                        Try again
                    </button>
                </div>
            )
        }

        if (tasks.length === 0) {
            return (
                <div className="state">
                    <span className="state-title">No tasks here yet</span>
                    <span className="state-message">
                        {isAdmin
                            ? 'Create your first task to share it with students.'
                            : 'There are no tasks on this page. Check back soon.'}
                    </span>
                    {isAdmin && (
                        <Link className="btn btn-primary" to="/admin/add">
                            Add task
                        </Link>
                    )}
                </div>
            )
        }

        return (
            <div className="table-wrap">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th scope="col">Task</th>
                            <th scope="col">Deadline</th>
                            <th scope="col">Max grade</th>
                            <th scope="col">Status</th>
                            {isAdmin && (
                                <th scope="col">
                                    <span className="sr-only">Actions</span>
                                </th>
                            )}
                        </tr>
                    </thead>
                    <tbody>
                        {tasks.map((task) => {
                            const status = getStatus(task)

                            return (
                                <tr key={task._id} className={isPlaceholderData ? 'is-loading' : undefined}>
                                    <td>
                                        <Link
                                            className="cell-title hover:underline"
                                            to={`${isAdmin ? '/admin' : '/student'}/tasks/${task._id}`}
                                        >
                                            {task.title}
                                        </Link>
                                        <div className="cell-desc">{task.description}</div>
                                    </td>
                                    <td className="cell-muted cell-nowrap">
                                        {formatDate(task.deadline)}
                                    </td>
                                    <td>{task.maxGrade}</td>
                                    <td>
                                        <span className={status.className}>{status.label}</span>
                                    </td>
                                    {isAdmin && <td>{renderActions(task)}</td>}
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        )
    }

    return (
        <main className="page">
            <div className="page-inner container">
                <header className="page-header">
                    <div className="page-heading">
                        <h1 className="page-title">Tasks</h1>
                        <p className="page-subtitle">
                            {isAdmin
                                ? 'Create, edit and track every assignment.'
                                : 'All your assignments in one place.'}
                        </p>
                    </div>

                    {isAdmin && (
                        <Link className="btn btn-primary" to="/admin/add">
                            Add task
                        </Link>
                    )}
                </header>

                <section className="panel" aria-label="Tasks list">
                    {renderBody()}

                    {!isPending && !isError && tasks.length > 0 && (
                        <div className="pagination">
                            <span className="pagination-info">
                                Page {page}
                                {isPlaceholderData ? ' · loading…' : ''}
                            </span>

                            <div className="pagination-actions">
                                <button
                                    type="button"
                                    className="page-btn"
                                    onClick={() => goToPage(page - 1)}
                                    disabled={page === 1 || isPlaceholderData}
                                >
                                    Previous
                                </button>

                                <span className="page-btn page-btn-active" aria-current="page">
                                    {page}
                                </span>

                                <button
                                    type="button"
                                    className="page-btn"
                                    onClick={() => goToPage(page + 1)}
                                    disabled={!hasNext || isPlaceholderData}
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </main>
    )
}

export default Tasks
