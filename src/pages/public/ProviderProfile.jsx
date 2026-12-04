// import { useState } from "react";
// import { useParams, useNavigate, Link } from "react-router-dom";
// import { useAuth } from "../../context/AuthContext";
// import { PROVIDERS_DATA } from "./SearchResults";

// export default function ProviderProfile() {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const { user } = useAuth();

//   const provider = PROVIDERS_DATA.find((p) => p.id === id) || PROVIDERS_DATA[0];

//   const [date, setDate] = useState("");
//   const [notes, setNotes] = useState("");
//   const [booked, setBooked] = useState(false);

//   const handleBookService = (e) => {
//     e.preventDefault();

//     // لو مش مسجل دخول نحوله على Login الأول
//     if (!user) {
//       navigate("/login");
//       return;
//     }

//     setBooked(true);
//     setTimeout(() => {
//       navigate("/customer/bookings");
//     }, 1500);
//   };

//   return (
//     <div className="public-container" style={{ maxWidth: "850px" }}>
//       <Link to="/search" style={{ color: "#2563eb", textDecoration: "none", fontSize: "14px", fontWeight: "600" }}>
//         ← Back to Search Results
//       </Link>

//       <div
//         style={{
//           backgroundColor: "#ffffff",
//           border: "1px solid #e2e8f0",
//           borderRadius: "12px",
//           padding: "28px",
//           marginTop: "16px",
//         }}
//       >
//         <span className="service-category-badge">{provider.specialty}</span>
//         <h1 style={{ fontSize: "28px", margin: "12px 0 6px 0" }}>{provider.name}</h1>
//         <div style={{ color: "#f59e0b", fontWeight: "600", marginBottom: "12px" }}>
//           ★ {provider.rating} ({provider.reviewsCount} customer reviews) • {provider.location}
//         </div>
//         <p style={{ color: "#475569", lineHeight: "1.6", marginBottom: "20px" }}>
//           {provider.bio}
//         </p>
//         <div style={{ fontSize: "18px", fontWeight: "700", color: "#0f172a" }}>
//           Starting Visit Fee: {provider.hourlyRate}
//         </div>

//         <hr style={{ border: "none", borderTop: "1px solid #e2e8f0", margin: "24px 0" }} />

//         <h3 style={{ fontSize: "18px", marginBottom: "14px" }}>Book an Appointment</h3>

//         {booked && (
//           <div
//             style={{
//               backgroundColor: "#ecfdf5",
//               color: "#059669",
//               padding: "12px",
//               borderRadius: "8px",
//               marginBottom: "16px",
//               border: "1px solid #a7f3d0",
//             }}
//           >
//             Booking confirmed with {provider.name}! Redirecting to My Bookings...
//           </div>
//         )}

//         <form onSubmit={handleBookService} style={{ display: "flex", flexDirection: "column", gap: "14px", maxWidth: "450px" }}>
//           <div>
//             <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "6px" }}>
//               Preferred Date & Time
//             </label>
//             <input
//               type="datetime-local"
//               value={date}
//               onChange={(e) => setDate(e.target.value)}
//               required
//               style={{
//                 width: "100%",
//                 padding: "10px",
//                 borderRadius: "8px",
//                 border: "1px solid #cbd5e1",
//                 backgroundColor: "#ffffff",
//                 color: "#0f172a",
//               }}
//             />
//           </div>

//           <div>
//             <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "6px" }}>
//               Problem Description
//             </label>
//             <textarea
//               rows={3}
//               placeholder="Describe the issue briefly..."
//               value={notes}
//               onChange={(e) => setNotes(e.target.value)}
//               required
//               style={{
//                 width: "100%",
//                 padding: "10px",
//                 borderRadius: "8px",
//                 border: "1px solid #cbd5e1",
//                 backgroundColor: "#ffffff",
//                 color: "#0f172a",
//               }}
//             />
//           </div>

//           <button type="submit" className="btn-primary" style={{ width: "fit-content" }}>
//             {user ? "Confirm Booking" : "Sign In to Book"}
//           </button>
//         </form>
//       </div>
//     </div>
//   );
// }

import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase";
import { useAuth } from "../../context/AuthContext";
import { SPECIALTIES } from "../../constants/specialties";

const getSpecialtyLabel = (value) =>
  SPECIALTIES.find((s) => s.value === value)?.label || value || "Not set";

export default function ProviderProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [booked, setBooked] = useState(false);

  // تحميل بيانات مقدم الخدمة من Firestore
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError("");

    getDoc(doc(db, "providers", id))
      .then((snap) => {
        if (cancelled) return;
        setProvider(snap.exists() ? { id: snap.id, ...snap.data() } : null);
      })
      .catch((err) => {
        console.error("Error loading provider:", err);
        if (!cancelled) setLoadError("Could not load this provider. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleBookService = (e) => {
    e.preventDefault();

    // لو مش مسجل دخول نحوله على Login الأول
    if (!user) {
      navigate("/login");
      return;
    }

    // مؤقت: الحجز الحقيقي في Firestore هيتضاف في الخطوة الجاية
    setBooked(true);
    setTimeout(() => {
      navigate("/customer/bookings");
    }, 1500);
  };

  if (loading) {
    return (
      <div className="public-container" style={{ maxWidth: "850px" }}>
        <p style={{ color: "#64748b" }}>Loading provider...</p>
      </div>
    );
  }

  if (loadError || !provider) {
    return (
      <div className="public-container" style={{ maxWidth: "850px" }}>
        <Link to="/search" style={{ color: "#2563eb", textDecoration: "none", fontSize: "14px", fontWeight: "600" }}>
          ← Back to Search Results
        </Link>
        <p style={{ color: "#475569", marginTop: "20px" }}>
          {loadError || "This service provider was not found."}
        </p>
      </div>
    );
  }

  return (
    <div className="public-container" style={{ maxWidth: "850px" }}>
      <Link to="/search" style={{ color: "#2563eb", textDecoration: "none", fontSize: "14px", fontWeight: "600" }}>
        ← Back to Search Results
      </Link>

      <div
        style={{
          backgroundColor: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "12px",
          padding: "28px",
          marginTop: "16px",
        }}
      >
        <span className="service-category-badge">{getSpecialtyLabel(provider.specialty)}</span>
        <h1 style={{ fontSize: "28px", margin: "12px 0 6px 0" }}>{provider.fullName}</h1>
        <div style={{ color: "#f59e0b", fontWeight: "600", marginBottom: "12px" }}>
          {provider.reviewsCount > 0
            ? `★ ${provider.rating} (${provider.reviewsCount} customer reviews)`
            : "New provider"}
          {provider.location ? ` • ${provider.location}` : ""}
        </div>
        {provider.bio && (
          <p style={{ color: "#475569", lineHeight: "1.6", marginBottom: "20px" }}>
            {provider.bio}
          </p>
        )}
        <div style={{ fontSize: "18px", fontWeight: "700", color: "#0f172a" }}>
          Starting Visit Fee:{" "}
          {provider.hourlyRate > 0
            ? `${Number(provider.hourlyRate).toLocaleString("en-EG")} EGP`
            : "Not set"}
        </div>

        <hr style={{ border: "none", borderTop: "1px solid #e2e8f0", margin: "24px 0" }} />

        <h3 style={{ fontSize: "18px", marginBottom: "14px" }}>Book an Appointment</h3>

        {booked && (
          <div
            style={{
              backgroundColor: "#ecfdf5",
              color: "#059669",
              padding: "12px",
              borderRadius: "8px",
              marginBottom: "16px",
              border: "1px solid #a7f3d0",
            }}
          >
            Booking confirmed with {provider.fullName}! Redirecting to My Bookings...
          </div>
        )}

        <form onSubmit={handleBookService} style={{ display: "flex", flexDirection: "column", gap: "14px", maxWidth: "450px" }}>
          <div>
            <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "6px" }}>
              Preferred Date & Time
            </label>
            <input
              type="datetime-local"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              style={{
                width: "100%",
                padding: "10px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                color: "#0f172a",
              }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "6px" }}>
              Problem Description
            </label>
            <textarea
              rows={3}
              placeholder="Describe the issue briefly..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              required
              style={{
                width: "100%",
                padding: "10px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                color: "#0f172a",
              }}
            />
          </div>

          <button type="submit" className="btn-primary" style={{ width: "fit-content" }}>
            {user ? "Confirm Booking" : "Sign In to Book"}
          </button>
        </form>
      </div>
    </div>
  );
}