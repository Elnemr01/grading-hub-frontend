import { useFormik } from "formik";
import { Link } from "react-router";
import {
  loginInitialValues,
  loginSchema,
} from "@/features/auth/constants/authSchemas";
import useLogin from "../hooks/useLogin";

const Login = () => {
  const {login,isPending} = useLogin();

  const formik = useFormik({
    initialValues: loginInitialValues,
    validationSchema: loginSchema,
    onSubmit: (values) => {
      login(values);
    },
  });

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="login-title">
        <header className="auth-card-header">
          <span className="auth-mark">G</span>
          <h1 id="login-title" className="auth-title">
            Welcome back
          </h1>
          <p className="auth-subtitle">Sign in to continue to GradeHub</p>
        </header>

        <form className="auth-form" onSubmit={formik.handleSubmit} noValidate>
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
            <label className="form-label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              className={`form-input ${formik.touched.password && formik.errors.password ? "form-input-invalid" : ""}`}
              placeholder="••••••••"
              autoComplete="current-password"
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
            {isPending ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <footer className="auth-footer">
          Don&apos;t have an account?{" "}
          <Link className="auth-link" to="/register">
            Create one
          </Link>
        </footer>
      </section>
    </main>
  );
};

export default Login;
