import { useState } from 'react'
import { useFormik } from 'formik'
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

const formatDate = (value) => {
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

const SubmitSection = ({ taskId, task }) => {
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
                    <span className="pill">File uploaded</span>
                    <span
                        className={
                            submission.status === 'graded' ? 'pill' : 'pill pill-danger'
                        }
                    >
                        {submission.status === 'graded' ? 'Graded' : 'Awaiting grade'}
                    </span>
                </div>
            )
        }

        return <span className="pill pill-danger">No file uploaded yet</span>
    }

    const renderFileField = () => (
        <div className="form-group">
            <label className="form-label" htmlFor="submission-file">
                Submission file (PDF, max 10 MB)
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
                    <span className="cell-muted">Selected: {formik.values.file.name}</span>
                    <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={clearFile}
                        disabled={isPendingAction}
                    >
                        Change file
                    </button>
                </div>
            ) : null}
        </div>
    )

    const renderActions = () => {
        if (confirmDelete) {
            return (
                <div className="row-actions">
                    <span className="cell-muted">Delete this submission?</span>
                    <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled={isPendingAction}
                        onClick={handleDelete}
                    >
                        {isDeleting ? 'Deleting…' : 'Confirm'}
                    </button>
                    <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        disabled={isPendingAction}
                        onClick={() => setConfirmDelete(false)}
                    >
                        Cancel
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
                        {isResubmitting ? 'Resubmitting…' : 'Resubmit task'}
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
                        Cancel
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
                    title={deadlinePassed ? 'The deadline has passed' : undefined}
                >
                    Edit & upload another file
                </button>
                <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    disabled={isPendingAction}
                    onClick={() => setConfirmDelete(true)}
                >
                    Delete submission
                </button>
            </div>
        )
    }

    const renderContent = () => {
        if (isPending) {
            return (
                <div className="state">
                    <span className="state-title">Loading your submission…</span>
                    <div className="skeleton-bar mt-2 w-1/2" />
                </div>
            )
        }

        if (isError) {
            return (
                <div className="state">
                    <span className="state-title">Could not load your submission</span>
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

        return (
            <>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    {renderFlag()}

                    {submission ? (
                        <span className="cell-muted cell-nowrap">
                            Submitted {formatDate(submission.submittedAt)}
                        </span>
                    ) : null}
                </div>

                {submission ? (
                    <div className="mb-4 grid gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="cell-muted">Uploaded file:</span>
                            <a
                                className="btn btn-ghost btn-sm"
                                href={submission.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                            >
                                View PDF
                            </a>
                        </div>

                        {submission.status === 'graded' ? (
                            <div className="grid gap-1">
                                <span className="cell-muted">
                                    Grade:{' '}
                                    <strong>
                                        {submission.grade}
                                        {task?.maxGrade ? ` / ${task.maxGrade}` : ''}
                                    </strong>
                                </span>
                                <span className="cell-muted">
                                    Feedback: {submission.feedback || 'No feedback provided'}
                                </span>
                            </div>
                        ) : null}
                    </div>
                ) : null}

                {deadlinePassed && !isEditing ? (
                    <div className="form-banner mb-4">
                        The deadline for this task has passed. {submission ? 'Your submission is locked.' : 'You can no longer submit.'}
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
                                    {isSubmitting ? 'Submitting…' : 'Submit task'}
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
        <section className="panel p-4" aria-label="Your submission">
            <header className="mb-3">
                <h2 className="cell-title">Your submission</h2>
                <p className="cell-desc">
                    Upload your work as a PDF. You can change or delete it until the deadline.
                </p>
            </header>

            {renderContent()}
        </section>
    )
}

export default SubmitSection
