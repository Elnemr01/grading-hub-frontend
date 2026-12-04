import * as yup from 'yup'
import i18n from '@/i18n'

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
    .min(3, () => i18n.t('tasks.validation.titleMin'))
    .max(120, () => i18n.t('tasks.validation.titleMax'))
    .required(() => i18n.t('tasks.validation.titleRequired'))

const descriptionField = yup
    .string()
    .trim()
    .min(10, () => i18n.t('tasks.validation.descriptionMin'))
    .max(2000, () => i18n.t('tasks.validation.descriptionMax'))
    .required(() => i18n.t('tasks.validation.descriptionRequired'))

const deadlineField = yup
    .date()
    .transform(emptyToNull)
    .typeError(() => i18n.t('tasks.validation.deadlineType'))
    .nullable()
    .required(() => i18n.t('tasks.validation.deadlineRequired'))

const maxGradeField = yup
    .number()
    .transform(emptyToNull)
    .typeError(() => i18n.t('tasks.validation.maxGradeType'))
    .nullable()
    .integer(() => i18n.t('tasks.validation.maxGradeInteger'))
    .min(1, () => i18n.t('tasks.validation.maxGradeMin'))
    .max(1000, () => i18n.t('tasks.validation.maxGradeMax'))
    .required(() => i18n.t('tasks.validation.maxGradeRequired'))

export const taskInitialValues = {
    title: '',
    description: '',
    deadline: '',
    maxGrade: '',
}

export const addTaskSchema = yup.object({
    title: titleField,
    description: descriptionField,
    deadline: deadlineField.test(
        'not-past',
        () => i18n.t('tasks.validation.deadlinePast'),
        isNotPast
    ),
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
