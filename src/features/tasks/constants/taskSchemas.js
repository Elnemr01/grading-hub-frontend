import * as yup from 'yup'

export const TASKS_PAGE_SIZE = 10

const emptyToNull = (value, original) => {
    if (original === '' || original === undefined || original === null) return null
    return value
}

const startOfTodayUTC = () => {
    const now = new Date()
    return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
}

const isNotPast = (value) => {
    if (!value) return true

    const date = new Date(value)
    const picked = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())

    return picked >= startOfTodayUTC()
}

const titleField = yup
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(120, 'Title must be at most 120 characters')
    .required('Title is required')

const descriptionField = yup
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(2000, 'Description must be at most 2000 characters')
    .required('Description is required')

const deadlineField = yup
    .date()
    .transform(emptyToNull)
    .typeError('Enter a valid deadline')
    .nullable()
    .required('Deadline is required')

const maxGradeField = yup
    .number()
    .transform(emptyToNull)
    .typeError('Max grade must be a number')
    .nullable()
    .integer('Max grade must be a whole number')
    .min(1, 'Max grade must be at least 1')
    .max(1000, 'Max grade must be at most 1000')
    .required('Max grade is required')

export const taskInitialValues = {
    title: '',
    description: '',
    deadline: '',
    maxGrade: '',
}

export const addTaskSchema = yup.object({
    title: titleField,
    description: descriptionField,
    deadline: deadlineField.test('not-past', 'Deadline cannot be in the past', isNotPast),
    maxGrade: maxGradeField,
})

export const editTaskSchema = yup.object({
    title: titleField,
    description: descriptionField,
    deadline: deadlineField,
    maxGrade: maxGradeField,
})

export const toTaskValues = (task) => {
    const date = new Date(task.deadline)
    const pad = (unit) => String(unit).padStart(2, '0')

    return {
        title: task.title ?? '',
        description: task.description ?? '',
        deadline: task.deadline
            ? `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
            : '',
        maxGrade: task.maxGrade === undefined || task.maxGrade === null ? '' : String(task.maxGrade),
    }
}
