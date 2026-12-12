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

const SKELETON_CARDS = [0, 1, 2]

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

const GradeForm = ({ submission, task, disabled, onClose }) => {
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

    const isBusy = isPending || disabled

    const fieldClass = (name) =>
        `form-input ${formik.touched[name] && formik.errors[name] ? 'form-input-invalid' : ''}`

    const showError = (name) =>
        formik.touched[name] && formik.errors[name] ? (
            <span className="form-error">{formik.errors[name]}</span>
        ) : null

    return (
        <form className="auth-form" onSubmit={formik.handleSubmit} noValidate>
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
                    disabled={isBusy}
                />
                {showError('grade')}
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
                    disabled={isBusy}
                />
                {showError('feedback')}
            </div>

            <div className="form-actions">
                {onClose && (
                    <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={onClose}
                        disabled={isBusy}
                    >
                        {t('common.cancel')}
                    </button>
                )}
                <button
                    type="submit"
                    className="btn btn-primary btn-sm"
                    disabled={isBusy || !formik.dirty}
                >
                    {isPending
                        ? t('submissions.saving')
                        : submission.status === 'graded'
                          ? t('submissions.editGrade')
                          : t('submissions.saveGrade')}
                </button>
            </div>
        </form>
    )
}

const InfoItem = ({ label, children }) => (
    <div className="flex flex-col gap-1">
        <span className="cell-desc">{label}</span>
        <div className="cell-title">{children}</div>
    </div>
)

const SubmissionCard = ({ submission, task, canGrade, locale, isPlaceholderData }) => {
    const { t } = useTranslation()
    const [isEditing, setIsEditing] = useState(false)

    const student = typeof submission.student === 'object' ? submission.student : null
    const isGraded = submission.status === 'graded'
    const showForm = !isGraded || isEditing
    const statusLabel = isGraded ? t('submissions.graded') : t('submissions.submitted')
    const statusClass = isGraded ? 'pill' : 'pill pill-danger'

    return (
        <article
            className={`panel flex flex-col gap-4 p-5 ${isPlaceholderData ? 'is-loading' : ''}`}
        >
            {/* Header: student + status */}
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <div className="cell-title">
                        {student?.name || t('submissions.unknownStudent')}
                    </div>
                    <div className="cell-desc">
                        {student?.email || '—'}
                        {student?.studentId ? ` · ${student.studentId}` : ''}
                    </div>
                </div>
                <span className={statusClass}>{statusLabel}</span>
            </div>

            {/* Data */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <InfoItem label={t('submissions.file')}>
                    <a
                        className="btn btn-ghost btn-sm"
                        href={submission.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                    >
                        {t('submissions.viewPdf')}
                    </a>
                </InfoItem>

                <InfoItem label={t('submissions.submitted')}>
                    <span className="cell-muted">
                        {formatDateTime(submission.submittedAt, locale)}
                    </span>
                </InfoItem>

                <InfoItem label={t('submissions.grade')}>
                    <strong>
                        {submission.grade ?? '—'}
                        {submission.grade != null && task?.maxGrade
                            ? ` / ${task.maxGrade}`
                            : ''}
                    </strong>
                </InfoItem>
            </div>

            {submission.feedback && (
                <div className="flex flex-col gap-1">
                    <span className="cell-desc">{t('submissions.feedback')}</span>
                    <p className="cell-muted whitespace-pre-line">{submission.feedback}</p>
                </div>
            )}

            {/* Grading area below the data */}
            <div className="border-t pt-4">
                {canGrade ? (
                    showForm ? (
                        <GradeForm
                            submission={submission}
                            task={task}
                            disabled={isPlaceholderData}
                            onClose={isGraded ? () => setIsEditing(false) : undefined}
                        />
                    ) : (
                        <div className="form-actions">
                            <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                disabled={isPlaceholderData}
                                onClick={() => setIsEditing(true)}
                            >
                                {t('submissions.editGrade')}
                            </button>
                        </div>
                    )
                ) : (
                    <span className="cell-muted">
                        {t('submissions.gradingOpensAfter', {
                            date: formatDateTime(task?.deadline, locale),
                        })}
                    </span>
                )}
            </div>
        </article>
    )
}

const TaskSubmissions = () => {
    const { t, i18n } = useTranslation()
    const { id: taskId } = useParams()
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

    const canGrade = isDeadlinePassed(task?.deadline)

    const goToPage = (nextPage) => {
        setSearchParams(nextPage > 1 ? { page: String(nextPage) } : {})
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const renderBody = () => {
        if (isPending || isTaskLoading) {
            return (
                <div className="flex flex-col gap-4" aria-hidden="true">
                    {SKELETON_CARDS.map((card) => (
                        <div key={card} className="panel flex flex-col gap-4 p-5">
                            <div>
                                <div className="skeleton-bar w-1/3" />
                                <div className="skeleton-bar mt-2 w-1/2" />
                            </div>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <div className="skeleton-bar w-24" />
                                <div className="skeleton-bar w-32" />
                                <div className="skeleton-bar w-16" />
                            </div>
                            <div className="skeleton-bar h-24 w-full" />
                        </div>
                    ))}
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
            <div className="flex flex-col gap-4">
                {submissions.map((submission) => (
                    <SubmissionCard
                        key={submission._id}
                        submission={submission}
                        task={task}
                        canGrade={canGrade}
                        locale={locale}
                        isPlaceholderData={isPlaceholderData}
                    />
                ))}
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

                <section aria-label={t('submissions.submissions')}>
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