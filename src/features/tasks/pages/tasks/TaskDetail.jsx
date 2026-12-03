import { Link, useParams } from 'react-router'
import { useAuth } from '@/contextAPI/UserProvider'
import useTask from '../../hooks/useTask'
import SubmitSection from '@/features/submission/components/SubmitSection'

const formatDate = (value) => {
    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return '—'

    return new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(date)
}

const formatDateTime = (value) => {
    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return '—'

    return new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date)
}

const getStatus = (task) => {
    const deadline = new Date(task.deadline)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (!Number.isNaN(deadline.getTime()) && deadline < today) {
        return { label: 'Overdue', className: 'pill pill-danger' }
    }

    return { label: 'Open', className: 'pill' }
}

const TaskDetail = () => {
    const { id } = useParams()
    const { gradingUser } = useAuth()
    const isAdmin = gradingUser?.role === 'admin'

    const { task, isPending, isError, error, refetch } = useTask(id)

    const renderContent = () => {
        if (isPending) {
            return (
                <section className="panel">
                    <div className="state">
                        <span className="state-title">Loading task…</span>
                        <div className="skeleton-bar mt-2 w-3/4" />
                        <div className="skeleton-bar mt-2 w-1/2" />
                    </div>
                </section>
            )
        }

        if (isError) {
            return (
                <section className="panel">
                    <div className="state">
                        <span className="state-title">Could not load this task</span>
                        <span className="state-message">
                            {error?.response?.data?.message ||
                                error?.message ||
                                'Something went wrong, please try again.'}
                        </span>
                        <button type="button" className="btn btn-primary" onClick={refetch}>
                            Try again
                        </button>
                    </div>
                </section>
            )
        }

        const status = getStatus(task)

        return (
            <>
                <section className="panel p-4" aria-label="Task details">
                    <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h2 className="cell-title">{task.title}</h2>
                            <span className={status.className}>{status.label}</span>
                        </div>

                        {isAdmin && (
                            <div className="row-actions">
                                <Link className="btn btn-ghost btn-sm" to={`/admin/edit/${task._id}`}>
                                    Edit task
                                </Link>
                                <Link
                                    className="btn btn-primary btn-sm"
                                    to={`/admin/tasks/${task._id}/submissions`}
                                    state={{taskId: task._id}}
                                >
                                    View submissions
                                </Link>
                            </div>
                        )}
                    </header>

                    <div className="grid gap-4">
                        <div>
                            <h3 className="form-label">Description</h3>
                            <p className="cell-desc whitespace-pre-line">{task.description}</p>
                        </div>

                        <div className="form-row">
                            <div>
                                <h3 className="form-label">Deadline</h3>
                                <p className="cell-muted cell-nowrap">{formatDateTime(task.deadline)}</p>
                            </div>
                            <div>
                                <h3 className="form-label">Max grade</h3>
                                <p className="cell-muted">{task.maxGrade}</p>
                            </div>
                            <div>
                                <h3 className="form-label">Created</h3>
                                <p className="cell-muted cell-nowrap">{formatDate(task.createdAt)}</p>
                            </div>
                        </div>
                    </div>
                </section>

                {!isAdmin && <SubmitSection taskId={task._id} task={task} />}
            </>
        )
    }

    return (
        <main className="page ">
            <div className="page-inner container">
                <header className="page-header">
                    <div className="page-heading">
                        <Link className="back-link" to={isAdmin ? '/admin' : '/student'}>
                            ← Back to tasks
                        </Link>
                        <h1 className="page-title">Task details</h1>
                        <p className="page-subtitle">
                            Everything you need to know about this assignment.
                        </p>
                    </div>
                </header>

                {renderContent()}
            </div>
        </main>
    )
}

export default TaskDetail
