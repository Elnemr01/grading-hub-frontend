import { useFormik } from "formik";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import {
  loginInitialValues,
  loginSchema,
} from "@/features/auth/constants/authSchemas";
import useLogin from "../hooks/useLogin";

const Login = () => {
  const { t } = useTranslation();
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
            {t("auth.welcomeBack")}
          </h1>
          <p className="auth-subtitle">{t("auth.signInSubtitle")}</p>
        </header>

        <form className="auth-form" onSubmit={formik.handleSubmit} noValidate>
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
            <label className="form-label" htmlFor="password">
              {t("auth.password")}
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
            {isPending ? t("auth.signingIn") : t("auth.signIn")}
          </button>
        </form>

        <footer className="auth-footer">
          {t("auth.noAccount")}{" "}
          <Link className="auth-link" to="/register">
            {t("auth.createOne")}
          </Link>
        </footer>
      </section>
    </main>
  );
};

export default Login;
