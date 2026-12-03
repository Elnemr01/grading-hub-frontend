import { useState } from 'react'
import { useFormik } from 'formik'
import { Link, useLocation, useParams, useSearchParams } from 'react-router'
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

const GradeForm = ({ submission, task, onClose }) => {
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
                        Grade (0 – {task?.maxGrade ?? '—'})
                    </label>
                    <input
                        id={`grade-${submission._id}`}
                        name="grade"
                        type="number"
                        min={0}
                        max={task?.maxGrade}
                        step={1}
                        className={fieldClass('grade')}
                        placeholder="e.g. 85"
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
                    Feedback
                </label>
                <textarea
                    id={`feedback-${submission._id}`}
                    name="feedback"
                    className={`form-textarea ${formik.touched.feedback && formik.errors.feedback ? 'form-textarea-invalid' : ''}`}
                    rows={3}
                    placeholder="Share what went well and what could improve…"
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
                    Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={isPending}>
                    {isPending ? 'Saving…' : 'Save grade'}
                </button>
            </div>
        </form>
    )
}

const TaskSubmissions = ({}) => {
    const { id : taskId } = useParams()
    const {state}= useLocation();
    // const {taskId}=state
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
                            Grading opens after the deadline ({formatDateTime(task?.deadline)}).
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
                    title={canGrade ? undefined : 'Grading opens after the deadline'}
                    onClick={() => setGradingId(submission._id)}
                >
                    {submission.status === 'graded' ? 'Edit grade' : 'Grade'}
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
                    <span className="state-title">Could not load submissions</span>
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

        if (submissions.length === 0) {
            return (
                <div className="state">
                    <span className="state-title">No submissions yet</span>
                    <span className="state-message">
                        Students have not submitted this task on this page.
                    </span>
                </div>
            )
        }

        return (
            <div className="table-wrap">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th scope="col">Student</th>
                            <th scope="col">File</th>
                            <th scope="col">Submitted</th>
                            <th scope="col">Grade</th>
                            <th scope="col">Feedback</th>
                            <th scope="col">
                                <span className="sr-only">Actions</span>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {submissions.map((submission) => {
                            const student =
                                typeof submission.student === 'object' ? submission.student : null
                            const statusLabel =
                                submission.status === 'graded' ? 'Graded' : 'Submitted'
                            const statusClass =
                                submission.status === 'graded' ? 'pill' : 'pill pill-danger'

                            return (
                                <tr
                                    key={submission._id}
                                    className={isPlaceholderData ? 'is-loading' : undefined}
                                >
                                    <td>
                                        <div className="cell-title">
                                            {student?.name || 'Unknown student'}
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
                                            View PDF
                                        </a>
                                    </td>
                                    <td className="cell-muted cell-nowrap">
                                        {formatDateTime(submission.submittedAt)}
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
                            ← Back to tasks
                        </Link>
                        <h1 className="page-title">
                            {isTaskLoading ? 'Task submissions…' : `Submissions · ${task?.title ?? ''}`}
                        </h1>
                        <p className="page-subtitle">
                            Every student submission for this task, with grading and feedback.
                        </p>
                    </div>

                    {task && (
                        <Link
                            className="btn btn-ghost"
                            to={`/admin/tasks/${task._id}`}
                        >
                            View task
                        </Link>
                    )}
                </header>

                <section className="panel" aria-label="Task submissions">
                    {renderBody()}

                    {!isPending && !isError && submissions.length > 0 && (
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

export default TaskSubmissions
