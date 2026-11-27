import { useFormik } from 'formik'
import { Link, useParams } from 'react-router'
import {
    addTaskSchema,
    editTaskSchema,
    taskInitialValues,
    toTaskValues,
} from '../../constants/taskSchemas'
import useAddTask from '../../hooks/useAddTask'
import useEditTask from '../../hooks/useEditTask'
import useTask from '../../hooks/useTask'

const AddTask = () => {
    const { id } = useParams()
    const isEdit = Boolean(id)

    const {
        task,
        isPending: isLoadingTask,
        isError: isTaskError,
        error: taskError,
        refetch,
    } = useTask(id)

    const { addTask, isPending: isAdding } = useAddTask()
    const { editTask, isPending: isEditing } = useEditTask()

    const isPending = isAdding || isEditing

    const formik = useFormik({
        enableReinitialize: true,
        initialValues: isEdit && task ? toTaskValues(task) : taskInitialValues,
        validationSchema: isEdit ? editTaskSchema : addTaskSchema,
        onSubmit: (values) => {
            const payload = {
                title: values.title.trim(),
                description: values.description.trim(),
                deadline: values.deadline,
                maxGrade: Number(values.maxGrade),
            }

            if (isEdit) {
                editTask({ id, ...payload })
            } else {
                addTask(payload)
            }
        },
    })

    const fieldClass = (name) =>
        `form-input ${formik.touched[name] && formik.errors[name] ? 'form-input-invalid' : ''}`

    const showError = (name) =>
        formik.touched[name] && formik.errors[name] ? (
            <span className="form-error">{formik.errors[name]}</span>
        ) : null

    const renderContent = () => {
        if (isEdit && isLoadingTask) {
            return (
                <div className="state">
                    <span className="state-title">Loading task…</span>
                </div>
            )
        }

        if (isEdit && isTaskError) {
            return (
                <div className="state">
                    <span className="state-title">Could not load this task</span>
                    <span className="state-message">
                        {taskError?.response?.data?.message ||
                            taskError?.message ||
                            'Something went wrong, please try again.'}
                    </span>
                    <button type="button" className="btn btn-primary" onClick={refetch}>
                        Try again
                    </button>
                </div>
            )
        }

        return (
            <form className="auth-form" onSubmit={formik.handleSubmit} noValidate>
                <div className="form-group">
                    <label className="form-label" htmlFor="title">
                        Title
                    </label>
                    <input
                        id="title"
                        name="title"
                        type="text"
                        className={fieldClass('title')}
                        placeholder="e.g. Build a REST API"
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        value={formik.values.title}
                        disabled={isPending}
                    />
                    {showError('title')}
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="description">
                        Description
                    </label>
                    <textarea
                        id="description"
                        name="description"
                        className={`form-textarea ${formik.touched.description && formik.errors.description ? 'form-textarea-invalid' : ''}`}
                        placeholder="Explain what students are expected to deliver…"
                        rows={6}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        value={formik.values.description}
                        disabled={isPending}
                    />
                    {showError('description')}
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label className="form-label" htmlFor="deadline">
                            Deadline
                        </label>
                        <input
                            id="deadline"
                            name="deadline"
                            type="date"
                            className={fieldClass('deadline')}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            value={formik.values.deadline}
                            disabled={isPending}
                        />
                        {showError('deadline')}
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="maxGrade">
                            Max grade
                        </label>
                        <input
                            id="maxGrade"
                            name="maxGrade"
                            type="number"
                            min={1}
                            step={1}
                            className={fieldClass('maxGrade')}
                            placeholder="e.g. 100"
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            value={formik.values.maxGrade}
                            disabled={isPending}
                        />
                        {showError('maxGrade')}
                    </div>
                </div>

                <div className="form-actions">
                    <Link className="btn btn-ghost" to="/admin">
                        Cancel
                    </Link>
                    <button type="submit" className="btn btn-primary" disabled={isPending}>
                        {isPending
                            ? isEdit
                                ? 'Saving…'
                                : 'Creating…'
                            : isEdit
                              ? 'Save changes'
                              : 'Create task'}
                    </button>
                </div>
            </form>
        )
    }

    return (
        <main className="page">
            <div className="page-inner">
                <section className="form-card" aria-labelledby="task-form-title">
                    <header className="form-card-header">
                        <Link className="back-link" to="/admin">
                            ← Back to tasks
                        </Link>
                        <h1 id="task-form-title" className="form-card-title">
                            {isEdit ? 'Edit task' : 'New task'}
                        </h1>
                        <p className="form-card-subtitle">
                            {isEdit
                                ? 'Update the task details, deadline or max grade.'
                                : 'Share a new assignment with every student.'}
                        </p>
                    </header>

                    {renderContent()}
                </section>
            </div>
        </main>
    )
}

export default AddTask
