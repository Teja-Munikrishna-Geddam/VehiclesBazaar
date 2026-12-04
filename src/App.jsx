import React, { useState } from "react";
import "./App.css";

// ==========================================
// VEHICLE DATA
// ==========================================

const vehicles = [

  {
    id: 1,
    name: "Hyundai i20 Sportz",
    category: "Cars",
    year: 2022,
    model: "Sportz",
    price: 550000,
    location: "Navi Mumbai",
    dealer: "Shree Motors",
    image:
      "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=800",
    type: "Used",

    kilometers: "Not specified",
    owner: "Not specified",
    colour: "Not specified",
    transmission: "Not specified",
    fuel: "Not specified",
    registrationNo: "Not specified",
    fitness: "Not specified",
    permit: "Not specified",
    tax: "Not specified"
  },

  {
    id: 2,
    name: "Honda City ZX",
    category: "Cars",
    year: 2021,
    model: "ZX",
    price: 720000,
    location: "Mumbai",
    dealer: "Premium Cars",
    image:
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800",
    type: "Used",

    kilometers: "Not specified",
    owner: "Not specified",
    colour: "Not specified",
    transmission: "Not specified",
    fuel: "Not specified",
    registrationNo: "Not specified",
    fitness: "Not specified",
    permit: "Not specified",
    tax: "Not specified"
  },

  {
    id: 4,
    name: "Kia Seltos",
    category: "Cars",
    year: 2023,
    model: "Seltos",
    price: 950000,
    location: "Thane",
    dealer: "Auto Galaxy",
    image:
      "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800",
    type: "Used",

    kilometers: "Not specified",
    owner: "Not specified",
    colour: "Not specified",
    transmission: "Not specified",
    fuel: "Not specified",
    registrationNo: "Not specified",
    fitness: "Not specified",
    permit: "Not specified",
    tax: "Not specified"
  },

  // MARUTI ERTIGA FROM YOUR SCREENSHOT

  {
    id: 7,
    name: "Maruti Ertiga VXI CNG",
    category: "Cars",
    year: 2025,
    model: "VXI CNG",
    price: 975000,
    location: "Navi Mumbai",
    dealer: "Vehicle Dealer",
    image:
      "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=800",
    type: "Used",

    kilometers: "72,168",
    owner: "Single",
    colour: "White",
    transmission: "Manual",
    fuel: "Petrol + CNG",
    registrationNo: "MH48",
    fitness: "04-06-2027",
    permit: "05-06-2030",
    tax: "31-10-2026"
  }

];


// ==========================================
// MAIN APP
// ==========================================

function App() {

  const [search, setSearch] = useState("");

  const [category, setCategory] = useState("All");

  const [maxPrice, setMaxPrice] = useState(2000000);

  // Selected vehicle for details popup
  const [selectedVehicle, setSelectedVehicle] = useState(null);


  // ==========================================
  // FILTER VEHICLES
  // ==========================================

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


  // ==========================================
  // FORMAT PRICE
  // ==========================================

  const formatPrice = (price) => {

    return "₹" + price.toLocaleString("en-IN");

  };


  // ==========================================
  // VEHICLE CATEGORIES
  // ==========================================

  const categories = [

    { name: "All", icon: "🚘" },

    { name: "Cars", icon: "🚗" },

    { name: "Bikes", icon: "🏍️" },

    { name: "Scooters", icon: "🛵" }

  ];


  // ==========================================
  // VEHICLE SPECIFICATIONS
  // ==========================================

  const getSpecifications = (vehicle) => {

    return [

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

      ["Tax", vehicle.tax]

    ];

  };


  // ==========================================
  // MESSAGE DEALER
  // ==========================================

  const messageDealer = (vehicle) => {

    const message = encodeURIComponent(
      `Hello, I am interested in ${vehicle.name}. Please share more details.`
    );

    // Replace with the dealer's actual WhatsApp number.
    const dealerWhatsAppNumber = "";

    if (!dealerWhatsAppNumber) {

      alert(
        `Dealer contact details are not available yet.\nDealer: ${vehicle.dealer}`
      );

      return;

    }

    window.open(
      `https://wa.me/${dealerWhatsAppNumber}?text=${message}`,
      "_blank"
    );

  };


  // ==========================================
  // RETURN JSX
  // ==========================================

  return (

    <div className="website">


      {/* ==================================
          NAVBAR
      ================================== */}

      <nav className="navbar">

        <div className="logo">
          Eswara<span> Motors</span>
        </div>

        <div className="nav-links">

          <a href="#home">Home</a>

          <a href="#vehicles">Vehicles</a>

          <a href="#categories">Categories</a>

          <a href="#about">About</a>

        </div>

        <div className="nav-buttons">

          <button className="login-btn">
            Login
          </button>

        </div>

      </nav>



      {/* ==================================
          HERO SECTION
      ================================== */}

      <section className="hero" id="home">

        <div className="hero-content">

          <span className="hero-tag">
            YOUR TRUSTED VEHICLE MARKETPLACE
          </span>

          <h1>
            Find Your Dream Vehicle

            <span>
              {" "}At The Right Price.
            </span>
          </h1>

          <p>
            Discover affordable cars, bikes and scooters
            from trusted dealers near you.
          </p>


          {/* SEARCH */}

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
                  behavior: "smooth"
                })
              }
            >
              Search Vehicles
            </button>

          </div>


          {/* HERO STATS */}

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



      {/* ==================================
          CATEGORIES
      ================================== */}

      <section
        className="categories section"
        id="categories"
      >

        <div className="section-heading">

          <span>EXPLORE VEHICLES</span>

          <h2>Browse By Category</h2>

          <p>
            Choose the vehicle that matches your lifestyle.
          </p>

        </div>


        <div className="category-grid">

          {categories.map((item) => (

            <div
              className={`category-card ${
                category === item.name ? "active" : ""
              }`}
              key={item.name}
              onClick={() => setCategory(item.name)}
            >

              <div className="category-icon">
                {item.icon}
              </div>

              <h3>{item.name}</h3>

              <p>Explore Vehicles</p>

            </div>

          ))}

        </div>

      </section>



      {/* ==================================
          VEHICLE LIST
      ================================== */}

      <section
        className="vehicles section"
        id="vehicles"
      >

        <div className="section-heading">

          <span>OUR COLLECTION</span>

          <h2>Featured Vehicles</h2>

          <p>
            Find quality vehicles at affordable prices.
          </p>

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



        {/* ==================================
            VEHICLE CARDS
        ================================== */}

        <div className="vehicle-grid">

          {filteredVehicles.length > 0 ? (

            filteredVehicles.map((vehicle) => (

              <div
                className="vehicle-card"
                key={vehicle.id}
              >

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

                  <h2>
                    {formatPrice(vehicle.price)}
                  </h2>


                  <div className="vehicle-info">

                    <span>
                      📍 {vehicle.location}
                    </span>

                    <span>
                      🏢 {vehicle.dealer}
                    </span>

                  </div>


                  {/* VIEW DETAILS BUTTON */}

                  <button
                    className="details-btn"
                    onClick={() => setSelectedVehicle(vehicle)}
                  >
                    View Details →
                  </button>

                </div>

              </div>

            ))

          ) : (

            <div className="no-results">

              <h3>No vehicles found!</h3>

              <p>
                Try changing your search or budget.
              </p>

            </div>

          )}

        </div>

      </section>



      {/* ==================================
          VEHICLE DETAILS MODAL
      ================================== */}

      {selectedVehicle && (

        <div
          className="vehicle-modal-overlay"
          onClick={() => setSelectedVehicle(null)}
        >

          <div
            className="vehicle-modal"
            onClick={(e) => e.stopPropagation()}
          >


            {/* CLOSE BUTTON */}

            <button
              className="modal-close"
              onClick={() => setSelectedVehicle(null)}
              aria-label="Close vehicle details"
            >
              ×
            </button>



            {/* VEHICLE IMAGE */}

            <div className="modal-image-container">

              <img
                src={selectedVehicle.image}
                alt={selectedVehicle.name}
                className="modal-vehicle-image"
              />

            </div>



            {/* VEHICLE CONTENT */}

            <div className="modal-content">


              {/* VEHICLE NAME */}

              <h2>
                {selectedVehicle.name}
              </h2>


              {/* VEHICLE PRICE */}

              <h3 className="modal-price">
                {formatPrice(selectedVehicle.price)}
              </h3>



              {/* VEHICLE DESCRIPTION */}

              <div className="modal-description">

                <p>
                  {selectedVehicle.name}
                </p>


                {/* DYNAMIC SPECIFICATIONS */}

                {getSpecifications(selectedVehicle).map(
                  ([label, value]) => (

                    <p key={label}>
                      {label} - {value}
                    </p>

                  )
                )}


                <p>
                  Price = {formatPrice(selectedVehicle.price)}
                </p>

              </div>



              {/* DEALER INFORMATION */}

              <div className="modal-dealer-info">

                <h3>Dealer Information</h3>

                <p>
                  Dealer - {selectedVehicle.dealer}
                </p>

                <p>
                  Location - {selectedVehicle.location}
                </p>

              </div>



              {/* MESSAGE DEALER */}

              <button
                className="message-dealer-btn"
                onClick={() => messageDealer(selectedVehicle)}
              >
                Message Dealer
              </button>


              {/* CLOSE MODAL */}

              <button
                className="close-details-btn"
                onClick={() => setSelectedVehicle(null)}
              >
                Close Details
              </button>


            </div>

          </div>

        </div>

      )}


      {/* ==================================
          ABOUT
      ================================== */}

      <section
        className="about section"
        id="about"
      >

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



      {/* ==================================
          FOOTER
      ================================== */}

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
          © 2026 Teja Munikrishna Geddam. All Rights Reserved.
        </p>

      </footer>


    </div>

  );

}


export default App;