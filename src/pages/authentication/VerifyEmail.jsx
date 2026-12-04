import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { sendEmailVerification } from "firebase/auth";
import { auth } from "../../firebase";
import { useAuth } from "../../context/AuthContext";
import "../../styles/auth.css";

export default function VerifyEmail() {
  const navigate = useNavigate();
  const { user, loading, login } = useAuth();

  const [error, setError] = useState("");
  const [resendMsg, setResendMsg] = useState("");
  const [checking, setChecking] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const finished = useRef(false);

  // لو مفيش حساب مسجل، رجّعه لصفحة التسجيل
  useEffect(() => {
    if (!loading && !auth.currentUser) {
      navigate("/signup", { replace: true });
    }
  }, [loading, navigate]);

  // التحقق من حالة الإيميل من Firebase
  const checkVerified = async (showError = false) => {
    if (!auth.currentUser || finished.current) return;

    try {
      await auth.currentUser.reload();

      if (auth.currentUser.emailVerified) {
        finished.current = true;
        const verifiedUser = { ...user, emailVerified: true };
        login(verifiedUser);

        if (verifiedUser.role === "provider") {
          navigate("/provider/dashboard", { replace: true });
        } else {
          navigate("/customer/dashboard", { replace: true });
        }
      } else if (showError) {
        setError("Your email is not verified yet. Please click the link in your inbox first.");
      }
    } catch (err) {
      console.error(err);
      if (showError) setError("Something went wrong. Please try again.");
    }
  };

  // فحص تلقائي كل 3 ثواني
  useEffect(() => {
    if (loading || !user) return;
    const id = setInterval(() => checkVerified(false), 3000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, user]);

  // عداد إعادة الإرسال
  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  const handleManualCheck = async () => {
    setError("");
    setChecking(true);
    await checkVerified(true);
    setChecking(false);
  };

  const handleResend = async () => {
    setError("");
    setResendMsg("");

    if (!auth.currentUser || cooldown > 0) return;

    try {
      await sendEmailVerification(auth.currentUser);
      setResendMsg("A new verification link has been sent to your email.");
      setCooldown(60);
    } catch (err) {
      if (err.code === "auth/too-many-requests") {
        setError("Too many requests. Please wait a few minutes and try again.");
      } else {
        console.error(err);
        setError("Could not send the email. Please try again.");
      }
    }
  };

  return (
    <div className="auth-container" dir="rtl">
      <div className="auth-card">
        <h2 className="auth-title">Verify Email Address</h2>
        <p className="auth-subtitle">
          We have sent a verification link to{" "}
          <strong>{auth.currentUser?.email || "your email address"}</strong>.
          Open your inbox (and the spam folder) and click the link.
        </p>

        {error && <div className="auth-error">{error}</div>}
        {resendMsg && (
          <div
            style={{
              backgroundColor: "#ecfdf5",
              color: "#059669",
              padding: "10px 14px",
              borderRadius: "8px",
              fontSize: "13px",
              marginBottom: "16px",
              border: "1px solid #a7f3d0",
            }}
          >
            {resendMsg}
          </div>
        )}

        <div className="auth-form">
          <button
            type="button"
            onClick={handleManualCheck}
            className="auth-submit-btn"
            disabled={checking}
          >
            {checking ? "Checking..." : "I have verified my email"}
          </button>
        </div>

        <p className="auth-footer">
          Didn't receive the email?{" "}
          <button
            type="button"
            onClick={handleResend}
            disabled={cooldown > 0}
            className="auth-link"
            style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}
          >
            {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend Link"}
          </button>
        </p>

        <p className="auth-footer" style={{ marginTop: "8px" }}>
          <Link to="/signup" className="auth-link">
            Back to Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}
