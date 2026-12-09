import React, { useEffect, useMemo, useState } from "react";
import "./App.css";
import "./Admin.css";
import "./VehicleSlider.css";
import BrandLogo from "./components/BrandLogo";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// PDF routes require the admin session cookie.
const adminPdfUrl = (vehicleId, download = false) =>
  `${API_URL}/api/vehicles/${vehicleId}/pdf${download ? "?download=1" : ""}`;

const sampleVehicles = [
  {
    id: 1, name: "Hyundai i20 Sportz", category: "Cars", year: 2022, model: "Sportz",
    price: 550000, location: "Navi Mumbai", dealer: "Shree Motors",
    image: "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=800",
    images: ["https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=800"],
    type: "Used", kilometers: "Not specified", owner: "Not specified", colour: "Not specified",
    transmission: "Not specified", fuel: "Not specified", registrationNo: "Not specified",
    fitness: "Not specified", permit: "Not specified", tax: "Not specified"
  },
  {
    id: 2, name: "Honda City ZX", category: "Cars", year: 2021, model: "ZX",
    price: 720000, location: "Mumbai", dealer: "Premium Cars",
    image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800",
    images: ["https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800"],
    type: "Used", kilometers: "Not specified", owner: "Not specified", colour: "Not specified",
    transmission: "Not specified", fuel: "Not specified", registrationNo: "Not specified",
    fitness: "Not specified", permit: "Not specified", tax: "Not specified"
  },
  {
    id: 4, name: "Kia Seltos", category: "Cars", year: 2023, model: "Seltos",
    price: 950000, location: "Thane", dealer: "Auto Galaxy",
    image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800",
    images: ["https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800"],
    type: "Used", kilometers: "Not specified", owner: "Not specified", colour: "Not specified",
    transmission: "Not specified", fuel: "Not specified", registrationNo: "Not specified",
    fitness: "Not specified", permit: "Not specified", tax: "Not specified"
  },
  {
    id: 7, name: "Maruti Ertiga VXI CNG", category: "Cars", year: 2025, model: "VXI CNG",
    price: 975000, location: "Navi Mumbai", dealer: "Vehicle Dealer",
    image: "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=800",
    images: ["https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=800"],
    type: "Used", kilometers: "72,168", owner: "Single", colour: "White",
    transmission: "Manual", fuel: "Petrol + CNG", registrationNo: "MH48",
    fitness: "04-06-2027", permit: "05-06-2030", tax: "31-10-2026"
  }
];

const emptyVehicle = {
  type: "Cars", name: "", model: "", year: new Date().getFullYear(), price: "",
  kilometers: "", owner: "", colour: "", transmission: "", fuel: "", location: "",
  dealer: "", dealerWhatsApp: "", registrationNo: "", fitness: "", permit: "", tax: "", published: false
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
  ["tax", "Tax validity", "text"]
];

function formatPrice(price) {
  return "₹" + Number(price || 0).toLocaleString("en-IN");
}

function vehicleImage(vehicle) {
  return vehicle.images?.[0] || vehicle.image || "vehiclesBazaar/src/assets/HeroContainer.jpeg";
}

function VehicleForm({ initialVehicle, onClose, onSaved }) {
  const [form, setForm] = useState(() => ({
    ...emptyVehicle,
    ...(initialVehicle || {}),
    type: initialVehicle?.type || initialVehicle?.category || "Cars",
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
    <div className="admin-modal-backdrop" onMouseDown={event => event.target === event.currentTarget && !saving && onClose()}>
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
                <option value="Cars">Cars</option><option value="Bikes">Bikes</option><option value="Scooters">Scooters</option>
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
              <input type="file" accept="image/*" multiple onChange={e => setImageFiles(Array.from(e.target.files || []).slice(0, 10))} />
              <small>{imageFiles.length ? `${imageFiles.length} image(s) selected. Uploading new images replaces the current gallery.` : "Choose one or more images. Leave empty to keep existing images."}</small>
            </label>
            <label className="admin-upload-field">Vehicle PDF document
              <input type="file" accept="application/pdf,.pdf" onChange={e => setPdfFile(e.target.files?.[0] || null)} />
              <small>{pdfFile ? pdfFile.name : "Optional. PDF only, maximum 15 MB."}</small>
              {initialVehicle?.pdfUrl && <a href={adminPdfUrl(initialVehicle._id)} target="_blank" rel="noreferrer">View current PDF</a>}
            </label>
          </div>

          <label className="admin-publish-toggle">
            <input type="checkbox" checked={Boolean(form.published)} onChange={e => update("published", e.target.checked)} />
            Publish this vehicle on the public website
          </label>
          {error && <p className="admin-error" role="alert">{error}</p>}
          <div className="admin-form-actions">
            <button type="button" className="admin-secondary-btn" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="admin-primary-btn" disabled={saving}>{saving ? "Saving..." : initialVehicle ? "Save Changes" : "Add Vehicle"}</button>
          </div>
        </form>
      </section>
    </div>
  );
}

function AdminDashboard({ onLogout }) {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const loadVehicles = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/api/vehicles/admin`, { credentials: "include" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Could not load vehicles");
      setVehicles(Array.isArray(data) ? data : data.vehicles || []);
    } catch (err) {
      setError(err.message || "Unable to load admin vehicles.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadVehicles(); }, []);

  const deleteVehicle = async vehicle => {
    if (!window.confirm(`Delete "${vehicle.name}" permanently?`)) return;
    try {
      const response = await fetch(`${API_URL}/api/vehicles/${vehicle._id}`, {
        method: "DELETE", credentials: "include"
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Delete failed.");
      await loadVehicles();
    } catch (err) {
      alert(err.message);
    }
  };

  const togglePublish = async vehicle => {
    try {
      const body = new FormData();
      body.append("published", String(!vehicle.published));
      const response = await fetch(`${API_URL}/api/vehicles/${vehicle._id}`, {
        method: "PUT", credentials: "include", body
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Could not update publishing status.");
      await loadVehicles();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/api/admin/logout`, { method: "POST", credentials: "include" });
    } finally { onLogout(); }
  };

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div className="navbar-brand">
          <BrandLogo />
          <div className="logo">Eshwari<span> Motors</span></div>
        </div>
        <div>
          <p className="admin-eyebrow">VEHICLESBAZAAR CONTROL PANEL</p>
          <h1>Admin Dashboard</h1>
          <p>Manage vehicle listings, images, documents and publishing.</p>
        </div>
        <div className="admin-header-actions">
          <button className="admin-secondary-btn" onClick={loadVehicles}>Refresh</button>
          <button className="admin-logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <section className="admin-stats">
        <article><span>Total listings</span><strong>{vehicles.length}</strong></article>
        <article><span>Published</span><strong>{vehicles.filter(v => v.published).length}</strong></article>
        <article><span>Drafts</span><strong>{vehicles.filter(v => !v.published).length}</strong></article>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div><h2>Vehicle Listings</h2><p>Add, edit, publish, unpublish or remove vehicles.</p></div>
          <button className="admin-primary-btn" onClick={() => { setEditingVehicle(null); setShowForm(true); }}>＋ Add Vehicle</button>
        </div>

        {loading && <p className="admin-message">Loading vehicle listings...</p>}
        {error && <p className="admin-error">{error}</p>}
        {!loading && !error && vehicles.length === 0 && <p className="admin-message">No vehicle listings yet. Select “Add Vehicle” to create your first listing.</p>}

        {!loading && vehicles.length > 0 && (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Vehicle</th><th>Category</th><th>Price</th><th>Location</th><th>Status</th><th>PDF</th><th>Actions</th></tr></thead>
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
                    <td><span className={vehicle.published ? "admin-status published" : "admin-status draft"}>{vehicle.published ? "Published" : "Draft"}</span></td>
                    <td>{vehicle.pdfUrl ? <div className="admin-pdf-links"><a href={adminPdfUrl(vehicle._id)} target="_blank" rel="noreferrer">View</a><a href={adminPdfUrl(vehicle._id, true)}>Download</a></div> : "—"}</td>
                    <td>
                      <div className="admin-row-actions">
                        <button className="admin-small-btn edit" onClick={() => { setEditingVehicle(vehicle); setShowForm(true); }}>Edit</button>
                        <button className="admin-small-btn publish" onClick={() => togglePublish(vehicle)}>{vehicle.published ? "Unpublish" : "Publish"}</button>
                        <button className="admin-small-btn delete" onClick={() => deleteVehicle(vehicle)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <p className="admin-note">Only published listings appear in the public vehicle collection.</p>

      {showForm && <VehicleForm initialVehicle={editingVehicle} onClose={() => setShowForm(false)} onSaved={loadVehicles} />}
    </main>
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

  const [showLogin, setShowLogin] = useState(false);
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [checkingSession, setCheckingSession] = useState(true);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  const loadPublicVehicles = async () => {
    try {
      const response = await fetch(`${API_URL}/api/vehicles`);
      const data = await response.json().catch(() => []);
      if (!response.ok) throw new Error(data.message || "Could not load vehicles.");
      setPublicVehicles(Array.isArray(data) ? data : data.vehicles || []);
      setPublicLoadError("");
    } catch (err) {
      setPublicLoadError(err.message || "Could not connect to the vehicle service.");
      setPublicVehicles([]);
    }
  };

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

  useEffect(() => {
    setActiveImageIndex(0);
  }, [selectedVehicle?._id, selectedVehicle?.id]);

  useEffect(() => { loadPublicVehicles(); }, []);

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/api/admin/me`, { credentials: "include" })
      .then(response => response.ok)
      .then(isLoggedIn => { if (active) setIsAdminLoggedIn(isLoggedIn); })
      .catch(() => { if (active) setIsAdminLoggedIn(false); })
      .finally(() => { if (active) setCheckingSession(false); });
    return () => { active = false; };
  }, []);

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
      setShowLogin(false);
      setMobile("");
      setPassword("");
    } catch (err) {
      setLoginError(err.message || "Unable to connect to the server.");
    } finally { setLoginLoading(false); }
  };

  const handleLogout = () => {
    setIsAdminLoggedIn(false);
    setShowLogin(false);
    setPassword("");
  };

  const categories = [
    { name: "All", icon: "🚘" }, { name: "Cars", icon: "🚗" },
    { name: "Bikes", icon: "🏍️" }, { name: "Scooters", icon: "🛵" }
  ];

  const filteredVehicles = useMemo(() => publicVehicles.filter(vehicle => {
    const name = vehicle.name || "";
    const location = vehicle.location || "";
    const dealer = vehicle.dealer || "";
    const vehicleCategory = vehicle.type || vehicle.category;
    const matchesSearch = `${name} ${location} ${dealer}`.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (category === "All" || vehicleCategory === category) && Number(vehicle.price || 0) <= maxPrice;
  }), [publicVehicles, search, category, maxPrice]);

  const getSpecifications = vehicle => [
    ["Year", vehicle.year], ["Model", vehicle.model], ["Kilometers", vehicle.kilometers],
    ["Owner", vehicle.owner], ["Colour", vehicle.colour], ["Transmission", vehicle.transmission],
    ["Fuel", vehicle.fuel], ["Registration No", vehicle.registrationNo],
    ["Fitness", vehicle.fitness], ["Permit", vehicle.permit], ["Tax", vehicle.tax]
  ];

  const messageDealer = vehicle => {
    // Accept a 10-digit Indian mobile number or an international number
    // that already includes its country code. WhatsApp expects digits only.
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

  if (checkingSession) return <div className="app-loading">Checking admin session...</div>;
  if (isAdminLoggedIn) return <AdminDashboard onLogout={handleLogout} />;

  return (
    <div className="website">
      <nav className="navbar">
        <div className="navbar-brand">
          <BrandLogo />
          <div className="logo">Eshwari<span> Motors</span></div>
        </div>
        <div className="nav-links">
          <a href="#home">Home</a><a href="#vehicles">Vehicles</a><a href="#categories">Categories</a><a href="#about">About</a>
        </div>
        <div className="nav-buttons">
          <button className="login-btn" onClick={() => { setLoginError(""); setShowLogin(true); }}>Admin Login</button>
        </div>
      </nav>

      <section className="hero" id="home">
        <div className="hero-content">
          <span className="hero-tag">YOUR TRUSTED VEHICLE MARKETPLACE</span>
          <h1>Find Your Dream Vehicle <span>At The Right Price.</span></h1>
          <p>Discover affordable cars, bikes and scooters from trusted dealers near you.</p>
          <p>Trusted Car Dealer & Finance Partner in Navi Mumbai 🚗
            Buy & Sell New & Used Cars | Commercial Vehicles (T Permit) | Car Loans | Insurance Services
            📍 Vashi | 📞 Call Now for Best Deals</p>
          <div className="search-box">
            <input type="text" placeholder="Search brand, model or location..." value={search} onChange={e => setSearch(e.target.value)} />
            <button onClick={() => document.getElementById("vehicles")?.scrollIntoView({ behavior: "smooth" })}>Search Vehicles</button>
          </div>
          <div className="hero-stats"><div><h3>500+</h3><p>Vehicles</p></div><div><h3>100+</h3><p>Dealers</p></div><div><h3>1000+</h3><p>Happy Customers</p></div></div>
        </div>
      </section>

      <section className="categories section" id="categories">
        <div className="section-heading"><span>EXPLORE VEHICLES</span><h2>Browse By Category</h2><p>Choose the vehicle that matches your lifestyle.</p></div>
        <div className="category-grid">
          {categories.map(item => (
            <div className={`category-card ${category === item.name ? "active" : ""}`} key={item.name}
              onClick={() => setCategory(item.name)} role="button" tabIndex={0}
              onKeyDown={e => e.key === "Enter" && setCategory(item.name)}>
              <div className="category-icon">{item.icon}</div><h3>{item.name}</h3><p>Explore Vehicles</p>
            </div>
          ))}
        </div>
      </section>

      <section className="vehicles section" id="vehicles">
        <div className="section-heading"><span>OUR COLLECTION</span><h2>Featured Vehicles</h2><p>Find quality vehicles at affordable prices.</p></div>
        <div className="filter-bar">
          <div><label>Vehicle Category</label><select value={category} onChange={e => setCategory(e.target.value)}>
            <option value="All">All Vehicles</option><option value="Cars">Cars</option><option value="Bikes">Bikes</option><option value="Scooters">Scooters</option>
          </select></div>
          <div><label>Maximum Budget</label><select value={maxPrice} onChange={e => setMaxPrice(Number(e.target.value))}>
            <option value="2000000">All Budgets</option><option value="100000">Below ₹1 Lakh</option><option value="300000">Below ₹3 Lakh</option><option value="500000">Below ₹5 Lakh</option><option value="1000000">Below ₹10 Lakh</option>
          </select></div>
        </div>

        {publicLoadError && <p className="public-load-error">Vehicle service: {publicLoadError}</p>}
        <div className="vehicle-grid">
          {filteredVehicles.length ? filteredVehicles.map(vehicle => (
            <div className="vehicle-card" key={vehicle._id || vehicle.id}>
              <div className="vehicle-image"><img src={vehicleImage(vehicle)} alt={vehicle.name} /><span className="vehicle-badge">{vehicle.type === "Cars" ? "Car" : vehicle.type || "Vehicle"}</span></div>
              <div className="vehicle-details">
                <div className="vehicle-year">{vehicle.year} MODEL</div><h3>{vehicle.name}</h3><h2>{formatPrice(vehicle.price)}</h2>
                <div className="vehicle-info"><span>📍 {vehicle.location || "Location not specified"}</span><span>🏢 {vehicle.dealer || "Dealer not specified"}</span></div>
                <button className="details-btn" onClick={() => setSelectedVehicle(vehicle)}>View Details →</button>
              </div>
            </div>
          )) : <div className="no-results"><h3>No published vehicles found!</h3><p>Published listings added by the admin will appear here.</p></div>}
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
                          <button key={index} type="button" className={`image-slider-dot ${index === activeImageIndex ? "active" : ""}`} onClick={() => setActiveImageIndex(index)} aria-label={`Show image ${index + 1}`} />
                        ))}
                      </div>
                    </>
                  )}
                </>
              ) : <div className="no-vehicle-image">No vehicle image available</div>}
            </div>
            <div className="modal-content">
              <h2>{selectedVehicle.name}</h2><h3 className="modal-price">{formatPrice(selectedVehicle.price)}</h3>
              <div className="modal-description">
                {getSpecifications(selectedVehicle).map(([label, value]) => <p key={label}>{label} - {value || "Not specified"}</p>)}
                <p>Price = {formatPrice(selectedVehicle.price)}</p>
              </div>
              <div className="modal-dealer-info"><h3>Dealer Information</h3><p>Dealer - {selectedVehicle.dealer || "Not specified"}</p><p>Location - {selectedVehicle.location || "Not specified"}</p></div>
              <button className="message-dealer-btn" onClick={() => messageDealer(selectedVehicle)}>Message Dealer</button>
              <button className="close-details-btn" onClick={() => setSelectedVehicle(null)}>Close Details</button>
            </div>
          </div>
        </div>
      )}

      {showLogin && (
        <div className="login-overlay" onClick={() => !loginLoading && setShowLogin(false)}>
          <div className="login-modal" onClick={e => e.stopPropagation()}>
            <button className="login-close" onClick={() => setShowLogin(false)} aria-label="Close login">×</button>
            <BrandLogo/>
            <h2>Admin Login</h2><p>Sign in to manage VehiclesBazaar.</p>
            <form onSubmit={handleAdminLogin}>
              <label htmlFor="admin-mobile">Mobile Number</label>
              <input id="admin-mobile" type="tel" inputMode="numeric" autoComplete="username" placeholder="Enter mobile number" value={mobile} onChange={e => setMobile(e.target.value)} required />
              <label htmlFor="admin-password">Password</label>
              <input id="admin-password" type="password" autoComplete="current-password" placeholder="Enter password" value={password} onChange={e => setPassword(e.target.value)} required />
              {loginError && <p className="login-error" role="alert">{loginError}</p>}
              <button className="login-submit" type="submit" disabled={loginLoading}>{loginLoading ? "Logging in..." : "Login"}</button>
            </form>
          </div>
        </div>
      )}

      <section className="about section" id="about"><div className="section-heading"><span>ABOUT US</span><h2>Making Vehicle Buying Simple</h2><p><b>Vehicles Bazaar</b> helps customers discover affordable vehicles from dealers in one convenient place. Compare options, explore prices and connect directly with dealers.</p>
        <p>Eshwari Motors, led by Proprietor Dattatray More, is your complete automotive destination in Navi Mumbai offering Cars, Finance, and Insurance — All in One. Whether you are looking for the best choice in quality vehicles, easy and flexible financing options, or safe and secure insurance coverage, we provide an end-to-end solution tailored to your needs.</p>
      </div></section>
      <footer className="footer"><h2>Eshwari<span> Motors</span></h2><p>Find your perfect ride without breaking your budget.</p>
        <p>Visit us at S.S. 3, Shop No. 50, 2nd Floor, Opposite Railway Colony, Sector 2, Next to Abbott Hotel, Vashi, Navi Mumbai - 400703, or call +91 9664333442 to connect directly with us.</p>
        <div className="footer-links"><a href="https://www.instagram.com/eshwarimotors?utm_source=ig_web_button_share_sheet&evlk=ZDNlZDc0MzIxNw==">Instagram</a><a href="https://www.facebook.com/p/Eshwari-Motors-61588697512771">Facebook</a><a href="https://wa.me/919664333442" target="_blank" rel="noopener noreferrer">Whatsapp</a></div>

        <p className="copyright">© 2026 Teja Munikrishna Geddam. All Rights Reserved.</p>
      </footer>
    </div>
  );
}

export default App;
