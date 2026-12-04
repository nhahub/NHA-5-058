// import { useState } from "react";
// import { Link, useSearchParams } from "react-router-dom";

// export const PROVIDERS_DATA = [
//   {
//     id: "1",
//     name: "Ahmed Hassan",
//     specialty: "AC Maintenance & Cooling",
//     rating: 4.9,
//     reviewsCount: 42,
//     location: "Smouha, Alexandria",
//     hourlyRate: "350 EGP",
//     bio: "Certified HVAC technician with 8+ years of experience in split and central AC systems.",
//   },
//   {
//     id: "2",
//     name: "Mahmoud Ali",
//     specialty: "Plumbing & Leak Repair",
//     rating: 4.8,
//     reviewsCount: 35,
//     location: "Gleem, Alexandria",
//     hourlyRate: "200 EGP",
//     bio: "Specialist in modern plumbing installations, leak detection, and water heaters.",
//   },
//   {
//     id: "3",
//     name: "Omar Tarek",
//     specialty: "Electrical Services",
//     rating: 4.7,
//     reviewsCount: 28,
//     location: "Sidi Gaber, Alexandria",
//     hourlyRate: "250 EGP",
//     bio: "Licensed residential electrician handling panels, smart lighting, and emergency faults.",
//   },
//   {
//     id: "4",
//     name: "Kareem Adel",
//     specialty: "Carpentry & Furniture",
//     rating: 4.9,
//     reviewsCount: 19,
//     location: "Miami, Alexandria",
//     hourlyRate: "220 EGP",
//     bio: "Skilled carpenter for custom woodwork, door locks, and kitchen cabinet repairs.",
//   },
// ];

// export default function SearchResults() {
//   const [searchParams, setSearchParams] = useSearchParams();
//   const initialQuery = searchParams.get("q") || "";
//   const [query, setQuery] = useState(initialQuery);

//   const results = PROVIDERS_DATA.filter(
//     (p) =>
//       p.name.toLowerCase().includes(query.toLowerCase()) ||
//       p.specialty.toLowerCase().includes(query.toLowerCase()) ||
//       p.location.toLowerCase().includes(query.toLowerCase())
//   );

//   const handleSearch = (e) => {
//     e.preventDefault();
//     setSearchParams(query ? { q: query } : {});
//   };

//   return (
//     <div className="public-container">
//       <h1 className="section-heading">Find Service Providers</h1>

//       {/* Search Bar */}
//       <form
//         onSubmit={handleSearch}
//         style={{ display: "flex", gap: "10px", maxWidth: "600px", marginBottom: "28px" }}
//       >
//         <input
//           type="text"
//           placeholder="Search by specialty, technician name, or area..."
//           value={query}
//           onChange={(e) => setQuery(e.target.value)}
//           style={{
//             flex: 1,
//             padding: "10px 14px",
//             borderRadius: "8px",
//             border: "1px solid #cbd5e1",
//             backgroundColor: "#ffffff",
//             color: "#0f172a",
//             fontSize: "14px",
//           }}
//         />
//         <button type="submit" className="btn-primary">
//           Search
//         </button>
//       </form>

//       <p style={{ color: "#64748b", marginBottom: "20px", fontSize: "14px" }}>
//         Showing {results.length} verified technician(s)
//       </p>

//       <div className="cards-grid">
//         {results.map((provider) => (
//           <div key={provider.id} className="service-card">
//             <div>
//               <span className="service-category-badge">{provider.specialty}</span>
//               <h3 style={{ fontSize: "19px", margin: "12px 0 4px 0" }}>{provider.name}</h3>
//               <div style={{ color: "#f59e0b", fontSize: "14px", fontWeight: "600" }}>
//                 ★ {provider.rating} ({provider.reviewsCount} reviews)
//               </div>
//               <p style={{ color: "#64748b", fontSize: "13px", marginTop: "6px" }}>
//                 Location: {provider.location}
//               </p>
//               <p style={{ color: "#475569", fontSize: "14px", marginTop: "10px", lineHeight: "1.4" }}>
//                 {provider.bio}
//               </p>
//             </div>

//             <div>
//               <div style={{ fontWeight: "700", marginBottom: "12px" }}>
//                 Visit Fee: {provider.hourlyRate}
//               </div>
//               <Link
//                 to={`/provider/${provider.id}`}
//                 className="btn-primary"
//                 style={{ display: "block", textAlign: "center" }}
//               >
//                 View Profile & Book
//               </Link>
//             </div>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }


import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  collection,
  getDocs,
  query as firestoreQuery,
  where,
} from "firebase/firestore";

import { db } from "../../firebase";
import { SPECIALTIES } from "../../constants/specialties";

// Temporarily preserved because ProviderProfile still imports it.
// It is NOT used to display Search Results.
export const PROVIDERS_DATA = [
  {
    id: "1",
    name: "Ahmed Hassan",
    specialty: "AC Maintenance & Cooling",
    rating: 4.9,
    reviewsCount: 42,
    location: "Smouha, Alexandria",
    hourlyRate: "350 EGP",
    bio: "Certified HVAC technician with 8+ years of experience in split and central AC systems.",
  },
  {
    id: "2",
    name: "Mahmoud Ali",
    specialty: "Plumbing & Leak Repair",
    rating: 4.8,
    reviewsCount: 35,
    location: "Gleem, Alexandria",
    hourlyRate: "200 EGP",
    bio: "Specialist in modern plumbing installations, leak detection, and water heaters.",
  },
  {
    id: "3",
    name: "Omar Tarek",
    specialty: "Electrical Services",
    rating: 4.7,
    reviewsCount: 28,
    location: "Sidi Gaber, Alexandria",
    hourlyRate: "250 EGP",
    bio: "Licensed residential electrician handling panels, smart lighting, and emergency faults.",
  },
  {
    id: "4",
    name: "Kareem Adel",
    specialty: "Carpentry & Furniture",
    rating: 4.9,
    reviewsCount: 19,
    location: "Miami, Alexandria",
    hourlyRate: "220 EGP",
    bio: "Skilled carpenter for custom woodwork, door locks, and kitchen cabinet repairs.",
  },
];

const getSpecialtyLabel = (value) =>
  SPECIALTIES.find((s) => s.value === value)?.label || value || "Not set";

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get("q") || "";

  const [query, setQuery] = useState(initialQuery);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadSearchData = async () => {
      try {
        setLoading(true);
        setError("");

        const activeServicesQuery = firestoreQuery(
          collection(db, "services"),
          where("active", "==", true)
        );

        const [providersSnapshot, servicesSnapshot] =
          await Promise.all([
            getDocs(collection(db, "providers")),
            getDocs(activeServicesQuery),
          ]);

        if (cancelled) return;

        // Group active services by provider ID.
        const servicesByProvider = new Map();

        servicesSnapshot.docs.forEach((serviceDoc) => {
          const service = {
            id: serviceDoc.id,
            ...serviceDoc.data(),
          };

          const providerId = service.providerId;

          if (!providerId) return;

          if (!servicesByProvider.has(providerId)) {
            servicesByProvider.set(providerId, []);
          }

          servicesByProvider.get(providerId).push(service);
        });

        // Connect each provider with their active services.
        const providersData = providersSnapshot.docs
          .map((providerDoc) => {
            const provider = {
              id: providerDoc.id,
              ...providerDoc.data(),
            };

            return {
              ...provider,
              services: servicesByProvider.get(provider.id) || [],
            };
          })
          // Only show providers with active services.
          .filter((provider) => provider.services.length > 0);

        setProviders(providersData);
      } catch (err) {
        console.error("Error loading search results:", err);

        if (!cancelled) {
          setError(
            "Could not load service providers. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadSearchData();

    return () => {
      cancelled = true;
    };
  }, []);

  const normalizedQuery = query.trim().toLowerCase();

  const results = providers.filter((provider) => {
    if (!normalizedQuery) return true;

    const specialty = getSpecialtyLabel(
      provider.specialty
    ).toLowerCase();

    const providerName = (
      provider.fullName || ""
    ).toLowerCase();

    const location = (
      provider.location || ""
    ).toLowerCase();

    const bio = (
      provider.bio || ""
    ).toLowerCase();

    const specialtyValue = (
      provider.specialty || ""
    ).toLowerCase();

    const matchingService = provider.services.some(
      (service) =>
        (service.title || "").toLowerCase().includes(normalizedQuery) ||
        (service.category || "").toLowerCase().includes(normalizedQuery) ||
        (service.description || "").toLowerCase().includes(normalizedQuery)
    );

    return (
      providerName.includes(normalizedQuery) ||
      specialty.includes(normalizedQuery) ||
      specialtyValue.includes(normalizedQuery) ||
      location.includes(normalizedQuery) ||
      bio.includes(normalizedQuery) ||
      matchingService
    );
  });

  const handleSearch = (e) => {
    e.preventDefault();

    setSearchParams(
      query.trim() ? { q: query.trim() } : {}
    );
  };

  return (
    <div className="public-container">
      <h1 className="section-heading">
        Find Service Providers
      </h1>

      {/* Search Bar */}
      <form
        onSubmit={handleSearch}
        style={{
          display: "flex",
          gap: "10px",
          maxWidth: "600px",
          marginBottom: "28px",
        }}
      >
        <input
          type="text"
          placeholder="Search by specialty, technician name, or area..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{
            flex: 1,
            padding: "10px 14px",
            borderRadius: "8px",
            border: "1px solid #cbd5e1",
            backgroundColor: "#ffffff",
            color: "#0f172a",
            fontSize: "14px",
          }}
        />

        <button type="submit" className="btn-primary">
          Search
        </button>
      </form>

      {loading && (
        <p style={{ color: "#64748b", fontSize: "14px" }}>
          Loading service providers...
        </p>
      )}

      {error && (
        <p style={{ color: "#dc2626", fontSize: "14px" }}>
          {error}
        </p>
      )}

      {!loading && !error && (
        <>
          <p
            style={{
              color: "#64748b",
              marginBottom: "20px",
              fontSize: "14px",
            }}
          >
            Showing {results.length} technician(s)
          </p>

          {results.length === 0 && (
            <p style={{ color: "#475569", fontSize: "15px" }}>
              No service providers found. Try a different search.
            </p>
          )}

          <div className="cards-grid">
            {results.map((provider) => {
              const hourlyRate = Number.parseFloat(
                provider.hourlyRate
              );

              return (
                <div key={provider.id} className="service-card">
                  <div>
                    <span className="service-category-badge">
                      {getSpecialtyLabel(provider.specialty)}
                    </span>

                    <h3
                      style={{
                        fontSize: "19px",
                        margin: "12px 0 4px 0",
                      }}
                    >
                      {provider.fullName || "Service Provider"}
                    </h3>

                    <div
                      style={{
                        color: "#f59e0b",
                        fontSize: "14px",
                        fontWeight: "600",
                      }}
                    >
                      {provider.reviewsCount > 0
                        ? `★ ${provider.rating} (${provider.reviewsCount} reviews)`
                        : "New provider"}
                    </div>

                    {provider.location && (
                      <p
                        style={{
                          color: "#64748b",
                          fontSize: "13px",
                          marginTop: "6px",
                        }}
                      >
                        Location: {provider.location}
                      </p>
                    )}

                    {provider.bio && (
                      <p
                        style={{
                          color: "#475569",
                          fontSize: "14px",
                          marginTop: "10px",
                          lineHeight: "1.4",
                        }}
                      >
                        {provider.bio}
                      </p>
                    )}

                    <div style={{ marginTop: "12px" }}>
                      <p
                        style={{
                          fontSize: "13px",
                          fontWeight: "600",
                          marginBottom: "6px",
                        }}
                      >
                        Available Services:
                      </p>

                      {provider.services.map((service) => (
                        <p
                          key={service.id}
                          style={{
                            color: "#475569",
                            fontSize: "13px",
                            marginBottom: "4px",
                          }}
                        >
                          • {service.title}
                        </p>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div
                      style={{
                        fontWeight: "700",
                        marginBottom: "12px",
                      }}
                    >
                      Visit Fee:{" "}
                      {Number.isFinite(hourlyRate) && hourlyRate > 0
                        ? `${hourlyRate.toLocaleString("en-EG")} EGP`
                        : "Not set"}
                    </div>

                    <Link
                      to={`/provider/${provider.id}`}
                      className="btn-primary"
                      style={{
                        display: "block",
                        textAlign: "center",
                      }}
                    >
                      View Profile & Book
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
