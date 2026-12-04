// import { useState } from "react";
// import { useOutletContext } from "react-router-dom";
// import { formatProviderCurrency } from "./providerMockData";

// const EMPTY_FORM = {
//   title: "",
//   category: "",
//   description: "",
//   price: "",
// };

// const SERVICE_CATEGORIES = [
//   "AC Maintenance",
//   "Appliance Repair",
//   "Carpentry",
//   "Cleaning",
//   "Electrical",
//   "Gardening",
//   "Painting",
//   "Plumbing",
//   "Other",
// ];

// function getNextServiceId(services) {
//   const nextNumber =
//     services.reduce((highest, service) => {
//       const serviceNumber = Number(service.id.match(/\d+$/)?.[0] || 0);
//       return Math.max(highest, serviceNumber);
//     }, 0) + 1;

//   return `SVC-${String(nextNumber).padStart(3, "0")}`;
// }

// export default function MyServices() {
//   const { services, setServices } = useOutletContext();
//   const [isFormOpen, setIsFormOpen] = useState(false);
//   const [editingServiceId, setEditingServiceId] = useState(null);
//   const [formData, setFormData] = useState(EMPTY_FORM);
//   const [formError, setFormError] = useState("");
//   const [notice, setNotice] = useState("");

//   const openAddForm = () => {
//     setEditingServiceId(null);
//     setFormData(EMPTY_FORM);
//     setFormError("");
//     setNotice("");
//     setIsFormOpen(true);
//   };

//   const openEditForm = (service) => {
//     setEditingServiceId(service.id);
//     setFormData({
//       title: service.title,
//       category: service.category,
//       description: service.description,
//       price: String(service.price),
//     });
//     setFormError("");
//     setNotice("");
//     setIsFormOpen(true);
//   };

//   const closeForm = () => {
//     setIsFormOpen(false);
//     setEditingServiceId(null);
//     setFormData(EMPTY_FORM);
//     setFormError("");
//   };

//   const handleSubmit = (event) => {
//     event.preventDefault();

//     const title = formData.title.trim();
//     const category = formData.category.trim();
//     const description = formData.description.trim();
//     const price = Number(formData.price);

//     if (!title || !category || !description || formData.price === "") {
//       setFormError("Complete all fields before saving the service.");
//       return;
//     }

//     if (!Number.isFinite(price) || price < 0) {
//       setFormError("Enter a valid price of zero or more EGP.");
//       return;
//     }

//     const serviceDetails = { title, category, description, price };

//     if (editingServiceId) {
//       setServices((currentServices) =>
//         currentServices.map((service) =>
//           service.id === editingServiceId
//             ? { ...service, ...serviceDetails }
//             : service,
//         ),
//       );
//       setNotice("Service updated.");
//     } else {
//       setServices((currentServices) => [
//         ...currentServices,
//         {
//           id: getNextServiceId(currentServices),
//           ...serviceDetails,
//           active: true,
//         },
//       ]);
//       setNotice("Service added.");
//     }

//     setIsFormOpen(false);
//     setEditingServiceId(null);
//     setFormData(EMPTY_FORM);
//     setFormError("");
//   };

//   const updateField = (event) => {
//     const { name, value } = event.target;
//     setFormData((currentData) => ({ ...currentData, [name]: value }));
//     setFormError("");
//   };

//   const toggleAvailability = (serviceId) => {
//     setServices((currentServices) =>
//       currentServices.map((service) =>
//         service.id === serviceId
//           ? { ...service, active: !service.active }
//           : service,
//       ),
//     );
//   };

//   const deleteService = (serviceId) => {
//     setServices((currentServices) =>
//       currentServices.filter((service) => service.id !== serviceId),
//     );
//     setNotice("Service deleted.");
//     if (editingServiceId === serviceId) {
//       closeForm();
//     }
//   };

//   return (
//     <div className="provider-page">
//       <header className="provider-page-header">
//         <div>
//           <h1>My Services</h1>
//           <p>Manage the services customers can request from you.</p>
//         </div>
//         <button
//           type="button"
//           className="provider-button provider-button--primary"
//           onClick={openAddForm}
//         >
//           <i className="fa-solid fa-plus" aria-hidden="true" />
//           Add Service
//         </button>
//       </header>

//       {notice && (
//         <p className="provider-alert provider-alert--success" role="status">
//           {notice}
//         </p>
//       )}

//       {isFormOpen && (
//         <section className="provider-card provider-service-form-card">
//           <div className="provider-card-header">
//             <div>
//               <h2 className="provider-card-title">
//                 {editingServiceId ? "Edit Service" : "Add a Service"}
//               </h2>
//               <p className="provider-card-subtitle">
//                 Service details are kept in page state for this demo.
//               </p>
//             </div>
//             <button
//               type="button"
//               className="provider-icon-button"
//               aria-label="Close service form"
//               onClick={closeForm}
//             >
//               <i className="fa-solid fa-xmark" aria-hidden="true" />
//             </button>
//           </div>

//           {formError && (
//             <p className="provider-alert provider-alert--error" role="alert">
//               {formError}
//             </p>
//           )}

//           <form className="provider-form-grid" onSubmit={handleSubmit}>
//             <div className="provider-field">
//               <label htmlFor="service-title">Service title</label>
//               <input
//                 id="service-title"
//                 name="title"
//                 type="text"
//                 value={formData.title}
//                 onChange={updateField}
//                 className="provider-input"
//                 maxLength={80}
//                 required
//               />
//             </div>
//             <div className="provider-field">
//               <label htmlFor="service-category">Category</label>
//               <select
//                 id="service-category"
//                 name="category"
//                 value={formData.category}
//                 onChange={updateField}
//                 className="provider-input"
//                 required
//               >
//                 <option value="">Select a category</option>
//                 {SERVICE_CATEGORIES.map((category) => (
//                   <option value={category} key={category}>
//                     {category}
//                   </option>
//                 ))}
//                 {!SERVICE_CATEGORIES.includes(formData.category) &&
//                   formData.category && (
//                     <option value={formData.category}>{formData.category}</option>
//                   )}
//               </select>
//             </div>
//             <div className="provider-field">
//               <label htmlFor="service-price">Price (EGP)</label>
//               <input
//                 id="service-price"
//                 name="price"
//                 type="number"
//                 min="0"
//                 step="1"
//                 value={formData.price}
//                 onChange={updateField}
//                 className="provider-input"
//                 required
//               />
//             </div>
//             <div className="provider-field provider-field--full">
//               <label htmlFor="service-description">Description</label>
//               <textarea
//                 id="service-description"
//                 name="description"
//                 value={formData.description}
//                 onChange={updateField}
//                 className="provider-input provider-textarea"
//                 rows="3"
//                 maxLength={400}
//                 required
//               />
//             </div>
//             <div className="provider-form-actions provider-field--full">
//               <button
//                 type="button"
//                 className="provider-button provider-button--secondary"
//                 onClick={closeForm}
//               >
//                 Cancel
//               </button>
//               <button
//                 type="submit"
//                 className="provider-button provider-button--primary"
//               >
//                 {editingServiceId ? "Save Changes" : "Add Service"}
//               </button>
//             </div>
//           </form>
//         </section>
//       )}

//       <section className="provider-service-grid" aria-label="Provider services">
//         {services.map((service) => (
//           <article className="provider-card provider-service-card" key={service.id}>
//             <div className="provider-service-card-top">
//               <span className="provider-category-badge">{service.category}</span>
//               <span
//                 className={`provider-status ${
//                   service.active
//                     ? "provider-status--active"
//                     : "provider-status--inactive"
//                 }`}
//               >
//                 {service.active ? "Available" : "Unavailable"}
//               </span>
//             </div>
//             <div>
//               <h2 className="provider-service-title">{service.title}</h2>
//               <p className="provider-service-description">{service.description}</p>
//             </div>
//             <p className="provider-service-price">
//               {formatProviderCurrency(service.price)}
//             </p>
//             <div className="provider-service-controls">
//               <label className="provider-toggle">
//                 <input
//                   type="checkbox"
//                   checked={service.active}
//                   onChange={() => toggleAvailability(service.id)}
//                   aria-label={`Set ${service.title} ${
//                     service.active ? "unavailable" : "available"
//                   }`}
//                 />
//                 <span>{service.active ? "Available" : "Unavailable"}</span>
//               </label>
//               <div className="provider-action-group">
//                 <button
//                   type="button"
//                   className="provider-button provider-button--small provider-button--secondary"
//                   onClick={() => openEditForm(service)}
//                 >
//                   Edit
//                 </button>
//                 <button
//                   type="button"
//                   className="provider-button provider-button--small provider-button--danger"
//                   onClick={() => deleteService(service.id)}
//                   aria-label={`Delete ${service.title}`}
//                 >
//                   Delete
//                 </button>
//               </div>
//             </div>
//           </article>
//         ))}
//         {services.length === 0 && (
//           <div className="provider-card provider-empty-state">
//             <div className="provider-empty-icon" aria-hidden="true">
//               <i className="fa-solid fa-screwdriver-wrench" />
//             </div>
//             <h2>No services yet</h2>
//             <p>Add a service to show what you can help customers with.</p>
//             <button
//               type="button"
//               className="provider-button provider-button--primary"
//               onClick={openAddForm}
//             >
//               Add your first service
//             </button>
//           </div>
//         )}
//       </section>
//       <p className="provider-demo-note">
//         Service edits are temporary and reset when the page is refreshed.
//       </p>
//     </div>
//   );
// }



import { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../../firebase";
import { useAuth } from "../../context/AuthContext";
import { formatProviderCurrency } from "./providerMockData";

const EMPTY_FORM = {
  title: "",
  category: "",
  description: "",
  price: "",
};

const SERVICE_CATEGORIES = [
  "AC Maintenance",
  "Appliance Repair",
  "Carpentry",
  "Cleaning",
  "Electrical",
  "Gardening",
  "Painting",
  "Plumbing",
  "Other",
];

export default function MyServices() {
  const { user } = useAuth();

  const [services, setServices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [pageError, setPageError] = useState("");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!user?.uid) {
      setServices([]);
      setIsLoading(false);
      return;
    }

    const servicesQuery = query(
      collection(db, "services"),
      where("providerId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(
      servicesQuery,
      (snapshot) => {
        const providerServices = snapshot.docs.map((serviceDoc) => ({
          id: serviceDoc.id,
          ...serviceDoc.data(),
        }));

        setServices(providerServices);
        setPageError("");
        setIsLoading(false);
      },
      (error) => {
        console.error("Error loading services:", error);
        setPageError("Unable to load your services. Please try again.");
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  const openAddForm = () => {
    setEditingServiceId(null);
    setFormData(EMPTY_FORM);
    setFormError("");
    setNotice("");
    setIsFormOpen(true);
  };

  const openEditForm = (service) => {
    setEditingServiceId(service.id);
    setFormData({
      title: service.title,
      category: service.category,
      description: service.description,
      price: String(service.price),
    });
    setFormError("");
    setNotice("");
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingServiceId(null);
    setFormData(EMPTY_FORM);
    setFormError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const title = formData.title.trim();
    const category = formData.category.trim();
    const description = formData.description.trim();
    const price = Number(formData.price);

    if (!title || !category || !description || formData.price === "") {
      setFormError("Complete all fields before saving the service.");
      return;
    }

    if (!Number.isFinite(price) || price < 0) {
      setFormError("Enter a valid price of zero or more EGP.");
      return;
    }

    if (!user?.uid) {
      setFormError("You must be logged in to manage services.");
      return;
    }

    const serviceDetails = {
      title,
      category,
      description,
      price,
    };

    setIsSaving(true);
    setFormError("");
    setNotice("");

    try {
      if (editingServiceId) {
        await updateDoc(doc(db, "services", editingServiceId), {
          ...serviceDetails,
          updatedAt: serverTimestamp(),
        });

        setNotice("Service updated.");
      } else {
        await addDoc(collection(db, "services"), {
          providerId: user.uid,
          ...serviceDetails,
          active: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        setNotice("Service added.");
      }

      closeForm();
    } catch (error) {
      console.error("Error saving service:", error);
      setFormError("Unable to save the service. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const updateField = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));

    setFormError("");
  };

  const toggleAvailability = async (service) => {
    try {
      setPageError("");
      setNotice("");

      await updateDoc(doc(db, "services", service.id), {
        active: !service.active,
        updatedAt: serverTimestamp(),
      });

      setNotice("Service availability updated.");
    } catch (error) {
      console.error("Error updating service availability:", error);
      setPageError("Unable to update service availability.");
    }
  };

  const deleteService = async (serviceId) => {
    try {
      setPageError("");
      setNotice("");

      await deleteDoc(doc(db, "services", serviceId));

      setNotice("Service deleted.");

      if (editingServiceId === serviceId) {
        closeForm();
      }
    } catch (error) {
      console.error("Error deleting service:", error);
      setPageError("Unable to delete the service. Please try again.");
    }
  };

  return (
    <div className="provider-page">
      <header className="provider-page-header">
        <div>
          <h1>My Services</h1>
          <p>Manage the services customers can request from you.</p>
        </div>

        <button
          type="button"
          className="provider-button provider-button--primary"
          onClick={openAddForm}
          disabled={isSaving}
        >
          <i className="fa-solid fa-plus" aria-hidden="true" />
          Add Service
        </button>
      </header>

      {notice && (
        <p className="provider-alert provider-alert--success" role="status">
          {notice}
        </p>
      )}

      {pageError && (
        <p className="provider-alert provider-alert--error" role="alert">
          {pageError}
        </p>
      )}

      {isFormOpen && (
        <section className="provider-card provider-service-form-card">
          <div className="provider-card-header">
            <div>
              <h2 className="provider-card-title">
                {editingServiceId ? "Edit Service" : "Add a Service"}
              </h2>
              <p className="provider-card-subtitle">
                Your service details are saved securely.
              </p>
            </div>

            <button
              type="button"
              className="provider-icon-button"
              aria-label="Close service form"
              onClick={closeForm}
              disabled={isSaving}
            >
              <i className="fa-solid fa-xmark" aria-hidden="true" />
            </button>
          </div>

          {formError && (
            <p className="provider-alert provider-alert--error" role="alert">
              {formError}
            </p>
          )}

          <form className="provider-form-grid" onSubmit={handleSubmit}>
            <div className="provider-field">
              <label htmlFor="service-title">Service title</label>
              <input
                id="service-title"
                name="title"
                type="text"
                value={formData.title}
                onChange={updateField}
                className="provider-input"
                maxLength={80}
                required
              />
            </div>

            <div className="provider-field">
              <label htmlFor="service-category">Category</label>
              <select
                id="service-category"
                name="category"
                value={formData.category}
                onChange={updateField}
                className="provider-input"
                required
              >
                <option value="">Select a category</option>

                {SERVICE_CATEGORIES.map((category) => (
                  <option value={category} key={category}>
                    {category}
                  </option>
                ))}

                {!SERVICE_CATEGORIES.includes(formData.category) &&
                  formData.category && (
                    <option value={formData.category}>
                      {formData.category}
                    </option>
                  )}
              </select>
            </div>

            <div className="provider-field">
              <label htmlFor="service-price">Price (EGP)</label>
              <input
                id="service-price"
                name="price"
                type="number"
                min="0"
                step="1"
                value={formData.price}
                onChange={updateField}
                className="provider-input"
                required
              />
            </div>

            <div className="provider-field provider-field--full">
              <label htmlFor="service-description">Description</label>
              <textarea
                id="service-description"
                name="description"
                value={formData.description}
                onChange={updateField}
                className="provider-input provider-textarea"
                rows="3"
                maxLength={400}
                required
              />
            </div>

            <div className="provider-form-actions provider-field--full">
              <button
                type="button"
                className="provider-button provider-button--secondary"
                onClick={closeForm}
                disabled={isSaving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="provider-button provider-button--primary"
                disabled={isSaving}
              >
                {isSaving
                  ? "Saving..."
                  : editingServiceId
                    ? "Save Changes"
                    : "Add Service"}
              </button>
            </div>
          </form>
        </section>
      )}

      {isLoading ? (
        <div className="provider-card provider-empty-state">
          <p>Loading your services...</p>
        </div>
      ) : (
        <section
          className="provider-service-grid"
          aria-label="Provider services"
        >
          {services.map((service) => (
            <article
              className="provider-card provider-service-card"
              key={service.id}
            >
              <div className="provider-service-card-top">
                <span className="provider-category-badge">
                  {service.category}
                </span>

                <span
                  className={`provider-status ${
                    service.active
                      ? "provider-status--active"
                      : "provider-status--inactive"
                  }`}
                >
                  {service.active ? "Available" : "Unavailable"}
                </span>
              </div>

              <div>
                <h2 className="provider-service-title">
                  {service.title}
                </h2>

                <p className="provider-service-description">
                  {service.description}
                </p>
              </div>

              <p className="provider-service-price">
                {formatProviderCurrency(service.price)}
              </p>

              <div className="provider-service-controls">
                <label className="provider-toggle">
                  <input
                    type="checkbox"
                    checked={service.active}
                    onChange={() => toggleAvailability(service)}
                    aria-label={`Set ${service.title} ${
                      service.active ? "unavailable" : "available"
                    }`}
                  />

                  <span>
                    {service.active ? "Available" : "Unavailable"}
                  </span>
                </label>

                <div className="provider-action-group">
                  <button
                    type="button"
                    className="provider-button provider-button--small provider-button--secondary"
                    onClick={() => openEditForm(service)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="provider-button provider-button--small provider-button--danger"
                    onClick={() => deleteService(service.id)}
                    aria-label={`Delete ${service.title}`}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}

          {services.length === 0 && (
            <div className="provider-card provider-empty-state">
              <div className="provider-empty-icon" aria-hidden="true">
                <i className="fa-solid fa-screwdriver-wrench" />
              </div>

              <h2>No services yet</h2>

              <p>
                Add a service to show what you can help customers with.
              </p>

              <button
                type="button"
                className="provider-button provider-button--primary"
                onClick={openAddForm}
              >
                Add your first service
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
