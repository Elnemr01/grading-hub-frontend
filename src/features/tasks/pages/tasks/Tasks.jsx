import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/contextAPI/UserProvider'
import useTasks from '../../hooks/useTasks'
import useDeleteTask from '../../hooks/useDeleteTask'
import { Eye } from 'lucide-react'

const SKELETON_ROWS = [0, 1, 2, 3, 4]

const formatDate = (value, locale) => {
    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return '—'

    return new Intl.DateTimeFormat(locale, {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(date)
}

const getStatus = (task) => {
    if (task.isDeleted) return { labelKey: 'tasks.deleted', className: 'pill pill-danger' }

    const deadline = new Date(task.deadline)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (!Number.isNaN(deadline.getTime()) && deadline < today) {
        return { labelKey: 'tasks.overdue', className: 'pill pill-danger' }
    }

    return { labelKey: 'tasks.open', className: 'pill' }
}

const Tasks = () => {
    const { t, i18n } = useTranslation()
    const { gradingUser } = useAuth()
    const isAdmin = gradingUser?.role === 'admin'
    const locale = i18n.language === 'ar' ? 'ar-EG' : 'en-GB'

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
                <div className="row-actions flex items-center justify-center gap-4 ">
                    <span className="cell-muted">{t('tasks.deleteConfirm')}</span>
                    <button
                        type="button"
                        className="btn btn-danger btn-sm "
                        disabled={isDeleting}
                        onClick={() =>
                            deleteTask(task._id, { onSettled: () => setConfirmId(null) })
                        }
                    >
                        {isDeleting ? t('tasks.deleting') : t('common.confirm')}
                    </button>
                    <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        disabled={isDeleting}
                        onClick={() => setConfirmId(null)}
                    >
                        {t('common.cancel')}
                    </button>
                </div>
            )
        }

        return (
            <div className="row-actions">
                <Link className="btn btn-ghost btn-sm" to={`/admin/edit/${task._id}`}>
                    {t('common.edit')}
                </Link>
                <button
                    type="button"
                    className="btn btn-ghost btn-sm bg-red-500 text-white hover:border-transparent"
                    onClick={() => setConfirmId(task._id)}
                    disabled={isDeleting}
                >
                    {t('common.delete')}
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
                    <span className="state-title">{t('tasks.loadError')}</span>
                    <span className="state-message">
                        {error?.response?.data?.message ||
                            error?.message ||
                            t('common.somethingWentWrong')}
                    </span>
                    <button type="button" className="btn btn-primary" onClick={refetch}>
                        {t('common.tryAgain')}
                    </button>
                </div>
            )
        }

        if (tasks.length === 0) {
            return (
                <div className="state">
                    <span className="state-title">{t('tasks.noTasks')}</span>
                    <span className="state-message">
                        {isAdmin ? t('tasks.noTasksHint') : t('tasks.noTasksPage')}
                    </span>
                    {isAdmin && (
                        <Link className="btn btn-primary" to="/admin/add">
                            {t('tasks.addTask')}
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
                            <th scope="col">{t('tasks.task')}</th>
                            <th scope="col">{t('tasks.deadline')}</th>
                            <th scope="col">{t('tasks.maxGrade')}</th>
                            <th scope="col">{t('tasks.status')}</th>
                            <th scope="col">{t('tasks.procedures')}</th>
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
                                        {/* <div className="cell-desc">{task.description}</div> */}
                                    </td>
                                    <td className="cell-muted cell-nowrap">
                                        {formatDate(task.deadline, locale)}
                                    </td>
                                    <td>{task.maxGrade}</td>
                                    <td>
                                        <span className={status.className}>{t(status.labelKey)}</span>
                                    </td>
                                    {!isAdmin && <td className="flex justify-center items-center gap-2">
                                        <Link
                                        className=""
                                        to={`${isAdmin ? '/admin' : '/student'}/tasks/${task._id}`}
                                        >
                                            <Eye size={20} className='text-brand'/>
                                    </Link>
                                    </td>}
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
                        <h1 className="page-title">{t('tasks.title')}</h1>
                        <p className="page-subtitle">
                            {isAdmin ? t('tasks.subtitleAdmin') : t('tasks.subtitleStudent')}
                        </p>
                    </div>

                    {isAdmin && (
                        <Link className="btn btn-primary" to="/admin/add">
                            {t('tasks.addTask')}
                        </Link>
                    )}
                </header>

                <section className="panel" aria-label={t('tasks.listLabel')}>
                    {renderBody()}

                    {!isPending && !isError && tasks.length > 0 && (
                        <div className="pagination">
                            <span className="pagination-info">
                                {t('common.pageLabel', { page })}
                                {isPlaceholderData ? t('common.loadingDots') : ''}
                            </span>

                            <div className="pagination-actions">
                                <button
                                    type="button"
                                    className="page-btn"
                                    onClick={() => goToPage(page - 1)}
                                    disabled={page === 1 || isPlaceholderData}
                                >
                                    {t('common.previous')}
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
                                    {t('common.next')}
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
