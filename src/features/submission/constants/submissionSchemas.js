import * as yup from 'yup'
import i18n from '@/i18n'

export const SUBMISSIONS_PAGE_SIZE = 10

export const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024

const isPdfFile = (file) =>
    file instanceof File && (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'))

const fileField = yup
    .mixed()
    .required(() => i18n.t('submissions.validation.pdfRequired'))
    .test('is-file', () => i18n.t('submissions.validation.invalidFile'), (value) => value instanceof File)
    .test('is-pdf', () => i18n.t('submissions.validation.pdfOnly'), (value) => !value || isPdfFile(value))
    .test(
        'max-size',
        () => i18n.t('submissions.validation.maxFileSize'),
        (value) => !value || value.size <= MAX_PDF_SIZE_BYTES
    )

export const submissionInitialValues = {
    file: null,
}

export const submissionFileSchema = yup.object({
    file: fileField,
})

const emptyToNull = (value, original) => {
    if (original === '' || original === undefined || original === null) return null
    return value
}

export const buildGradeSchema = (maxGrade = 1000) => {
    const upperLimit = Number(maxGrade) > 0 ? Number(maxGrade) : 1000

    return yup.object({
        grade: yup
            .number()
            .transform(emptyToNull)
            .typeError(() => i18n.t('submissions.validation.gradeType'))
            .nullable()
            .min(0, () => i18n.t('submissions.validation.gradeMin'))
            .max(upperLimit, () => i18n.t('submissions.validation.gradeMax', { max: upperLimit }))
            .required(() => i18n.t('submissions.validation.gradeRequired')),
        feedback: yup
            .string()
            .trim()
            .min(3, () => i18n.t('submissions.validation.feedbackMin'))
            .max(1000, () => i18n.t('submissions.validation.feedbackMax'))
            .required(() => i18n.t('submissions.validation.feedbackRequired')),
    })
}

export const gradeInitialValues = {
    grade: '',
    feedback: '',
}

export const toGradeValues = (submission) => ({
    grade:
        submission?.grade === undefined || submission?.grade === null
            ? ''
            : String(submission.grade),
    feedback: submission?.feedback ?? '',
})
