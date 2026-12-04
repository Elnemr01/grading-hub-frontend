import { useState } from 'react'
import { useFormik } from 'formik'
import { useTranslation } from 'react-i18next'
import {
    submissionFileSchema,
    submissionInitialValues,
} from '../constants/submissionSchemas'
import useMySubmission from '../hooks/useMySubmission'
import useSubmitTask from '../hooks/useSubmitTask'
import useResubmitTask from '../hooks/useResubmitTask'
import useDeleteSubmission from '../hooks/useDeleteSubmission'

const isDeadlinePassed = (value) => {
    if (!value) return false
    const deadline = new Date(value)
    return !Number.isNaN(deadline.getTime()) && deadline < new Date()
}

const formatDate = (value, locale) => {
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

const SubmitSection = ({ taskId, task }) => {
    const { t, i18n } = useTranslation()
    const locale = i18n.language === 'ar' ? 'ar-EG' : 'en-GB'
    const { submission, isPending, isError, error, refetch } = useMySubmission(taskId)
    const { submit, isPending: isSubmitting } = useSubmitTask()
    const { resubmit, isPending: isResubmitting } = useResubmitTask()
    const { remove, isPending: isDeleting } = useDeleteSubmission()

    const [isEditing, setIsEditing] = useState(false)
    const [confirmDelete, setConfirmDelete] = useState(false)

    const isPendingAction = isSubmitting || isResubmitting || isDeleting

    const deadlinePassed = isDeadlinePassed(task?.deadline)

    const formik = useFormik({
        enableReinitialize: true,
        initialValues: submissionInitialValues,
        validationSchema: submissionFileSchema,
        onSubmit: (values, helpers) => {
            const options = {
                onSettled: () => {
                    helpers.resetForm()
                    setIsEditing(false)
                    setConfirmDelete(false)
                },
            }

            if (submission) {
                resubmit({ taskId, file: values.file }, options)
            } else {
                submit({ taskId, file: values.file }, options)
            }
        },
    })

    const showError = (name) =>
        formik.touched[name] && formik.errors[name] ? (
            <span className="form-error">{formik.errors[name]}</span>
        ) : null

    const handleFileChange = (event) => {
        const file = event.target.files?.[0] ?? null
        formik.setFieldValue('file', file)
        formik.setFieldTouched('file', true, false)
    }

    const clearFile = () => {
        formik.setFieldValue('file', null)
        formik.setFieldTouched('file', false, false)
        const input = document.getElementById('submission-file')
        if (input) input.value = ''
    }

    const handleDelete = () => {
        remove(
            { id: submission._id, taskId },
            {
                onSettled: () => {
                    setConfirmDelete(false)
                    setIsEditing(false)
                    formik.resetForm()
                },
            }
        )
    }

    const renderFlag = () => {
        if (isPending) return null

        if (submission) {
            return (
                <div className="flex flex-wrap items-center gap-2">
                    <span className="pill">{t('submissions.fileUploaded')}</span>
                    <span
                        className={
                            submission.status === 'graded' ? 'pill' : 'pill pill-danger'
                        }
                    >
                        {submission.status === 'graded'
                            ? t('submissions.graded')
                            : t('submissions.awaitingGrade')}
                    </span>
                </div>
            )
        }

        return <span className="pill pill-danger">{t('submissions.noFile')}</span>
    }

    const renderFileField = () => (
        <div className="form-group">
            <label className="form-label" htmlFor="submission-file">
                {t('submissions.fileInputLabel')}
            </label>
            <input
                id="submission-file"
                name="file"
                type="file"
                accept="application/pdf"
                className={`form-input ${formik.touched.file && formik.errors.file ? 'form-input-invalid' : ''}`}
                onChange={handleFileChange}
                onBlur={formik.handleBlur}
                disabled={isPendingAction}
            />
            {showError('file')}

            {formik.values.file ? (
                <div className="row-actions mt-2">
                    <span className="cell-muted">
                        {t('submissions.selectedFile', { name: formik.values.file.name })}
                    </span>
                    <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={clearFile}
                        disabled={isPendingAction}
                    >
                        {t('submissions.changeFile')}
                    </button>
                </div>
            ) : null}
        </div>
    )

    const renderActions = () => {
        if (confirmDelete) {
            return (
                <div className="row-actions">
                    <span className="cell-muted">{t('submissions.deleteConfirm')}</span>
                    <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled={isPendingAction}
                        onClick={handleDelete}
                    >
                        {isDeleting ? t('submissions.deleting') : t('common.confirm')}
                    </button>
                    <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        disabled={isPendingAction}
                        onClick={() => setConfirmDelete(false)}
                    >
                        {t('common.cancel')}
                    </button>
                </div>
            )
        }

        if (!submission) return null

        if (isEditing) {
            return (
                <div className="row-actions">
                    <button
                        type="submit"
                        className="btn btn-primary btn-sm"
                        form="submission-form"
                        disabled={isPendingAction}
                    >
                        {isResubmitting
                            ? t('submissions.resubmitting')
                            : t('submissions.resubmitTask')}
                    </button>
                    <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        disabled={isPendingAction}
                        onClick={() => {
                            setIsEditing(false)
                            clearFile()
                        }}
                    >
                        {t('common.cancel')}
                    </button>
                </div>
            )
        }

        return (
            <div className="row-actions">
                <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={isPendingAction || deadlinePassed}
                    onClick={() => setIsEditing(true)}
                    title={deadlinePassed ? t('submissions.deadlinePassedTitle') : undefined}
                >
                    {t('submissions.editUploadAnother')}
                </button>
                <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    disabled={isPendingAction}
                    onClick={() => setConfirmDelete(true)}
                >
                    {t('submissions.deleteSubmission')}
                </button>
            </div>
        )
    }

    const renderContent = () => {
        if (isPending) {
            return (
                <div className="state">
                    <span className="state-title">{t('submissions.loading')}</span>
                    <div className="skeleton-bar mt-2 w-1/2" />
                </div>
            )
        }

        if (isError) {
            return (
                <div className="state">
                    <span className="state-title">{t('submissions.loadError')}</span>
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

        return (
            <>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    {renderFlag()}

                    {submission ? (
                        <span className="cell-muted cell-nowrap">
                            {t('submissions.submittedOn', {
                                date: formatDate(submission.submittedAt, locale),
                            })}
                        </span>
                    ) : null}
                </div>

                {submission ? (
                    <div className="mb-4 grid gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="cell-muted">{t('submissions.uploadedFile')}</span>
                            <a
                                className="btn btn-ghost btn-sm"
                                href={submission.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                            >
                                {t('submissions.viewPdf')}
                            </a>
                        </div>

                        {submission.status === 'graded' ? (
                            <div className="grid gap-1">
                                <span className="cell-muted">
                                    {t('submissions.gradeLabel')}{' '}
                                    <strong>
                                        {submission.grade}
                                        {task?.maxGrade ? ` / ${task.maxGrade}` : ''}
                                    </strong>
                                </span>
                                <span className="cell-muted">
                                    {t('submissions.feedbackLabel')}{' '}
                                    {submission.feedback || t('submissions.noFeedback')}
                                </span>
                            </div>
                        ) : null}
                    </div>
                ) : null}

                {deadlinePassed && !isEditing ? (
                    <div className="form-banner mb-4">
                        {t('submissions.deadlinePassed', {
                            detail: submission
                                ? t('submissions.submissionLocked')
                                : t('submissions.cannotSubmit'),
                        })}
                    </div>
                ) : null}

                {!submission || isEditing ? (
                    <form
                        id="submission-form"
                        className="auth-form"
                        onSubmit={formik.handleSubmit}
                        noValidate
                    >
                        {renderFileField()}

                        {!submission ? (
                            <div className="form-actions">
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={isPendingAction || deadlinePassed}
                                >
                                    {isSubmitting
                                        ? t('submissions.submitting')
                                        : t('submissions.submitTask')}
                                </button>
                            </div>
                        ) : null}
                    </form>
                ) : null}

                {renderActions()}
            </>
        )
    }

    return (
        <section className="panel p-4" aria-label={t('submissions.yourSubmissionLabel')}>
            <header className="mb-3">
                <h2 className="cell-title">{t('submissions.yourSubmission')}</h2>
                <p className="cell-desc">
                    {t('submissions.uploadHint')}
                </p>
            </header>

            {renderContent()}
        </section>
    )
}

export default SubmitSection
