import React, { useState } from "react";
import "./App.css";

const vehicles = [
  {
    id: 1,
    name: "Hyundai i20 Sportz",
    category: "Cars",
    year: 2022,
    price: 550000,
    location: "Navi Mumbai",
    dealer: "Shree Motors",
    image:
      "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=800",
    type: "Used",
  },
  {
    id: 2,
    name: "Honda City ZX",
    category: "Cars",
    year: 2021,
    price: 720000,
    location: "Mumbai",
    dealer: "Premium Cars",
    image:
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800",
    type: "Used",
  },
  {
    id: 3,
    name: "Royal Enfield Classic",
    category: "Bikes",
    year: 2023,
    price: 180000,
    location: "Panvel",
    dealer: "Bike World",
    image:
      "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=800",
    type: "Used",
  },
  {
    id: 4,
    name: "Kia Seltos",
    category: "Cars",
    year: 2023,
    price: 950000,
    location: "Thane",
    dealer: "Auto Galaxy",
    image:
      "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800",
    type: "Used",
  },
  {
    id: 5,
    name: "Yamaha MT-15",
    category: "Bikes",
    year: 2022,
    price: 125000,
    location: "Navi Mumbai",
    dealer: "Speed Motors",
    image:
      "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=800",
    type: "Used",
  },
  {
    id: 6,
    name: "TVS Jupiter",
    category: "Scooters",
    year: 2023,
    price: 65000,
    location: "Mumbai",
    dealer: "City Wheels",
    image:
      "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=800",
    type: "Used",
  },
];

function App() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [maxPrice, setMaxPrice] = useState(2000000);

  const filteredVehicles = vehicles.filter((vehicle) => {
    const matchesSearch =
      vehicle.name.toLowerCase().includes(search.toLowerCase()) ||
      vehicle.location.toLowerCase().includes(search.toLowerCase()) ||
      vehicle.dealer.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || vehicle.category === category;

    const matchesPrice = vehicle.price <= maxPrice;

    return matchesSearch && matchesCategory && matchesPrice;
  });

  const formatPrice = (price) => {
    return "₹" + price.toLocaleString("en-IN");
  };

  return (
    <div className="website">

      {/* NAVBAR */}

      <nav className="navbar">

        <div className="logo">
          Vehicles<span> Bazaar</span>
        </div>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#vehicles">Vehicles</a>
          <a href="#categories">Categories</a>
          <a href="#about">About</a>
        </div>

        <div className="nav-buttons">
          <button className="login-btn">Login</button>
          <button className="register-btn">Register</button>
        </div>

      </nav>


      {/* HERO SECTION */}

      <section className="hero" id="home">

        <div className="hero-content">

          <span className="hero-tag">
            YOUR TRUSTED VEHICLE MARKETPLACE
          </span>

          <h1>
            Find Your Dream Vehicle
            <span> At The Right Price.</span>
          </h1>

          <p>
            Discover affordable cars, bikes and scooters
            from trusted dealers near you.
          </p>

          <div className="search-box">

            <input
              type="text"
              placeholder="Search brand, model or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <button
              onClick={() =>
                document.getElementById("vehicles").scrollIntoView({
                  behavior: "smooth",
                })
              }
            >
              Search Vehicles
            </button>

          </div>

          <div className="hero-stats">
            <div>
              <h3>500+</h3>
              <p>Vehicles</p>
            </div>

            <div>
              <h3>100+</h3>
              <p>Dealers</p>
            </div>

            <div>
              <h3>1000+</h3>
              <p>Happy Customers</p>
            </div>
          </div>

        </div>

      </section>


      {/* CATEGORIES */}

      <section className="categories section" id="categories">

        <div className="section-heading">
          <span>EXPLORE VEHICLES</span>
          <h2>Browse By Category</h2>
          <p>Choose the vehicle that matches your lifestyle.</p>
        </div>

        <div className="category-grid">

          {[
            { name: "All", icon: "🚘" },
            { name: "Cars", icon: "🚗" },
            { name: "Bikes", icon: "🏍️" },
            { name: "Scooters", icon: "🛵" },
          ].map((item) => (

            <div
              className={`category-card ${
                category === item.name ? "active" : ""
              }`}
              key={item.name}
              onClick={() => setCategory(item.name)}
            >

              <div className="category-icon">{item.icon}</div>

              <h3>{item.name}</h3>

              <p>Explore Vehicles</p>

            </div>

          ))}

        </div>

      </section>


      {/* VEHICLE LIST */}

      <section className="vehicles section" id="vehicles">

        <div className="section-heading">

          <span>OUR COLLECTION</span>

          <h2>Featured Vehicles</h2>

          <p>Find quality vehicles at affordable prices.</p>

        </div>


        {/* FILTER */}

        <div className="filter-bar">

          <div>
            <label>Vehicle Category</label>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="All">All Vehicles</option>
              <option value="Cars">Cars</option>
              <option value="Bikes">Bikes</option>
              <option value="Scooters">Scooters</option>
            </select>
          </div>

          <div>
            <label>Maximum Budget</label>

            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
            >
              <option value="2000000">All Budgets</option>
              <option value="100000">Below ₹1 Lakh</option>
              <option value="300000">Below ₹3 Lakh</option>
              <option value="500000">Below ₹5 Lakh</option>
              <option value="1000000">Below ₹10 Lakh</option>
            </select>
          </div>

        </div>


        {/* CARDS */}

        <div className="vehicle-grid">

          {filteredVehicles.length > 0 ? (

            filteredVehicles.map((vehicle) => (

              <div className="vehicle-card" key={vehicle.id}>

                <div className="vehicle-image">

                  <img
                    src={vehicle.image}
                    alt={vehicle.name}
                  />

                  <span className="vehicle-badge">
                    {vehicle.type}
                  </span>

                </div>

                <div className="vehicle-details">

                  <div className="vehicle-year">
                    {vehicle.year} MODEL
                  </div>

                  <h3>{vehicle.name}</h3>

                  <h2>{formatPrice(vehicle.price)}</h2>

                  <div className="vehicle-info">

                    <span>📍 {vehicle.location}</span>

                    <span>🏢 {vehicle.dealer}</span>

                  </div>

                  <button
                    className="details-btn"
                    onClick={() =>
                      alert(
                        `Vehicle: ${vehicle.name}\nDealer: ${vehicle.dealer}\nPrice: ${formatPrice(vehicle.price)}\nLocation: ${vehicle.location}`
                      )
                    }
                  >
                    View Details →
                  </button>

                </div>

              </div>

            ))

          ) : (

            <div className="no-results">
              <h3>No vehicles found!</h3>
              <p>Try changing your search or budget.</p>
            </div>

          )}

        </div>

      </section>


      {/* DEALER BANNER */}

      <section className="dealer-banner">

        <div>
          <span>FOR VEHICLE DEALERS</span>

          <h2>
            Are You A Vehicle Dealer?
          </h2>

          <p>
            List your vehicles on DriveDeals and connect
            with potential customers.
          </p>

        </div>

        <button
          onClick={() => alert("Dealer registration coming soon!")}
        >
          Become A Dealer →
        </button>

      </section>


      {/* ABOUT */}

      <section className="about section" id="about">

        <div className="section-heading">

          <span>ABOUT US</span>

          <h2>Making Vehicle Buying Simple</h2>

          <p>
            <b>Vehicles Bazaar</b> helps customers discover affordable
            vehicles from dealers in one convenient place.
            Compare options, explore prices and connect
            directly with dealers.
          </p>

        </div>

      </section>


      {/* FOOTER */}

      <footer className="footer">

        <h2>
          Vehicles<span> Bazaar</span>
        </h2>

        <p>
          Find your perfect ride without breaking your budget.
        </p>

        <div className="footer-links">
          <a href="#home">Home</a>
          <a href="#vehicles">Vehicles</a>
          <a href="#categories">Categories</a>
          <a href="#about">About Us</a>
        </div>

        <p className="copyright">
          © 2026 Vehicles Bazaar (Teja Munikrishna Geddam). All Rights Reserved.
        </p>

      </footer>

    </div>
  );
}

export default App;