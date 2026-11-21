import * as yup from 'yup'

export const loginInitialValues = {
    email: '',
    password: '',
}

export const registerInitialValues = {
    name: '',
    email: '',
    studentId: '',
    role: 'student',
    password: '',
}

export const loginSchema = yup.object({
    email: yup
        .string()
        .trim()
        .email('Enter a valid email address')
        .required('Email is required'),
    password: yup
        .string()
        .min(6, 'Password must be at least 6 characters')
        .required('Password is required'),
})

export const registerSchema = yup.object({
    name: yup
        .string()
        .trim()
        .min(2, 'Name must be at least 2 characters')
        .required('Name is required'),
    email: yup
        .string()
        .trim()
        .email('Enter a valid email address')
        .required('Email is required'),
    studentId: yup
        .string()
        .trim()
        .min(4, 'Student ID must be at least 4 characters')
        .required('Student ID is required'),
    role: yup
        .string()
        .oneOf(['student'], 'Role must be student')
        .default('student')
        .required('Role is required'),
    password: yup
        .string()
        .min(6, 'Password must be at least 6 characters')
        .required('Password is required'),
})
