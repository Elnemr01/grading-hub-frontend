import { useFormik } from 'formik'
import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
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
    const { t } = useTranslation()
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
                    <span className="state-title">{t('tasks.loadingTask')}</span>
                </div>
            )
        }

        if (isEdit && isTaskError) {
            return (
                <div className="state">
                    <span className="state-title">{t('tasks.loadTaskError')}</span>
                    <span className="state-message">
                        {taskError?.response?.data?.message ||
                            taskError?.message ||
                            t('common.somethingWentWrong')}
                    </span>
                    <button type="button" className="btn btn-primary" onClick={refetch}>
                        {t('common.tryAgain')}
                    </button>
                </div>
            )
        }

        return (
            <form className="auth-form" onSubmit={formik.handleSubmit} noValidate>
                <div className="form-group">
                    <label className="form-label" htmlFor="title">
                        {t('tasks.titleField')}
                    </label>
                    <input
                        id="title"
                        name="title"
                        type="text"
                        className={fieldClass('title')}
                        placeholder={t('tasks.placeholders.title')}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        value={formik.values.title}
                        disabled={isPending}
                    />
                    {showError('title')}
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="description">
                        {t('tasks.description')}
                    </label>
                    <textarea
                        id="description"
                        name="description"
                        className={`form-textarea ${formik.touched.description && formik.errors.description ? 'form-textarea-invalid' : ''}`}
                        placeholder={t('tasks.placeholders.description')}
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
                            {t('tasks.deadline')}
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
                            {t('tasks.maxGrade')}
                        </label>
                        <input
                            id="maxGrade"
                            name="maxGrade"
                            type="number"
                            min={1}
                            step={1}
                            className={fieldClass('maxGrade')}
                            placeholder={t('tasks.placeholders.maxGrade')}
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
                        {t('common.cancel')}
                    </Link>
                    <button type="submit" className="btn btn-primary" disabled={isPending}>
                        {isPending
                            ? isEdit
                                ? t('tasks.saving')
                                : t('tasks.creating')
                            : isEdit
                              ? t('tasks.saveChanges')
                              : t('tasks.createTask')}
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
                            {t('common.backToTasks')}
                        </Link>
                        <h1 id="task-form-title" className="form-card-title">
                            {isEdit ? t('tasks.editTaskTitle') : t('tasks.newTask')}
                        </h1>
                        <p className="form-card-subtitle">
                            {isEdit ? t('tasks.editTaskSubtitle') : t('tasks.newTaskSubtitle')}
                        </p>
                    </header>

                    {renderContent()}
                </section>
            </div>
        </main>
    )
}

export default AddTask
