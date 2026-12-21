import React, { useCallback, useEffect, useMemo, useState } from "react";
import "./App.css";
import "./Admin.css";
import "./VehicleSlider.css";
import BrandLogo from "./components/BrandLogo";
import heroImg from "./assets/HeroImg.png";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const HAPPY_CUSTOMERS_STORAGE_KEY = "eshwari_happy_customers_v1";
const ADMIN_PORTAL_SLUG = "portal-em-9x7k2m-access";
const AUTO_SYNC_INTERVAL_MS = 15000;

const isAdminPortalHash = () => {
  const hash = (window.location.hash || "").toLowerCase();
  const target = `#${ADMIN_PORTAL_SLUG.toLowerCase()}`;
  const slashTarget = `#/${ADMIN_PORTAL_SLUG.toLowerCase()}`;
  return (
    hash === target ||
    hash === slashTarget ||
    hash.startsWith(`${slashTarget}/`)
  );
};

// PDF routes require the admin session cookie.
const adminPdfUrl = (vehicleId, download = false) =>
  `${API_URL}/api/vehicles/${vehicleId}/pdf${download ? "?download=1" : ""}`;

const defaultHappyCustomers = [
  {
    id: "hc-1",
    caption: "Happy Customer Delivery — Navi Mumbai",
    image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=900",
    fromApi: false
  },
  {
    id: "hc-2",
    caption: "Car Finance & Handover — Vashi",
    image: "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=900",
    fromApi: false
  },
  {
    id: "hc-3",
    caption: "Commercial & Family Vehicle Delivery",
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=900",
    fromApi: false
  }
];

const insurancePartners = [
  {
    name: "HDFC ERGO General Insurance",
    tag: "Motor & Health",
    image: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=700"
  },
  {
    name: "ICICI Lombard General Insurance",
    tag: "Car, Two-Wheeler & Health",
    image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=700"
  },
  {
    name: "Bajaj Allianz General Insurance",
    tag: "Comprehensive Motor Cover",
    image: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=700"
  },
  {
    name: "Tata AIG General Insurance",
    tag: "Private & Commercial Vehicles",
    image: "https://images.unsplash.com/photo-1521791136064-7986c2920216?w=700"
  },
  {
    name: "The New India Assurance",
    tag: "Trusted Public Sector Cover",
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=700"
  },
  {
    name: "Star Health Insurance",
    tag: "Family Health Protection",
    image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=700"
  }
];

const faqItems = [
  {
    q: "How can I apply for a loan?",
    a: "You can apply for a loan by visiting our website and filling out the online application form, or by contacting our office directly. Our team will guide you through the application process and help you gather the necessary documents."
  },
  {
    q: "What documents are required for a loan application?",
    a: "The documents required may vary based on the type of loan, but typically include proof of identity, proof of address, income documents, and bank statements. Our team will provide you with a detailed list based on your loan application."
  },
  {
    q: "How long does it take to get a loan approved?",
    a: "The loan approval time varies depending on the type of loan and the completeness of your application. Generally, it takes a few days to a couple of weeks. Our team strives to process applications as quickly as possible."
  },
  {
    q: "Do you offer insurance services?",
    a: "Yes, Eshwari Enterprisess offers a range of insurance services including Health Insurance, Vehicle Insurance, and Motor Insurance. We provide comprehensive coverage options to protect you and your assets."
  },
  {
    q: "Can I get a loan for a commercial vehicle?",
    a: "Yes, we specialize in providing loans for commercial vehicles, including MPVs and other passenger vehicles. We offer end-to-end assistance from financing to vehicle procurement."
  },
  {
    q: "How can I contact customer support?",
    a: "You can contact us by phone at +91 9664333442, by email at info@eshwarienterprisess.com, or by visiting our office in Vashi / Navi Mumbai. You can also reach out through our website's contact form or WhatsApp."
  },
  {
    q: "What makes Eshwari Enterprisess different from other financial service providers?",
    a: "Our decade-long experience, customer-centric approach, and comprehensive financial solutions set us apart. We provide personalized services and end-to-end solutions to ensure a seamless experience for our clients."
  }
];

const emptyVehicle = {
  type: "Cars",
  name: "",
  model: "",
  year: new Date().getFullYear(),
  price: "",
  kilometers: "",
  owner: "",
  colour: "",
  transmission: "",
  fuel: "",
  location: "",
  dealer: "",
  dealerWhatsApp: "",
  registrationNo: "",
  fitness: "",
  permit: "",
  tax: "",
  puc: "",
  insurance: "",
  published: false
};

const fieldList = [
  ["name", "Vehicle name", "text", true],
  ["model", "Model / Variant", "text"],
  ["year", "Manufacturing year", "number"],
  ["price", "Price (₹)", "number", true],
  ["kilometers", "Kilometers driven", "text"],
  ["owner", "Previous owners", "text"],
  ["colour", "Colour", "text"],
  ["transmission", "Transmission", "text"],
  ["fuel", "Fuel type", "text"],
  ["location", "Location", "text"],
  ["dealer", "Dealer name", "text"],
  ["dealerWhatsApp", "Dealer WhatsApp Number", "tel"],
  ["registrationNo", "Registration number", "text"],
  ["fitness", "Fitness validity", "text"],
  ["permit", "Permit validity", "text"],
  ["tax", "Tax validity", "text"],
  ["puc", "PUC validity", "text"],
  ["insurance", "Insurance validity", "text"]
];

function formatPrice(price) {
  return "₹" + Number(price || 0).toLocaleString("en-IN");
}

function vehicleImage(vehicle) {
  return vehicle.images?.[0] || vehicle.image || heroImg;
}

function normalizeHappyCustomers(list) {
  return (Array.isArray(list) ? list : [])
    .map((item, idx) => ({
      id: String(item._id || item.id || `hc-item-${idx}`),
      caption: item.caption || item.title || "Happy Customer",
      image: item.image || item.imageUrl || item.url || "",
      fromApi: Boolean(item._id)
    }))
    .filter(item => item.image);
}

function readStoredHappyCustomers() {
  try {
    const raw = localStorage.getItem(HAPPY_CUSTOMERS_STORAGE_KEY);
    if (raw === null) return defaultHappyCustomers;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return defaultHappyCustomers;
  }
}

function writeStoredHappyCustomers(items) {
  try {
    localStorage.setItem(HAPPY_CUSTOMERS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors if large base64 images are saved
  }
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
}

function VehicleForm({ initialVehicle, onClose, onSaved }) {
  const [form, setForm] = useState(() => ({
    ...emptyVehicle,
    ...(initialVehicle || {}),
    type: "Cars",
    published: Boolean(initialVehicle?.published)
  }));
  const [imageFiles, setImageFiles] = useState([]);
  const [pdfFile, setPdfFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const update = (key, value) => setForm(current => ({ ...current, [key]: value }));

  const submit = async event => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const body = new FormData();
      Object.entries(form).forEach(([key, value]) => body.append(key, String(value ?? "")));
      imageFiles.forEach(file => body.append("images", file));
      if (pdfFile) body.append("vehiclePdf", pdfFile);

      const editing = Boolean(initialVehicle?._id);
      const response = await fetch(
        editing ? `${API_URL}/api/vehicles/${initialVehicle._id}` : `${API_URL}/api/vehicles`,
        {
          method: editing ? "PUT" : "POST",
          credentials: "include",
          body
        }
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Could not save vehicle.");
      await onSaved();
      onClose();
    } catch (err) {
      setError(err.message || "Unable to save vehicle.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="admin-modal-backdrop"
      onMouseDown={event => event.target === event.currentTarget && !saving && onClose()}
    >
      <section className="admin-form-modal">
        <div className="admin-form-heading">
          <div>
            <span className="admin-eyebrow">VEHICLE MANAGEMENT</span>
            <h2>{initialVehicle ? "Edit Vehicle" : "Add New Vehicle"}</h2>
          </div>
          <button type="button" className="admin-icon-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={submit}>
          <div className="admin-form-grid">
            <label>Category
              <select value={form.type} onChange={e => update("type", e.target.value)}>
                <option value="Cars">Cars</option>
              </select>
            </label>
            {fieldList.map(([key, label, type, required]) => (
              <label key={key}>{label}
                <input
                  type={type}
                  value={form[key] ?? ""}
                  required={Boolean(required)}
                  min={type === "number" ? "0" : undefined}
                  onChange={e => update(key, e.target.value)}
                />
              </label>
            ))}
          </div>

          <div className="admin-upload-row">
            <label className="admin-upload-field">Vehicle images (up to 10)
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={e => setImageFiles(Array.from(e.target.files || []).slice(0, 10))}
              />
              <small>
                {imageFiles.length
                  ? `${imageFiles.length} image(s) selected. Uploading new images replaces the current gallery.`
                  : "Choose one or more images. Leave empty to keep existing images."}
              </small>
            </label>
            <label className="admin-upload-field">Vehicle PDF document
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={e => setPdfFile(e.target.files?.[0] || null)}
              />
              <small>{pdfFile ? pdfFile.name : "Optional. PDF only, maximum 15 MB."}</small>
              {initialVehicle?.pdfUrl && (
                <a href={adminPdfUrl(initialVehicle._id)} target="_blank" rel="noreferrer">View current PDF</a>
              )}
            </label>
          </div>

          <label className="admin-publish-toggle">
            <input
              type="checkbox"
              checked={Boolean(form.published)}
              onChange={e => update("published", e.target.checked)}
            />
            Publish this vehicle on the public website
          </label>
          {error && <p className="admin-error" role="alert">{error}</p>}
          <div className="admin-form-actions">
            <button type="button" className="admin-secondary-btn" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="admin-primary-btn" disabled={saving}>
              {saving ? "Saving..." : initialVehicle ? "Save Changes" : "Add Vehicle"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function AdminDashboard({ onLogout, onDataChange }) {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [happyCustomers, setHappyCustomers] = useState(() => readStoredHappyCustomers());
  const [hcCaption, setHcCaption] = useState("");
  const [hcFiles, setHcFiles] = useState([]);
  const [hcSaving, setHcSaving] = useState(false);
  const [hcStatus, setHcStatus] = useState("");

  const notifyPublicSync = useCallback(async () => {
    if (typeof onDataChange === "function") {
      await onDataChange();
    }
  }, [onDataChange]);

  const loadVehicles = useCallback(async (syncPublic = false) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/api/vehicles/admin`, {
        credentials: "include",
        cache: "no-store"
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Could not load vehicles");
      setVehicles(Array.isArray(data) ? data : data.vehicles || []);
      if (syncPublic) await notifyPublicSync();
    } catch (err) {
      setError(err.message || "Unable to load admin vehicles.");
    } finally {
      setLoading(false);
    }
  }, [notifyPublicSync]);

  const loadHappyCustomers = useCallback(async (syncPublic = false) => {
    try {
      const response = await fetch(`${API_URL}/api/happy-customers`, {
        credentials: "include",
        cache: "no-store"
      });
      if (!response.ok) return;
      const data = await response.json().catch(() => []);
      const rawList = Array.isArray(data) ? data : data.customers || data.items || [];
      const normalized = normalizeHappyCustomers(rawList);
      setHappyCustomers(normalized);
      writeStoredHappyCustomers(normalized);
      if (syncPublic) await notifyPublicSync();
    } catch {
      setHappyCustomers(readStoredHappyCustomers());
    }
  }, [notifyPublicSync]);

  useEffect(() => {
    loadVehicles(false);
    loadHappyCustomers(false);
  }, [loadVehicles, loadHappyCustomers]);

  const addHappyCustomers = async event => {
    event.preventDefault();
    if (!hcFiles.length) {
      setHcStatus("Please select at least one happy customer photo.");
      return;
    }
    setHcSaving(true);
    setHcStatus("");
    try {
      let addedFromApi = false;
      try {
        const body = new FormData();
        body.append("caption", hcCaption.trim() || "Happy Customer");
        hcFiles.forEach(file => body.append("images", file));
        const response = await fetch(`${API_URL}/api/happy-customers`, {
          method: "POST",
          credentials: "include",
          body
        });
        if (response.ok) {
          addedFromApi = true;
          await loadHappyCustomers(true);
        }
      } catch {
        addedFromApi = false;
      }

      if (!addedFromApi) {
        const dataUrls = await Promise.all(hcFiles.map(fileToDataUrl));
        const newEntries = dataUrls.map((url, idx) => ({
          id: `hc-${Date.now()}-${idx}`,
          caption: hcCaption.trim() || "Happy Customer",
          image: url,
          fromApi: false
        }));
        const updated = [...newEntries, ...happyCustomers];
        setHappyCustomers(updated);
        writeStoredHappyCustomers(updated);
        await notifyPublicSync();
      }

      setHcCaption("");
      setHcFiles([]);
      setHcStatus("Happy customer photo(s) added and synced to the website.");
    } catch (err) {
      setHcStatus(err.message || "Could not add happy customer photo.");
    } finally {
      setHcSaving(false);
    }
  };

  const removeHappyCustomer = async item => {
    setHcStatus("");
    try {
      if (item.fromApi || /^[a-f\d]{24}$/i.test(item.id)) {
        const response = await fetch(`${API_URL}/api/happy-customers/${item.id}`, {
          method: "DELETE",
          credentials: "include"
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok && response.status !== 404) {
          throw new Error(data.message || "Could not delete happy customer photo.");
        }
        await loadHappyCustomers(true);
        setHcStatus("Happy customer photo removed.");
        return;
      }
    } catch (err) {
      setHcStatus(err.message || "Could not remove photo from server.");
      return;
    }

    const updated = happyCustomers.filter(entry => entry.id !== item.id);
    setHappyCustomers(updated);
    writeStoredHappyCustomers(updated);
    await notifyPublicSync();
    setHcStatus("Happy customer photo removed.");
  };

  const deleteVehicle = async vehicle => {
    if (!window.confirm(`Delete "${vehicle.name}" permanently?`)) return;
    try {
      const response = await fetch(`${API_URL}/api/vehicles/${vehicle._id}`, {
        method: "DELETE",
        credentials: "include"
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Delete failed.");
      await loadVehicles(true);
    } catch (err) {
      alert(err.message);
    }
  };

  const togglePublish = async vehicle => {
    try {
      const body = new FormData();
      body.append("published", String(!vehicle.published));
      const response = await fetch(`${API_URL}/api/vehicles/${vehicle._id}`, {
        method: "PUT",
        credentials: "include",
        body
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Could not update publishing status.");
      await loadVehicles(true);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/api/admin/logout`, { method: "POST", credentials: "include" });
    } finally {
      onLogout();
    }
  };

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div className="navbar-brand">
          <BrandLogo title="Eshwari" highlight="Motors" showText={true} size={64} fontSize="1.65rem" />
        </div>
        <div>
          <p className="admin-eyebrow">ESHWARI MOTORS CONTROL PANEL</p>
          <h1>Admin Dashboard</h1>
          <p>Manage vehicle listings, images, documents, happy customers and publishing.</p>
        </div>
        <div className="admin-header-actions">
          <button
            className="admin-secondary-btn"
            onClick={() => { loadVehicles(true); loadHappyCustomers(true); }}
          >
            Refresh
          </button>
          <button className="admin-logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <section className="admin-stats">
        <article><span>Total listings</span><strong>{vehicles.length}</strong></article>
        <article><span>Published</span><strong>{vehicles.filter(v => v.published).length}</strong></article>
        <article><span>Drafts</span><strong>{vehicles.filter(v => !v.published).length}</strong></article>
        <article><span>Happy customers</span><strong>{happyCustomers.length}</strong></article>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div><h2>Vehicle Listings</h2><p>Add, edit, publish, unpublish or remove vehicles.</p></div>
          <button className="admin-primary-btn" onClick={() => { setEditingVehicle(null); setShowForm(true); }}>
            ＋ Add Vehicle
          </button>
        </div>

        {loading && <p className="admin-message">Loading vehicle listings...</p>}
        {error && <p className="admin-error">{error}</p>}
        {!loading && !error && vehicles.length === 0 && (
          <p className="admin-message">No vehicle listings yet. Select “Add Vehicle” to create your first listing.</p>
        )}

        {!loading && vehicles.length > 0 && (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr><th>Vehicle</th><th>Category</th><th>Price</th><th>Location</th><th>Status</th><th>PDF</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {vehicles.map(vehicle => (
                  <tr key={vehicle._id}>
                    <td>
                      <div className="admin-vehicle-cell">
                        <img src={vehicle.images?.[0] || "https://placehold.co/90x65?text=Vehicle"} alt="" />
                        <strong>{vehicle.name}</strong>
                      </div>
                    </td>
                    <td>{vehicle.type || "-"}</td>
                    <td>{formatPrice(vehicle.price)}</td>
                    <td>{vehicle.location || "-"}</td>
                    <td>
                      <span className={vehicle.published ? "admin-status published" : "admin-status draft"}>
                        {vehicle.published ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td>
                      {vehicle.pdfUrl ? (
                        <div className="admin-pdf-links">
                          <a href={adminPdfUrl(vehicle._id)} target="_blank" rel="noreferrer">View</a>
                          <a href={adminPdfUrl(vehicle._id, true)}>Download</a>
                        </div>
                      ) : "—"}
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          className="admin-small-btn edit"
                          onClick={() => { setEditingVehicle(vehicle); setShowForm(true); }}
                        >
                          Edit
                        </button>
                        <button className="admin-small-btn publish" onClick={() => togglePublish(vehicle)}>
                          {vehicle.published ? "Unpublish" : "Publish"}
                        </button>
                        <button className="admin-small-btn delete" onClick={() => deleteVehicle(vehicle)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-panel" style={{ marginTop: "2rem" }}>
        <div className="admin-panel-heading">
          <div>
            <h2>Our Happy Customers Gallery</h2>
            <p>Upload customer delivery photos to display in the public slider.</p>
          </div>
        </div>

        <form onSubmit={addHappyCustomers} className="hc-admin-form">
          <div className="admin-form-grid">
            <label>
              Customer / Delivery Caption
              <input
                type="text"
                placeholder="e.g. Car Handover — Vashi, Navi Mumbai"
                value={hcCaption}
                onChange={e => setHcCaption(e.target.value)}
              />
            </label>
            <label className="admin-upload-field">
              Happy customer photos (up to 10)
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={e => setHcFiles(Array.from(e.target.files || []).slice(0, 10))}
              />
              <small>{hcFiles.length ? `${hcFiles.length} photo(s) selected` : "Select one or more customer photos"}</small>
            </label>
          </div>
          {hcStatus && <p className="admin-message">{hcStatus}</p>}
          <div className="admin-form-actions">
            <button type="submit" className="admin-primary-btn" disabled={hcSaving}>
              {hcSaving ? "Uploading..." : "＋ Add Happy Customer Photo"}
            </button>
          </div>
        </form>

        <div className="hc-admin-grid">
          {happyCustomers.map(item => (
            <div className="hc-admin-card" key={item.id}>
              <img src={item.image} alt={item.caption || "Happy customer"} />
              <div className="hc-admin-card-footer">
                <span>{item.caption || "Happy Customer"}</span>
                <button
                  type="button"
                  className="admin-small-btn delete"
                  onClick={() => removeHappyCustomer(item)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <p className="admin-note">Only published listings appear in the public vehicle collection.</p>

      {showForm && (
        <VehicleForm
          initialVehicle={editingVehicle}
          onClose={() => setShowForm(false)}
          onSaved={() => loadVehicles(true)}
        />
      )}
    </main>
  );
}

function AdminPortalView({
  mobile,
  setMobile,
  password,
  setPassword,
  loginLoading,
  loginError,
  onLoginSubmit,
  onReturnToWebsite
}) {
  return (
    <div className="login-overlay" style={{ position: "fixed", inset: 0, zIndex: 9999, background: "#0f172a" }}>
      <div className="login-modal" onClick={e => e.stopPropagation()}>
        <button
          className="login-close"
          onClick={onReturnToWebsite}
          aria-label="Return to website"
          title="Return to website"
        >
          ×
        </button>
        <BrandLogo />
        <h2>Admin Login</h2>
        <p>Sign in to manage Cars.</p>
        <form onSubmit={onLoginSubmit}>
          <label htmlFor="admin-mobile">Mobile Number</label>
          <input
            id="admin-mobile"
            type="tel"
            inputMode="numeric"
            autoComplete="username"
            placeholder="Enter mobile number"
            value={mobile}
            onChange={e => setMobile(e.target.value)}
            required
          />
          <label htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
          {loginError && <p className="login-error" role="alert">{loginError}</p>}
          <button className="login-submit" type="submit" disabled={loginLoading}>
            {loginLoading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}

function App() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [maxPrice, setMaxPrice] = useState(2000000);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [publicVehicles, setPublicVehicles] = useState([]);
  const [publicLoadError, setPublicLoadError] = useState("");

  const [happyCustomers, setHappyCustomers] = useState(() => readStoredHappyCustomers());
  const [hcSlideIndex, setHcSlideIndex] = useState(0);
  const [partnerSlideIndex, setPartnerSlideIndex] = useState(0);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const [isAdminRoute, setIsAdminRoute] = useState(() => isAdminPortalHash());
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  const loadPublicVehicles = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/api/vehicles`, { cache: "no-store" });
      const data = await response.json().catch(() => []);
      if (!response.ok) throw new Error(data.message || "Could not load vehicles.");
      setPublicVehicles(Array.isArray(data) ? data : data.vehicles || []);
      setPublicLoadError("");
    } catch (err) {
      setPublicLoadError(err.message || "Could not connect to the vehicle service.");
      setPublicVehicles([]);
    }
  }, []);

  const loadPublicHappyCustomers = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/api/happy-customers`, { cache: "no-store" });
      if (!response.ok) return;
      const data = await response.json().catch(() => []);
      const rawList = Array.isArray(data) ? data : data.customers || data.items || [];
      const normalized = normalizeHappyCustomers(rawList);
      setHappyCustomers(normalized);
      writeStoredHappyCustomers(normalized);
    } catch {
      setHappyCustomers(readStoredHappyCustomers());
    }
  }, []);

  const refreshPublicData = useCallback(async () => {
    await Promise.all([loadPublicVehicles(), loadPublicHappyCustomers()]);
  }, [loadPublicVehicles, loadPublicHappyCustomers]);

  const modalImages = selectedVehicle
    ? (Array.isArray(selectedVehicle.images) && selectedVehicle.images.length > 0
      ? selectedVehicle.images
      : (vehicleImage(selectedVehicle) ? [vehicleImage(selectedVehicle)] : []))
    : [];

  const nextVehicleImage = () => {
    setActiveImageIndex(current => modalImages.length ? (current + 1) % modalImages.length : 0);
  };

  const previousVehicleImage = () => {
    setActiveImageIndex(current => modalImages.length ? (current - 1 + modalImages.length) % modalImages.length : 0);
  };

  const nextHappyCustomer = () => {
    setHcSlideIndex(current => happyCustomers.length ? (current + 1) % happyCustomers.length : 0);
  };

  const prevHappyCustomer = () => {
    setHcSlideIndex(current => happyCustomers.length ? (current - 1 + happyCustomers.length) % happyCustomers.length : 0);
  };

  const nextPartnerSlide = () => {
    setPartnerSlideIndex(current => (current + 1) % insurancePartners.length);
  };

  const prevPartnerSlide = () => {
    setPartnerSlideIndex(current => (current - 1 + insurancePartners.length) % insurancePartners.length);
  };

  useEffect(() => {
    setActiveImageIndex(0);
  }, [selectedVehicle?._id, selectedVehicle?.id]);

  useEffect(() => {
    if (hcSlideIndex >= happyCustomers.length && happyCustomers.length > 0) {
      setHcSlideIndex(0);
    }
  }, [happyCustomers.length, hcSlideIndex]);

  useEffect(() => {
    const syncAdminHash = () => setIsAdminRoute(isAdminPortalHash());
    window.addEventListener("hashchange", syncAdminHash);
    return () => window.removeEventListener("hashchange", syncAdminHash);
  }, []);

  useEffect(() => {
    refreshPublicData();

    const intervalId = window.setInterval(() => {
      refreshPublicData();
    }, AUTO_SYNC_INTERVAL_MS);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        refreshPublicData();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    window.addEventListener("focus", handleVisibilityOrFocus);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      window.removeEventListener("focus", handleVisibilityOrFocus);
    };
  }, [refreshPublicData]);

  useEffect(() => {
    if (!isAdminRoute) return;
    let active = true;
    fetch(`${API_URL}/api/admin/me`, { credentials: "include", cache: "no-store" })
      .then(response => response.ok)
      .then(isLoggedIn => { if (active) setIsAdminLoggedIn(isLoggedIn); })
      .catch(() => { if (active) setIsAdminLoggedIn(false); });
    return () => { active = false; };
  }, [isAdminRoute]);

  const handleAdminLogin = async event => {
    event.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ mobile: mobile.trim(), password })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Invalid mobile number or password.");
      const sessionResponse = await fetch(`${API_URL}/api/admin/me`, { credentials: "include" });
      if (!sessionResponse.ok) throw new Error("Login succeeded but the session was not established. Check backend cookie and CORS settings.");
      setIsAdminLoggedIn(true);
      setMobile("");
      setPassword("");
    } catch (err) {
      setLoginError(err.message || "Unable to connect to the server.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleReturnToWebsite = () => {
    setLoginError("");
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    setIsAdminRoute(false);
    refreshPublicData();
  };

  const handleLogout = () => {
    setIsAdminLoggedIn(false);
    setPassword("");
    refreshPublicData();
  };

  const categories = [
    { name: "All", label: "All Cars", icon: "🚘" },
    { name: "Cars", label: "Cars", icon: "🚗" }
  ];

  const filteredVehicles = useMemo(() => publicVehicles.filter(vehicle => {
    const name = vehicle.name || "";
    const location = vehicle.location || "";
    const dealer = vehicle.dealer || "";
    const vehicleCategory = vehicle.type || vehicle.category;
    const matchesSearch = `${name} ${location} ${dealer}`.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "All" || vehicleCategory === category;
    return matchesSearch && matchesCategory && Number(vehicle.price || 0) <= maxPrice;
  }), [publicVehicles, search, category, maxPrice]);

  const getSpecifications = vehicle => [
    ["Year", vehicle.year],
    ["Model", vehicle.model],
    ["Kilometers", vehicle.kilometers],
    ["Owner", vehicle.owner],
    ["Colour", vehicle.colour],
    ["Transmission", vehicle.transmission],
    ["Fuel", vehicle.fuel],
    ["Registration No", vehicle.registrationNo],
    ["Fitness", vehicle.fitness],
    ["Permit", vehicle.permit],
    ["Tax", vehicle.tax],
    ["PUC Validity", vehicle.puc],
    ["Insurance Validity", vehicle.insurance]
  ];

  const messageDealer = vehicle => {
    let dealerWhatsAppNumber = String(vehicle.dealerWhatsApp || "").replace(/\D/g, "");

    if (dealerWhatsAppNumber.length === 10) {
      dealerWhatsAppNumber = `91${dealerWhatsAppNumber}`;
    }

    if (dealerWhatsAppNumber.length < 11 || dealerWhatsAppNumber.length > 15) {
      alert("Dealer WhatsApp number is missing or invalid. Please contact the administrator.");
      return;
    }

    const vehicleName = vehicle.name || "vehicle";
    const model = vehicle.model ? ` ${vehicle.model}` : "";
    const modelYear = vehicle.year ? String(vehicle.year) : "Not specified";
    const message = encodeURIComponent(
      `Hello ${vehicle.dealer || "Dealer"}, I am interested in the ${vehicleName}${model} (Model Year: ${modelYear}). Please share more details and your best price. Thank you.`
    );

    const whatsappURL = `https://wa.me/${dealerWhatsAppNumber}?text=${message}`;
    window.open(whatsappURL, "_blank", "noopener,noreferrer");
  };

  if (isAdminRoute && isAdminLoggedIn) {
    return <AdminDashboard onLogout={handleLogout} onDataChange={refreshPublicData} />;
  }

  if (isAdminRoute) {
    return (
      <AdminPortalView
        mobile={mobile}
        setMobile={setMobile}
        password={password}
        setPassword={setPassword}
        loginLoading={loginLoading}
        loginError={loginError}
        onLoginSubmit={handleAdminLogin}
        onReturnToWebsite={handleReturnToWebsite}
      />
    );
  }

  const activeHappyCustomer = happyCustomers[hcSlideIndex] || null;
  const visiblePartners = [0, 1, 2].map(offset =>
    insurancePartners[(partnerSlideIndex + offset) % insurancePartners.length]
  );

  return (
    <div className="website">
      <nav className="navbar">
        <div className="navbar-brand">
          <BrandLogo />
          <div className="logo">Eshwari<span> Motors</span></div>
        </div>
        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#vehicles">Vehicles</a>
          <a href="#happy-customers">Happy Customers</a>
          <a href="#insurance-partners">Insurance Partners</a>
          <a href="#faqs">FAQs</a>
          <a href="#about">About</a>
        </div>
      </nav>

      <section
        className="hero"
        id="home"
        style={{ "--hero-img": `url(${heroImg})` }}
      >
        <div className="hero-content">
          <span className="hero-tag">YOUR TRUSTED VEHICLE MARKETPLACE</span>
          <h1>
            Find Your Dream Car <span>At The Right Price.</span>
          </h1>
        </div>
      </section>

      <section className="hero-subbar" aria-label="Vehicle search and highlights">
        <div className="hero-subbar-inner">
          <div className="hero-subbar-copy">
            <p>Discover affordable cars from trusted dealers near you.</p>
            <p>
              Trusted Car Dealer &amp; Finance Partner in Navi Mumbai 🚗 Buy &amp; Sell New &amp; Used Cars | Commercial Vehicles (T Permit) | Car Loans | Insurance Services 📍 Vashi | 📞 Call Now for Best Deals
            </p>
          </div>
          <div className="search-box">
            <input
              type="text"
              placeholder="Search brand, model or location..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <button onClick={() => document.getElementById("vehicles")?.scrollIntoView({ behavior: "smooth" })}>
              Search Cars
            </button>
          </div>
          <div className="hero-stats">
            <div><h3>1200+</h3><p>Cars Delivered</p></div>
            <div><h3>4000+</h3><p>Insurance Policies Issued</p></div>
            <div><h3>3000+</h3><p>Happy Customers</p></div>
          </div>
        </div>
      </section>

      <section className="vehicles section" id="vehicles">
        <div className="section-heading">
          <span>OUR COLLECTION</span>
          <h2>Featured Cars</h2>
          <p>Find quality cars at affordable prices.</p>
        </div>
        <div className="filter-bar">
          <div>
            <label>Maximum Budget</label>
            <select value={maxPrice} onChange={e => setMaxPrice(Number(e.target.value))}>
              <option value="2000000">All Budgets</option>
              <option value="100000">Below ₹1 Lakh</option>
              <option value="300000">Below ₹3 Lakh</option>
              <option value="500000">Below ₹5 Lakh</option>
              <option value="1000000">Below ₹10 Lakh</option>
              <option value="2000000">Below ₹20 Lakh</option>
            </select>
          </div>
        </div>

        {publicLoadError && <p className="public-load-error">Vehicle service: {publicLoadError}</p>}
        <div className="vehicle-grid">
          {filteredVehicles.length ? filteredVehicles.map(vehicle => (
            <div className="vehicle-card" key={vehicle._id || vehicle.id}>
              <div className="vehicle-image">
                <img src={vehicleImage(vehicle)} alt={vehicle.name} />
                <span className="vehicle-badge">
                  {vehicle.type === "Cars" ? "Car" : vehicle.type || "Car"}
                </span>
              </div>
              <div className="vehicle-details">
                <div className="vehicle-year">{vehicle.year} MODEL</div>
                <h3>{vehicle.name}</h3>
                <h2>{formatPrice(vehicle.price)}</h2>
                <div className="vehicle-info">
                  <span>📍 {vehicle.location || "Location not specified"}</span>
                  <span>🏢 {vehicle.dealer || "Dealer not specified"}</span>
                </div>
                <button className="details-btn" onClick={() => setSelectedVehicle(vehicle)}>
                  View Details →
                </button>
              </div>
            </div>
          )) : (
            <div className="no-results">
              <h3>No published cars found!</h3>
              <p>Published listings added by the admin will appear here.</p>
            </div>
          )}
        </div>
      </section>

      <section className="happy-customers-section section" id="happy-customers">
        <div className="section-heading">
          <span>CUSTOMER STORIES</span>
          <h2>Our Happy Customers</h2>
          <p>Moments from car deliveries, loan approvals, and happy families across Navi Mumbai.</p>
        </div>

        {activeHappyCustomer ? (
          <div className="hc-slider-card">
            <div className="hc-slider-stage">
              <img
                src={activeHappyCustomer.image}
                alt={activeHappyCustomer.caption || "Happy Customer"}
                className="hc-slider-image"
              />
              {happyCustomers.length > 1 && (
                <>
                  <span className="image-counter">
                    {hcSlideIndex + 1} / {happyCustomers.length}
                  </span>
                  <button
                    type="button"
                    className="image-slider-arrow image-slider-prev"
                    onClick={prevHappyCustomer}
                    aria-label="Previous happy customer photo"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className="image-slider-arrow image-slider-next"
                    onClick={nextHappyCustomer}
                    aria-label="Next happy customer photo"
                  >
                    ›
                  </button>
                  <div className="image-slider-dots">
                    {happyCustomers.map((item, index) => (
                      <button
                        key={item.id || index}
                        type="button"
                        className={`image-slider-dot ${index === hcSlideIndex ? "active" : ""}`}
                        onClick={() => setHcSlideIndex(index)}
                        aria-label={`Show happy customer photo ${index + 1}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
            {activeHappyCustomer.caption && (
              <div className="hc-slider-caption">
                <p>{activeHappyCustomer.caption}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="no-results">
            <h3>No customer delivery photos right now</h3>
            <p>New happy customer moments will appear here as they are published.</p>
          </div>
        )}
      </section>

      <section className="insurance-partners-section section" id="insurance-partners">
        <div className="section-heading">
          <span>TRUSTED COVERAGE</span>
          <h2>Our Insurance Partners</h2>
          <p>Reliable motor, vehicle, and health insurance options through trusted insurers.</p>
        </div>

        <div className="partners-carousel-wrapper">
          <button
            type="button"
            className="partners-arrow"
            onClick={prevPartnerSlide}
            aria-label="Previous insurance partner"
          >
            ‹
          </button>

          <div className="partners-track-grid">
            {visiblePartners.map((partner, idx) => (
              <article className="partner-slide-card" key={`${partner.name}-${idx}`}>
                <div className="partner-image-box">
                  <img src={partner.image} alt={partner.name} />
                </div>
                <div className="partner-card-body">
                  <span className="partner-badge">{partner.tag}</span>
                  <h3>{partner.name}</h3>
                </div>
              </article>
            ))}
          </div>

          <button
            type="button"
            className="partners-arrow"
            onClick={nextPartnerSlide}
            aria-label="Next insurance partner"
          >
            ›
          </button>
        </div>
      </section>

      <section className="faq-section section" id="faqs">
        <div className="section-heading">
          <span>FREQUENTLY ASKED QUESTIONS</span>
          <h2>FAQS</h2>
          <p>Answers to common questions about loans, insurance, commercial vehicles, and support.</p>
        </div>

        <div className="faq-list">
          {faqItems.map((item, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div className={`faq-item ${isOpen ? "open" : ""}`} key={item.q}>
                <button
                  type="button"
                  className="faq-question"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? -1 : index)}
                >
                  <span>{item.q}</span>
                  <span className="faq-icon">{isOpen ? "−" : "+"}</span>
                </button>
                {isOpen && (
                  <div className="faq-answer">
                    <p>{item.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {selectedVehicle && (
        <div className="vehicle-modal-overlay" onClick={() => setSelectedVehicle(null)}>
          <div className="vehicle-modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedVehicle(null)} aria-label="Close vehicle details">×</button>
            <div className="modal-image-container">
              {modalImages.length > 0 ? (
                <>
                  <img
                    src={modalImages[activeImageIndex]}
                    alt={`${selectedVehicle.name} ${activeImageIndex + 1}`}
                    className="modal-vehicle-image"
                  />
                  {modalImages.length > 1 && (
                    <>
                      <span className="image-counter">{activeImageIndex + 1} / {modalImages.length}</span>
                      <button type="button" className="image-slider-arrow image-slider-prev" onClick={previousVehicleImage} aria-label="Previous image">‹</button>
                      <button type="button" className="image-slider-arrow image-slider-next" onClick={nextVehicleImage} aria-label="Next image">›</button>
                      <div className="image-slider-dots">
                        {modalImages.map((_, index) => (
                          <button
                            key={index}
                            type="button"
                            className={`image-slider-dot ${index === activeImageIndex ? "active" : ""}`}
                            onClick={() => setActiveImageIndex(index)}
                            aria-label={`Show image ${index + 1}`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="no-vehicle-image">No vehicle image available</div>
              )}
            </div>
            <div className="modal-content">
              <h2>{selectedVehicle.name}</h2>
              <h3 className="modal-price">{formatPrice(selectedVehicle.price)}</h3>
              <div className="modal-description">
                {getSpecifications(selectedVehicle).map(([label, value]) => (
                  <p key={label}>{label} - {value || "Not specified"}</p>
                ))}
                <p>Price = {formatPrice(selectedVehicle.price)}</p>
              </div>
              <div className="modal-dealer-info">
                <h3>Dealer Information</h3>
                <p>Dealer - {selectedVehicle.dealer || "Not specified"}</p>
                <p>Location - {selectedVehicle.location || "Not specified"}</p>
              </div>
              <button className="message-dealer-btn" onClick={() => messageDealer(selectedVehicle)}>
                Message Dealer
              </button>
              <button className="close-details-btn" onClick={() => setSelectedVehicle(null)}>
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      <section className="about section" id="about">
        <div className="section-heading">
          <span>ABOUT US</span>
          <h2>Making Car Buying Simple</h2>
          <p>
            <b>Eshwari Motors</b> helps customers discover affordable cars from dealers in one convenient place. Compare options, explore prices and connect directly with dealers.
          </p>
          <p>
            Eshwari Motors, led by Proprietor Dattatray More, is your complete automotive destination in Navi Mumbai offering Cars, Finance, and Insurance — All in One. Whether you are looking for the best choice in quality cars, easy and flexible financing options, or safe and secure insurance coverage, we provide an end-to-end solution tailored to your needs.
          </p>
        </div>
      </section>

      <footer className="footer">
        <h2>Eshwari<span> Motors</span></h2>
        <p>Find your perfect car without breaking your budget.</p>
        <p>
          Visit us at S.S. 3, Shop No. 50, 2nd Floor, Opposite Railway Colony, Sector 2, Next to Abbott Hotel, Vashi, Navi Mumbai - 400703, or call +91 9664333442 to connect directly with us.
        </p>
        <div className="footer-links">
          <a href="https://www.instagram.com/eshwarimotors?utm_source=ig_web_button_share_sheet&evlk=ZDNlZDc0MzIxNw==">Instagram</a>
          <a href="https://www.facebook.com/people/Dattatray-More/100002107894030/">Facebook</a>
          <a href="https://wa.me/919664333442" target="_blank" rel="noopener noreferrer">Whatsapp</a>
        </div>
        <p className="copyright">© 2026 Teja Munikrishna Geddam. All Rights Reserved.</p>
      </footer>
    </div>
  );
}

export default App;
