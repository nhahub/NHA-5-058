// import { useState } from "react";
// import { Link } from "react-router-dom";

// const ALL_SERVICES = [
//   {
//     id: 1,
//     category: "Plumbing",
//     title: "Pipe & Leak Repair",
//     desc: "Fix kitchen, bathroom, and main water pipe leaks with warranty.",
//     price: "200 EGP",
//   },
//   {
//     id: 2,
//     category: "Plumbing",
//     title: "Water Heater Installation",
//     desc: "Safe installation and maintenance for electric and gas water heaters.",
//     price: "300 EGP",
//   },
//   {
//     id: 3,
//     category: "Electrical",
//     title: "Electrical Panel & Wiring",
//     desc: "Circuit breaker replacement, short-circuit repair, and full wiring.",
//     price: "250 EGP",
//   },
//   {
//     id: 4,
//     category: "Electrical",
//     title: "Lighting & Chandelier Setup",
//     desc: "Indoor and outdoor LED lighting, switches, and ceiling fans.",
//     price: "180 EGP",
//   },
//   {
//     id: 5,
//     category: "AC Maintenance",
//     title: "AC Gas Refill & Cooling Check",
//     desc: "Freon recharge, pressure check, and compressor diagnostics.",
//     price: "400 EGP",
//   },
//   {
//     id: 6,
//     category: "AC Maintenance",
//     title: "AC Deep Cleaning",
//     desc: "Complete indoor and outdoor unit wash for better airflow.",
//     price: "300 EGP",
//   },
//   {
//     id: 7,
//     category: "Carpentry",
//     title: "Door Locks & Hinges Repair",
//     desc: "Wooden door alignment, lock replacement, and cabinet repairs.",
//     price: "220 EGP",
//   },
//   {
//     id: 8,
//     category: "Cleaning",
//     title: "Deep Home Cleaning",
//     desc: "Full apartment sanitization, kitchen degreasing, and floor care.",
//     price: "500 EGP",
//   },
// ];

// export default function Services() {
//   const [selectedCategory, setSelectedCategory] = useState("All");

//   const categories = ["All", "Plumbing", "Electrical","Painting", "AC Maintenance", "Carpentry", "Cleaning", "Appliance Repair" , "Gardening", "Moving&Packing","Insects Control"];

//   const filtered =
//     selectedCategory === "All"
//       ? ALL_SERVICES
//       : ALL_SERVICES.filter((s) => s.category === selectedCategory);

//   return (
//     <div className="public-container">
//       <h1 className="section-heading">All Home Maintenance Services</h1>
//       <p style={{ color: "#475569", marginBottom: "24px" }}>
//         Browse our verified maintenance categories and book trusted technicians in Alexandria.
//       </p>

//       {/* Category Filter Buttons */}
//       <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "28px" }}>
//         {categories.map((cat) => (
//           <button
//             key={cat}
//             onClick={() => setSelectedCategory(cat)}
//             className={selectedCategory === cat ? "btn-primary" : "btn-outline"}
//             style={{ cursor: "pointer" }}
//           >
//             {cat}
//           </button>
//         ))}
//       </div>

//       <div className="cards-grid">
//         {filtered.map((service) => (
//           <div key={service.id} className="service-card">
//             <div>
//               <span className="service-category-badge">{service.category}</span>
//               <h3 style={{ fontSize: "18px", margin: "12px 0 8px 0" }}>{service.title}</h3>
//               <p style={{ color: "#475569", fontSize: "14px", lineHeight: "1.5" }}>
//                 {service.desc}
//               </p>
//             </div>

//             <div>
//               <div style={{ fontWeight: "700", color: "#0f172a", marginBottom: "12px" }}>
//                 Starting from {service.price}
//               </div>
//               <Link
//                 to={`/search?q=${encodeURIComponent(service.category)}`}
//                 className="btn-primary"
//                 style={{ display: "block", textAlign: "center" }}
//               >
//                 Book Now
//               </Link>
//             </div>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }


import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  collection,
  query,
  where,
  onSnapshot,
} from "firebase/firestore";

import { db } from "../../firebase";

export default function Services() {
  const [services, setServices] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const categories = [
    "All",
    "Plumbing",
    "Electrical",
    "Painting",
    "AC Maintenance",
    "Carpentry",
    "Cleaning",
    "Appliance Repair",
    "Gardening",
    "Moving&Packing",
    "Insects Control",
  ];

  useEffect(() => {
    const servicesQuery = query(
      collection(db, "services"),
      where("active", "==", true)
    );

    const unsubscribe = onSnapshot(
      servicesQuery,
      (snapshot) => {
        const servicesData = snapshot.docs.map((serviceDoc) => ({
          id: serviceDoc.id,
          ...serviceDoc.data(),
        }));

        setServices(servicesData);
        setError("");
        setIsLoading(false);
      },
      (error) => {
        console.error("Error loading public services:", error);
        setError("Unable to load services. Please try again.");
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const filtered =
    selectedCategory === "All"
      ? services
      : services.filter(
          (service) => service.category === selectedCategory
        );

  return (
    <div className="public-container">
      <h1 className="section-heading">
        All Home Maintenance Services
      </h1>

      <p style={{ color: "#475569", marginBottom: "24px" }}>
        Browse our verified maintenance categories and book trusted technicians in Alexandria.
      </p>

      {/* Category Filter Buttons */}
      <div
        style={{
          display: "flex",
          gap: "10px",
          flexWrap: "wrap",
          marginBottom: "28px",
        }}
      >
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={
              selectedCategory === cat
                ? "btn-primary"
                : "btn-outline"
            }
            style={{ cursor: "pointer" }}
          >
            {cat}
          </button>
        ))}
      </div>

      {isLoading ? (
        <p>Loading services...</p>
      ) : error ? (
        <p role="alert" style={{ color: "#dc2626" }}>
          {error}
        </p>
      ) : filtered.length === 0 ? (
        <p style={{ color: "#475569" }}>
          No services available in this category yet.
        </p>
      ) : (
        <div className="cards-grid">
          {filtered.map((service) => (
            <div key={service.id} className="service-card">
              <div>
                <span className="service-category-badge">
                  {service.category}
                </span>

                <h3
                  style={{
                    fontSize: "18px",
                    margin: "12px 0 8px 0",
                  }}
                >
                  {service.title}
                </h3>

                <p
                  style={{
                    color: "#475569",
                    fontSize: "14px",
                    lineHeight: "1.5",
                  }}
                >
                  {service.description}
                </p>
              </div>

              <div>
                <div
                  style={{
                    fontWeight: "700",
                    color: "#0f172a",
                    marginBottom: "12px",
                  }}
                >
                  Starting from{" "}
                  {Number(service.price).toLocaleString("en-EG")} EGP
                </div>

                <Link
                  to={`/search?q=${encodeURIComponent(service.category)}`}
                  className="btn-primary"
                  style={{
                    display: "block",
                    textAlign: "center",
                  }}
                >
                  Book Now
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
