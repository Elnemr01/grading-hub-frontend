import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/contextAPI/UserProvider'
import useTask from '../../hooks/useTask'
import SubmitSection from '@/features/submission/components/SubmitSection'

const formatDate = (value, locale) => {
    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return '—'

    return new Intl.DateTimeFormat(locale, {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(date)
}

const formatDateTime = (value, locale) => {
    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return '—'

    return new Intl.DateTimeFormat(locale, {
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
        return { labelKey: 'tasks.overdue', className: 'pill pill-danger' }
    }

    return { labelKey: 'tasks.open', className: 'pill' }
}

const TaskDetail = () => {
    const { t, i18n } = useTranslation()
    const { id } = useParams()
    const { gradingUser } = useAuth()
    const isAdmin = gradingUser?.role === 'admin'
    const locale = i18n.language === 'ar' ? 'ar-EG' : 'en-GB'

    const { task, isPending, isError, error, refetch } = useTask(id)

    const renderContent = () => {
        if (isPending) {
            return (
                <section className="panel">
                    <div className="state">
                        <span className="state-title">{t('tasks.loadingTask')}</span>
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
                        <span className="state-title">{t('tasks.loadTaskError')}</span>
                        <span className="state-message">
                            {error?.response?.data?.message ||
                                error?.message ||
                                t('common.somethingWentWrong')}
                        </span>
                        <button type="button" className="btn btn-primary" onClick={refetch}>
                            {t('common.tryAgain')}
                        </button>
                    </div>
                </section>
            )
        }

        const status = getStatus(task)

        return (
            <>
                <section className="panel p-4" aria-label={t('tasks.detailsLabel')}>
                    <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h2 className="cell-title">{task.title}</h2>
                            <span className={status.className}>{t(status.labelKey)}</span>
                        </div>

                        {isAdmin && (
                            <div className="row-actions">
                                <Link className="btn btn-ghost btn-sm" to={`/admin/edit/${task._id}`}>
                                    {t('tasks.editTask')}
                                </Link>
                                <Link
                                    className="btn btn-primary btn-sm"
                                    to={`/admin/tasks/${task._id}/submissions`}
                                    state={{taskId: task._id}}
                                >
                                    {t('tasks.viewSubmissions')}
                                </Link>
                            </div>
                        )}
                    </header>

                    <div className="grid gap-4">
                        <div>
                            <h3 className="form-label">{t('tasks.description')}</h3>
                            <p className="cell-desc whitespace-pre-line">{task.description}</p>
                        </div>

                        <div className="form-row">
                            <div>
                                <h3 className="form-label">{t('tasks.deadline')}</h3>
                                <p className="cell-muted cell-nowrap">{formatDateTime(task.deadline, locale)}</p>
                            </div>
                            <div>
                                <h3 className="form-label">{t('tasks.maxGrade')}</h3>
                                <p className="cell-muted">{task.maxGrade}</p>
                            </div>
                            <div>
                                <h3 className="form-label">{t('tasks.created')}</h3>
                                <p className="cell-muted cell-nowrap">{formatDate(task.createdAt, locale)}</p>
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
                            {t('common.backToTasks')}
                        </Link>
                        <h1 className="page-title">{t('tasks.details')}</h1>
                        <p className="page-subtitle">
                            {t('tasks.detailsSubtitle')}
                        </p>
                    </div>
                </header>

                {renderContent()}
            </div>
        </main>
    )
}

export default TaskDetail
