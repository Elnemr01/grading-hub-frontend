import * as yup from 'yup'

export const SUBMISSIONS_PAGE_SIZE = 10

export const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024

const isPdfFile = (file) =>
    file instanceof File && (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'))

const fileField = yup
    .mixed()
    .required('A PDF file is required')
    .test('is-file', 'Select a valid file', (value) => value instanceof File)
    .test('is-pdf', 'Only PDF files are allowed', (value) => !value || isPdfFile(value))
    .test(
        'max-size',
        'File must be 10 MB or smaller',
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
            .typeError('Grade must be a number')
            .nullable()
            .min(0, `Grade cannot be less than 0`)
            .max(upperLimit, `Grade cannot be more than ${upperLimit}`)
            .required('Grade is required'),
        feedback: yup
            .string()
            .trim()
            .min(3, 'Feedback must be at least 3 characters')
            .max(1000, 'Feedback must be at most 1000 characters')
            .required('Feedback is required'),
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
