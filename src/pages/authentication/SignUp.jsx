import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
} from "firebase/auth";
import { doc, writeBatch, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { useAuth } from "../../context/AuthContext";
import { SPECIALTIES } from "../../constants/specialties";
import "../../styles/auth.css";

export default function SignUp() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);


  const [role, setRole] = useState("customer");


  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    specialty: "",
    password: "",
    confirmPassword: "",
  });

  // حالة لعرض رسائل الخطأ للمستخدم
  const [error, setError] = useState("");

  // تحديث قيمة الحقل اللي اليوزر بيكتب فيه حالياً
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };


  const handleSubmit = async (e) => {
    e.preventDefault(); 

    if (!formData.fullName.trim() || !formData.email.trim() || !formData.phone.trim()) {
      setError("Please fill in all required fields.");
      return;
    }


    if (role === "provider" && !formData.specialty) {
      setError("Please select your specialty as a service provider.");
      return;
    }

   
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

   
    const safeRole = role === "provider" ? "provider" : "customer";

    setLoading(true);
    try {
    
      const cred = await createUserWithEmailAndPassword(
        auth,
        formData.email.trim(),
        formData.password
      );

   
      const profile = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        role: safeRole,
        ...(safeRole === "provider" && { specialty: formData.specialty }),
        createdAt: serverTimestamp(),
      };

     
      const batch = writeBatch(db);
      batch.set(doc(db, "users", cred.user.uid), profile);

   
      if (safeRole === "provider") {
        batch.set(doc(db, "providers", cred.user.uid), {
          fullName: formData.fullName.trim(),
          specialty: formData.specialty,
          avatar: "",
          location: "",
          bio: "",
          hourlyRate: 0,
          rating: 0,
          reviewsCount: 0,
          createdAt: serverTimestamp(),
        });
      }

      await batch.commit();

      await sendEmailVerification(cred.user);

  
      const { createdAt, ...profileForState } = profile;
      login({
        uid: cred.user.uid,
        ...profileForState,
        emailVerified: false,
      });

      navigate("/verify-email");
    } catch (err) {
      if (err.code === "auth/email-already-in-use") {
        setError("This email is already registered.");
      } else if (err.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (err.code === "auth/weak-password") {
        setError("Password is too weak.");
      } else {
        console.error(err);
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container" dir="rtl">
      <div className="auth-card">
        <h2 className="auth-title">Create an Account in BEITAK</h2>
        <p className="auth-subtitle">Sign up now and enjoy the best home maintenance services</p>

        {/* أزرار التبديل بين نوع الحساب */}
        <div className="auth-role-group">
          <button
            type="button"
            onClick={() => setRole("customer")}
            className={`auth-role-btn ${role === "customer" ? "active" : ""}`}
          >
            Customer 
          </button>
          <button
            type="button"
            onClick={() => setRole("provider")}
            className={`auth-role-btn ${role === "provider" ? "active" : ""}`}
          >
            Service Provider 
          </button>
        </div>

        {/* عرض رسالة الخطأ إن وجدت */}
        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-input-group">
            <label className="auth-label">Full Name</label>
            <input
              type="text"
              name="fullName"
              placeholder="e.g., Sarah Ahmed"
              value={formData.fullName}
              onChange={handleChange}
              className="auth-input"
            />
          </div>

          <div className="auth-input-group">
            <label className="auth-label">Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="name@example.com"
              value={formData.email}
              onChange={handleChange}
              className="auth-input"
            />
          </div>

          <div className="auth-input-group">
            <label className="auth-label">Phone Number</label>
            <input
              type="tel"
              name="phone"
              placeholder="01xxxxxxxxx"
              value={formData.phone}
              onChange={handleChange}
              className="auth-input"
            />
          </div>

          {/* يظهر حقل التخصص فقط إذا كان الحساب لمقدم خدمة */}
          {role === "provider" && (
            <div className="auth-input-group">
              <label className="auth-label">Specialty</label>
              <select
                name="specialty"
                value={formData.specialty}
                onChange={handleChange}
                className="auth-input"
              >
                <option value="">-- Select Specialty --</option>
                {SPECIALTIES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="auth-input-group">
            <label className="auth-label">Password</label>
            <input
              type="password"
              name="password"
              placeholder="******"
              value={formData.password}
              onChange={handleChange}
              className="auth-input"
            />
          </div>

          <div className="auth-input-group">
            <label className="auth-label">Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              placeholder="******"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="auth-input"
            />
          </div>

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="auth-footer">
          Have an account already?{" "}
          <Link to="/login" className="auth-link">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}