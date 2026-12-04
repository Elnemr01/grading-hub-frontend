import * as yup from 'yup'
import i18n from '@/i18n'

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
        .email(() => i18n.t('auth.validation.validEmail'))
        .required(() => i18n.t('auth.validation.emailRequired')),
    password: yup
        .string()
        .min(6, () => i18n.t('auth.validation.passwordMin'))
        .required(() => i18n.t('auth.validation.passwordRequired')),
})

export const registerSchema = yup.object({
    name: yup
        .string()
        .trim()
        .min(2, () => i18n.t('auth.validation.nameMin'))
        .required(() => i18n.t('auth.validation.nameRequired')),
    email: yup
        .string()
        .trim()
        .email(() => i18n.t('auth.validation.validEmail'))
        .required(() => i18n.t('auth.validation.emailRequired')),
    studentId: yup
        .string()
        .trim()
        .min(4, () => i18n.t('auth.validation.studentIdMin'))
        .required(() => i18n.t('auth.validation.studentIdRequired')),
    role: yup
        .string()
        .oneOf(['student'], () => i18n.t('auth.validation.roleStudent'))
        .default('student')
        .required(() => i18n.t('auth.validation.roleRequired')),
    password: yup
        .string()
        .min(6, () => i18n.t('auth.validation.passwordMin'))
        .required(() => i18n.t('auth.validation.passwordRequired')),
})
