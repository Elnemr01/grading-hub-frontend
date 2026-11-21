    import { useFormik } from "formik";
    import { Link } from "react-router";
    import {
    registerInitialValues,
    registerSchema,
    } from "@/features/auth/constants/authSchemas";
    import useRegister from "../hooks/useRegister";

    const Register = () => {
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
                Create your account
            </h1>
            <p className="auth-subtitle">Join GradeHub as a student</p>
            </header>

            <form className="auth-form" onSubmit={formik.handleSubmit} noValidate>
            <div className="form-group">
                <label className="form-label" htmlFor="name">
                Name
                </label>
                <input
                id="name"
                name="name"
                type="text"
                className={`form-input ${formik.touched.name && formik.errors.name ? "form-input-invalid" : ""}`}
                placeholder="John Doe"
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
                Email
                </label>
                <input
                id="email"
                name="email"
                type="email"
                className={`form-input ${formik.touched.email && formik.errors.email ? "form-input-invalid" : ""}`}
                placeholder="you@example.com"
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
                Student ID
                </label>
                <input
                id="studentId"
                name="studentId"
                type="text"
                className={`form-input ${formik.touched.studentId && formik.errors.studentId ? "form-input-invalid" : ""}`}
                placeholder="e.g. 20260042"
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
                Password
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
                ? "Creating account…"
                : "Create account"}
            </button>
            </form>

            <footer className="auth-footer">
            Already have an account?{" "}
            <Link className="auth-link" to="/login">
                Sign in
            </Link>
            </footer>
        </section>
        </main>
    );
    };

    export default Register;
