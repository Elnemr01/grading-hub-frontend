import { useFormik } from "formik";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import {
    registerInitialValues,
    registerSchema,
} from "@/features/auth/constants/authSchemas";
import useRegister from "../hooks/useRegister";

const Register = () => {
    const { t } = useTranslation();
    const {register,isPending} = useRegister();

    const formik = useFormik({
        initialValues: registerInitialValues,
        validationSchema: registerSchema,
        onSubmit: (values) => {
            register(values);
        },
    });


    return (
        <main className="auth-page">
        <section className="auth-card" aria-labelledby="register-title">
            <header className="auth-card-header">
            <span className="auth-mark">G</span>
            <h1 id="register-title" className="auth-title">
                {t("auth.createYourAccount")}
            </h1>
            <p className="auth-subtitle">{t("auth.joinAsStudent")}</p>
            </header>

            <form className="auth-form" onSubmit={formik.handleSubmit} noValidate>
            <div className="form-group">
                <label className="form-label" htmlFor="name">
                {t("auth.name")}
                </label>
                <input
                id="name"
                name="name"
                type="text"
                className={`form-input ${formik.touched.name && formik.errors.name ? "form-input-invalid" : ""}`}
                placeholder={t("auth.placeholders.name")}
                autoComplete="name"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.name}
                />
                {formik.touched.name && formik.errors.name && (
                <span className="form-error">{formik.errors.name}</span>
                )}
            </div>

            <div className="form-group">
                <label className="form-label" htmlFor="email">
                {t("auth.email")}
                </label>
                <input
                id="email"
                name="email"
                type="email"
                className={`form-input ${formik.touched.email && formik.errors.email ? "form-input-invalid" : ""}`}
                placeholder={t("auth.placeholders.email")}
                autoComplete="email"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.email}
                />
                {formik.touched.email && formik.errors.email && (
                <span className="form-error">{formik.errors.email}</span>
                )}
            </div>

            <div className="form-group">
                <label className="form-label" htmlFor="studentId">
                {t("auth.studentId")}
                </label>
                <input
                id="studentId"
                name="studentId"
                type="text"
                className={`form-input ${formik.touched.studentId && formik.errors.studentId ? "form-input-invalid" : ""}`}
                placeholder={t("auth.placeholders.studentId")}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.studentId}
                />
                {formik.touched.studentId && formik.errors.studentId && (
                <span className="form-error">{formik.errors.studentId}</span>
                )}
            </div>

            <div className="form-group">
                <label className="form-label" htmlFor="password">
                {t("auth.password")}
                </label>
                <input
                id="password"
                name="password"
                type="password"
                className={`form-input ${formik.touched.password && formik.errors.password ? "form-input-invalid" : ""}`}
                placeholder="••••••••"
                autoComplete="new-password"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.password}
                />
                {formik.touched.password && formik.errors.password && (
                <span className="form-error">{formik.errors.password}</span>
                )}
            </div>

            <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={isPending}
            >
                {isPending
                ? t("auth.creatingAccount")
                : t("auth.createAccount")}
            </button>
            </form>

            <footer className="auth-footer">
            {t("auth.haveAccount")}{" "}
            <Link className="auth-link" to="/login">
                {t("auth.signInLink")}
            </Link>
            </footer>
        </section>
        </main>
    );
    };

    export default Register;
