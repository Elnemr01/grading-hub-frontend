import { useState } from 'react'
import { useFormik } from 'formik'
import { Link, useParams, useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import useTask from '@/features/tasks/hooks/useTask'
import useTaskSubmissions from '../../hooks/useTaskSubmissions'
import useGradeSubmission from '../../hooks/useGradeSubmission'
import {
    buildGradeSchema,
    toGradeValues,
} from '../../constants/submissionSchemas'

const SKELETON_ROWS = [0, 1, 2, 3, 4]

const isDeadlinePassed = (value) => {
    if (!value) return false
    const deadline = new Date(value)
    return !Number.isNaN(deadline.getTime()) && deadline < new Date()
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

const GradeForm = ({ submission, task, onClose }) => {
    const { t } = useTranslation()
    const { grade: gradeSubmission, isPending } = useGradeSubmission()

    const formik = useFormik({
        enableReinitialize: true,
        initialValues: toGradeValues(submission),
        validationSchema: buildGradeSchema(task?.maxGrade),
        onSubmit: (values) => {
            gradeSubmission(
                {
                    id: submission._id,
                    taskId: task?._id,
                    grade: Number(values.grade),
                    feedback: values.feedback.trim(),
                },
                { onSuccess: onClose }
            )
        },
    })

    const fieldClass = (name) =>
        `form-input ${formik.touched[name] && formik.errors[name] ? 'form-input-invalid' : ''}`

    const showError = (name) =>
        formik.touched[name] && formik.errors[name] ? (
            <span className="form-error">{formik.errors[name]}</span>
        ) : null

    return (
        <form className="auth-form mt-3" onSubmit={formik.handleSubmit} noValidate>
            <div className="form-row">
                <div className="form-group">
                    <label className="form-label" htmlFor={`grade-${submission._id}`}>
                        {t('submissions.gradeRange', { max: task?.maxGrade ?? '—' })}
                    </label>
                    <input
                        id={`grade-${submission._id}`}
                        name="grade"
                        type="number"
                        min={0}
                        max={task?.maxGrade}
                        step={1}
                        className={fieldClass('grade')}
                        placeholder={t('submissions.placeholders.grade')}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        value={formik.values.grade}
                        disabled={isPending}
                    />
                    {showError('grade')}
                </div>
            </div>

            <div className="form-group">
                <label className="form-label" htmlFor={`feedback-${submission._id}`}>
                    {t('submissions.feedback')}
                </label>
                <textarea
                    id={`feedback-${submission._id}`}
                    name="feedback"
                    className={`form-textarea ${formik.touched.feedback && formik.errors.feedback ? 'form-textarea-invalid' : ''}`}
                    rows={3}
                    placeholder={t('submissions.placeholders.feedback')}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.feedback}
                    disabled={isPending}
                />
                {showError('feedback')}
            </div>

            <div className="form-actions">
                <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={onClose}
                    disabled={isPending}
                >
                    {t('common.cancel')}
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={isPending}>
                    {isPending ? t('submissions.saving') : t('submissions.saveGrade')}
                </button>
            </div>
        </form>
    )
}

const TaskSubmissions = () => {
    const { t, i18n } = useTranslation()
    const { id : taskId } = useParams()
    const locale = i18n.language === 'ar' ? 'ar-EG' : 'en-GB'
    const [searchParams, setSearchParams] = useSearchParams()
    const rawPage = Number(searchParams.get('page'))
    const page = Number.isFinite(rawPage) && rawPage > 1 ? Math.floor(rawPage) : 1

    const { task, isPending: isTaskLoading } = useTask(taskId)
    const {
        submissions,
        hasNext,
        isPending,
        isError,
        error,
        refetch,
        isPlaceholderData,
    } = useTaskSubmissions(taskId, page)

    const [gradingId, setGradingId] = useState(null)

    const canGrade = isDeadlinePassed(task?.deadline)

    const goToPage = (nextPage) => {
        setGradingId(null)
        setSearchParams(nextPage > 1 ? { page: String(nextPage) } : {})
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const renderActions = (submission) => {
        if (gradingId === submission._id) {
            return (
                <div className="cell-muted">
                    {canGrade ? (
                        <GradeForm
                            submission={submission}
                            task={task}
                            onClose={() => setGradingId(null)}
                        />
                    ) : (
                        <span>
                            {t('submissions.gradingOpensAfter', {
                                date: formatDateTime(task?.deadline, locale),
                            })}
                        </span>
                    )}
                </div>
            )
        }

        return (
            <div className="row-actions">
                <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={!canGrade || isPlaceholderData}
                    title={canGrade ? undefined : t('submissions.gradingOpensAfterTitle')}
                    onClick={() => setGradingId(submission._id)}
                >
                    {submission.status === 'graded'
                        ? t('submissions.editGrade')
                        : t('submissions.gradeAction')}
                </button>
            </div>
        )
    }

    const renderBody = () => {
        if (isPending || isTaskLoading) {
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
                                        <div className="skeleton-bar w-24" />
                                    </td>
                                    <td>
                                        <div className="skeleton-bar w-16" />
                                    </td>
                                    <td>
                                        <div className="skeleton-bar ml-auto w-24" />
                                    </td>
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
                    <span className="state-title">{t('submissions.loadSubmissionsError')}</span>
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

        if (submissions.length === 0) {
            return (
                <div className="state">
                    <span className="state-title">{t('submissions.noSubmissions')}</span>
                    <span className="state-message">
                        {t('submissions.noSubmissionsHint')}
                    </span>
                </div>
            )
        }

        return (
            <div className="table-wrap">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th scope="col">{t('submissions.student')}</th>
                            <th scope="col">{t('submissions.file')}</th>
                            <th scope="col">{t('submissions.submitted')}</th>
                            <th scope="col">{t('submissions.grade')}</th>
                            <th scope="col">{t('submissions.feedback')}</th>
                            <th scope="col">
                                <span className="sr-only">{t('common.actions')}</span>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {submissions.map((submission) => {
                            const student =
                                typeof submission.student === 'object' ? submission.student : null
                            const statusLabel =
                                submission.status === 'graded'
                                    ? t('submissions.graded')
                                    : t('submissions.submitted')
                            const statusClass =
                                submission.status === 'graded' ? 'pill' : 'pill pill-danger'

                            return (
                                <tr
                                    key={submission._id}
                                    className={isPlaceholderData ? 'is-loading' : undefined}
                                >
                                    <td>
                                        <div className="cell-title">
                                            {student?.name || t('submissions.unknownStudent')}
                                        </div>
                                        <div className="cell-desc">
                                            {student?.email || '—'}
                                            {student?.studentId ? ` · ${student.studentId}` : ''}
                                        </div>
                                    </td>
                                    <td>
                                        <a
                                            className="btn btn-ghost btn-sm"
                                            href={submission.fileUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            {t('submissions.viewPdf')}
                                        </a>
                                    </td>
                                    <td className="cell-muted cell-nowrap">
                                        {formatDateTime(submission.submittedAt, locale)}
                                    </td>
                                    <td>
                                        <div className="flex items-center gap-2">
                                            <strong>
                                                {submission.grade ?? '—'}
                                                {submission.grade != null && task?.maxGrade
                                                    ? ` / ${task.maxGrade}`
                                                    : ''}
                                            </strong>
                                            <span className={statusClass}>{statusLabel}</span>
                                        </div>
                                    </td>
                                    <td className="cell-desc">
                                        {submission.feedback || '—'}
                                    </td>
                                    <td>{renderActions(submission)}</td>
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
                        <Link className="back-link" to="/admin">
                            {t('common.backToTasks')}
                        </Link>
                        <h1 className="page-title">
                            {isTaskLoading
                                ? t('submissions.loadingSubmissions')
                                : t('submissions.pageTitle', { title: task?.title ?? '' })}
                        </h1>
                        <p className="page-subtitle">
                            {t('submissions.pageSubtitle')}
                        </p>
                    </div>

                    {task && (
                        <Link
                            className="btn btn-ghost"
                            to={`/admin/tasks/${task._id}`}
                        >
                            {t('submissions.viewTask')}
                        </Link>
                    )}
                </header>

                <section className="panel" aria-label={t('submissions.submissions')}>
                    {renderBody()}

                    {!isPending && !isError && submissions.length > 0 && (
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

export default TaskSubmissions
