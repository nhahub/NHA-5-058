import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
``
const resizeImage = (file, maxSize = 256) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

export default function Profile() {
  const { user, updateUser } = useAuth();

  const [avatar, setAvatar] = useState(user?.avatar || "");
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState(user?.address || "");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image is too large. Please choose one under 5MB.");
      return;
    }

    try {
      const resized = await resizeImage(file);
      setAvatar(resized);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Could not read this image. Please try another one.");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      // بنبعت الحقول المسموح تعديلها بس (مفيش role ولا email)
      await updateUser({
        avatar,
        fullName: fullName.trim(),
        phone: phone.trim(),
        address: address.trim(),
      });

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error(err);
      setError("Could not save your changes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-full-card">
      <div className="customer-card-header" style={{ marginBottom: "24px" }}>
        <h3 className="customer-card-title" style={{ fontSize: "20px" }}>
          My Profile Settings
        </h3>
      </div>

      {saved && (
        <div
          style={{
            backgroundColor: "#ecfdf5",
            color: "#059669",
            padding: "12px 16px",
            borderRadius: "8px",
            marginBottom: "20px",
            border: "1px solid #a7f3d0",
            fontSize: "14px",
            fontWeight: "600",
          }}
        >
          Profile updated successfully!
        </div>
      )}

      {error && (
        <div
          style={{
            backgroundColor: "#fef2f2",
            color: "#dc2626",
            padding: "12px 16px",
            borderRadius: "8px",
            marginBottom: "20px",
            border: "1px solid #fecaca",
            fontSize: "14px",
            fontWeight: "600",
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSave}>
        {/* شريط الصورة الشخصية بالأزرق الخفيف */}
        <div className="profile-avatar-banner">
          <div
            style={{
              width: "84px",
              height: "84px",
              borderRadius: "50%",
              backgroundColor: "#dbeafe",
              border: "2px solid #93c5fd",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "30px",
              fontWeight: "800",
              color: "#1d4ed8",
              flexShrink: 0,
            }}
          >
            {avatar ? (
              <img
                src={avatar}
                alt="Profile"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              (fullName.charAt(0) || "?").toUpperCase()
            )}
          </div>

          <div>
            <h4 style={{ margin: "0 0 6px 0", fontSize: "16px", color: "#0f172a" }}>
              {fullName}
            </h4>
            <label
              htmlFor="customer-avatar-upload"
              className="btn-outline"
              style={{
                cursor: "pointer",
                display: "inline-block",
                borderColor: "#93c5fd",
                color: "#1d4ed8",
              }}
            >
              Change Photo
            </label>
            <input
              id="customer-avatar-upload"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              style={{ display: "none" }}
            />
            <p style={{ fontSize: "12px", color: "#64748b", margin: "6px 0 0 0" }}>
              JPG, PNG or WEBP (resized automatically)
            </p>
          </div>
        </div>

        {/* شبكة الحقول منظمة في عمودين بملء العرض */}
        <div className="profile-form-grid">
          <div className="profile-field">
            <label>Full Name</label>
            <input
              type="text"
              className="profile-soft-input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="profile-field">
            <label>Email Address</label>
            <input
              type="email"
              className="profile-soft-input"
              value={user?.email || ""}
              readOnly
              disabled
              style={{ opacity: 0.7, cursor: "not-allowed" }}
            />
          </div>

          <div className="profile-field">
            <label>Phone Number</label>
            <input
              type="text"
              className="profile-soft-input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          <div className="profile-field">
            <label>Home Address (Alexandria)</label>
            <input
              type="text"
              className="profile-soft-input"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </div>
        </div>

        <div style={{ marginTop: "28px", display: "flex", justifyContent: "flex-end" }}>
          <button
            type="submit"
            className="customer-primary-btn"
            style={{ padding: "12px 28px", fontSize: "15px" }}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}