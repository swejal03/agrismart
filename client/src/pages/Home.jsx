
import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Home.css";

const crops = [
  {
    name: "Rice",
    category: "Cereal",
    season: "Kharif",
    duration: "120–150 days",
    description: "A major food crop that grows well in warm and water-rich conditions.",
    image:
      "https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Wheat",
    category: "Cereal",
    season: "Rabi",
    duration: "110–130 days",
    description: "A widely cultivated cereal crop requiring cool weather during growth.",
    image:
      "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Sugarcane",
    category: "Cash Crop",
    season: "Year-round",
    duration: "10–18 months",
    description: "An important commercial crop used for sugar and related products.",
    image:
      "https://images.unsplash.com/photo-1589927986089-35812388d1f4?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Cotton",
    category: "Cash Crop",
    season: "Kharif",
    duration: "150–180 days",
    description: "A valuable fibre crop that needs suitable soil and moderate rainfall.",
    image:
        "https://seedvilleusa.com/cdn/shop/files/shutterstock_2140338465crop23.jpg?v=1772425908&width=1946",
    },
  {
    name: "Soybean",
    category: "Oilseed",
    season: "Kharif",
    duration: "90–120 days",
    description: "An oilseed and protein-rich crop suitable for several Indian regions.",
    image:
      "https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Maize",
    category: "Cereal",
    season: "Kharif / Rabi",
    duration: "90–120 days",
    description: "A versatile crop used for food, animal feed and industrial purposes.",
    image:
      "https://api-com.lidea-seeds.com/uploads/2022/03/es_perspective_min.jpg",
  },
];

const services = [
  {
    number: "01",
    icon: "bi bi-stars",
    title: "Smart Crop Recommendation",
    description:
      "Get crop suggestions based on soil type, season, location and available farm details.",
    color: "green",
  },
  {
    number: "02",
    icon: "bi bi-cloud-sun",
    title: "Weather Information",
    description:
      "Check weather conditions and forecasts to make better decisions for daily farm activities.",
    color: "blue",
  },
  {
    number: "03",
    icon: "bi bi-moisture",
    title: "Soil Management",
    description:
      "Understand soil characteristics and learn about suitable soil management practices.",
    color: "orange",
  },
  {
    number: "04",
    icon: "bi bi-shield-check",
    title: "Disease Advisory",
    description:
      "Explore crop disease information, symptoms and recommended preventive measures.",
    color: "red",
  },
  {
    number: "05",
    icon: "bi bi-book",
    title: "Crop Knowledge",
    description:
      "Explore useful crop information, growing seasons, duration and cultivation guidance.",
    color: "purple",
  },
  {
    number: "06",
    icon: "bi bi-calendar2-check",
    title: "Farm Management",
    description:
      "Organize crop plans, expenses, inventory, reminders and important farm activities.",
    color: "teal",
  },
];

const tips = [
  {
    icon: "bi bi-flower1",
    title: "Take Care of Your Soil",
    description:
      "Understand your soil type and maintain soil fertility through balanced nutrient management.",
    tag: "Soil Health",
  },
  {
    icon: "bi bi-droplet-half",
    title: "Use Water Wisely",
    description:
      "Plan irrigation according to crop requirements and weather conditions to reduce water wastage.",
    tag: "Water Management",
  },
  {
    icon: "bi bi-shield-plus",
    title: "Monitor Crop Health",
    description:
      "Regularly inspect crops for unusual symptoms and take timely preventive action.",
    tag: "Crop Protection",
  },
];

const categories = ["All", "Cereal", "Cash Crop", "Oilseed"];

function Home() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredCrops = useMemo(() => {
    return crops.filter((crop) => {
      const matchesCategory =
        activeCategory === "All" || crop.category === activeCategory;

      const matchesSearch =
        crop.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        crop.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        crop.season.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [searchTerm, activeCategory]);

  return (
    <>
      <Navbar />

      <main className="agri-home">
        {/* HERO SECTION */}
        <section className="hero-section">
          <div className="hero-background-shape hero-shape-one"></div>
          <div className="hero-background-shape hero-shape-two"></div>

          <div className="container hero-container">
            <div className="row align-items-center g-5">
              <div className="col-lg-7">
                <div className="hero-content">
                  <div className="hero-label">
                    <span className="hero-label-dot"></span>
                    SMARTER FARMING. BETTER TOMORROW.
                  </div>

                  <h1>
                    Grow Smarter.
                    <br />
                    <span>Farm Better.</span>
                    <br />
                    Live Greener.
                  </h1>

                  <p className="hero-description">
                    Empowering farmers with smart crop recommendations,
                    weather insights and practical agricultural guidance.
                    Make informed decisions and take your farming journey
                    towards a better future.
                  </p>

                  <div className="hero-actions">
                    <Link to="/register" className="btn hero-primary-btn">
                      Get Started
                      <i className="bi bi-arrow-right"></i>
                    </Link>

                    <a href="#services" className="btn hero-secondary-btn">
                      Discover Features
                      <i className="bi bi-play-circle"></i>
                    </a>
                  </div>

                  <div className="hero-trust">
                    <div className="hero-trust-icon">
                      <i className="bi bi-leaf"></i>
                    </div>
                    <div>
                      <strong>Technology for Agriculture</strong>
                      <span>Helping farmers make informed decisions</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-lg-5">
                <div className="hero-visual">
                  <div className="hero-image-frame">
                    <img
                      src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1100&q=90"
                      alt="Beautiful green agricultural field"
                    />

                    <div className="hero-image-overlay"></div>

                    <div className="hero-image-caption">
                      <span className="caption-icon">
                        <i className="bi bi-tree"></i>
                      </span>
                      <div>
                        <strong>Smart Agriculture</strong>
                        <span>Growing a sustainable future</span>
                      </div>
                    </div>
                  </div>

                  <div className="hero-floating-card">
                    <div className="floating-icon">
                      <i className="bi bi-sun"></i>
                    </div>
                    <div>
                      <strong>Plan with Confidence</strong>
                      <span>Make informed farming decisions</span>
                    </div>
                  </div>

                  <div className="hero-decoration">
                    <i className="bi bi-flower2"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* INTRODUCTION SECTION */}
        <section className="intro-section section-padding">
          <div className="container">
            <div className="intro-grid">
              <div className="intro-left">
                <span className="section-eyebrow">
                  <i className="bi bi-flower1"></i>
                  WELCOME TO AGRISMART
                </span>

                <h2>
                  Bringing Smart
                  <span> Technology to Farming</span>
                </h2>
              </div>

              <div className="intro-right">
                <p>
                  Agriculture is changing, and technology can make farming
                  more informed and organized. AgriSmart brings useful
                  agricultural information and farm management tools
                  together in one platform.
                </p>

                <div className="intro-highlight">
                  <i className="bi bi-check-circle-fill"></i>
                  <span>
                    Practical agricultural guidance in one convenient place.
                  </span>
                </div>
              </div>
            </div>

            <div className="intro-stats">
              <div className="intro-stat">
                <div className="intro-stat-icon">
                  <i className="bi bi-lightbulb"></i>
                </div>
                <div>
                  <strong>Smart Insights</strong>
                  <span>Better-informed decisions</span>
                </div>
              </div>

              <div className="intro-stat">
                <div className="intro-stat-icon">
                  <i className="bi bi-cloud-sun"></i>
                </div>
                <div>
                  <strong>Weather Updates</strong>
                  <span>Weather-based planning</span>
                </div>
              </div>

              <div className="intro-stat">
                <div className="intro-stat-icon">
                  <i className="bi bi-journal-check"></i>
                </div>
                <div>
                  <strong>Farm Management</strong>
                  <span>Organized farm activities</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SERVICES SECTION */}
        <section className="services-section section-padding" id="services">
          <div className="container">
            <div className="section-heading text-center">
              <span className="section-eyebrow">
                <i className="bi bi-grid"></i>
                WHAT WE OFFER
              </span>

              <h2>
                Everything Your Farm
                <span> Needs in One Place</span>
              </h2>

              <p>
                Explore useful tools and agricultural information designed
                to support smarter farming practices.
              </p>
            </div>

            <div className="row g-4 service-grid">
              {services.map((service) => (
                <div className="col-md-6 col-lg-4" key={service.number}>
                  <div className="service-card">
                    <div className="service-card-top">
                      <div className={`service-icon ${service.color}`}>
                        <i className={service.icon}></i>
                      </div>
                      <span className="service-number">{service.number}</span>
                    </div>

                    <h3>{service.title}</h3>
                    <p>{service.description}</p>

                    <div className="service-card-bottom">
                      <span className="service-line"></span>
                      <i className="bi bi-leaf"></i>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CROP EXPLORER */}
        <section className="crop-section section-padding" id="crops">
          <div className="container">
            <div className="crop-heading-row">
              <div className="section-heading">
                <span className="section-eyebrow">
                  <i className="bi bi-seedling"></i>
                  CROP KNOWLEDGE
                </span>

                <h2>
                  Explore Popular
                  <span> Agricultural Crops</span>
                </h2>

                <p>
                  Discover basic information about different crops and their
                  growing seasons.
                </p>
              </div>

              <div className="crop-heading-icon">
                <i className="bi bi-flower2"></i>
              </div>
            </div>

            <div className="crop-toolbar">
              <div className="crop-search">
                <i className="bi bi-search"></i>
                <input
                  type="text"
                  placeholder="Search crops or seasons..."
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  aria-label="Search crops"
                />

                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    aria-label="Clear search"
                  >
                    <i className="bi bi-x-circle"></i>
                  </button>
                )}
              </div>

              <div className="crop-filters">
                {categories.map((category) => (
                  <button
                    type="button"
                    key={category}
                    className={
                      activeCategory === category
                        ? "crop-filter active"
                        : "crop-filter"
                    }
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            <div className="row g-4 crop-grid">
              {filteredCrops.length > 0 ? (
                filteredCrops.map((crop) => (
                  <div className="col-sm-6 col-lg-4" key={crop.name}>
                    <article className="crop-card">
                      <div className="crop-image-wrap">
                        <img src={crop.image} alt={`${crop.name} crop`} />
                        <span className="crop-category">
                          {crop.category}
                        </span>
                      </div>

                      <div className="crop-card-body">
                        <div className="crop-card-title">
                          <h3>{crop.name}</h3>
                          <span>
                            <i className="bi bi-flower1"></i>
                          </span>
                        </div>

                        <p>{crop.description}</p>

                        <div className="crop-meta">
                          <div>
                            <i className="bi bi-calendar3"></i>
                            <span>{crop.season}</span>
                          </div>
                          <div>
                            <i className="bi bi-clock"></i>
                            <span>{crop.duration}</span>
                          </div>
                        </div>
                      </div>
                    </article>
                  </div>
                ))
              ) : (
                <div className="col-12">
                  <div className="crop-empty">
                    <i className="bi bi-search"></i>
                    <h3>No crops found</h3>
                    <p>Try another search term or select a different category.</p>
                    <button
                      type="button"
                      className="btn empty-reset-btn"
                      onClick={() => {
                        setSearchTerm("");
                        setActiveCategory("All");
                      }}
                    >
                      Reset Filters
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="crop-note">
              <i className="bi bi-info-circle"></i>
              <span>
                Crop duration and growing seasons may vary according to
                variety, region and local farming conditions.
              </span>
            </div>
          </div>
        </section>

        {/* RECOMMENDATION CTA */}
        <section className="recommendation-section">
          <div className="container">
            <div className="recommendation-card">
              <div className="recommendation-decoration decoration-one"></div>
              <div className="recommendation-decoration decoration-two"></div>

              <div className="recommendation-content">
                <span className="recommendation-label">
                  <i className="bi bi-stars"></i>
                  MAKE A SMARTER CHOICE
                </span>

                <h2>
                  Not Sure Which Crop
                  <br />
                  Is Right for Your Farm?
                </h2>

                <p>
                  Use crop recommendation features to explore suitable crop
                  options based on your farm details and agricultural needs.
                </p>

                <Link to="/register" className="btn recommendation-btn">
                  Explore Crop Recommendations
                  <i className="bi bi-arrow-right"></i>
                </Link>
              </div>

              <div className="recommendation-visual">
                <div className="recommendation-circle">
                  <i className="bi bi-flower1"></i>
                </div>
                <span className="recommendation-leaf leaf-one">
                  <i className="bi bi-leaf"></i>
                </span>
                <span className="recommendation-leaf leaf-two">
                  <i className="bi bi-flower2"></i>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* WEATHER SECTION */}
        <section className="weather-section section-padding" id="weather">
          <div className="container">
            <div className="row align-items-center g-5">
              <div className="col-lg-6">
                <div className="weather-image">
                  <img
                    src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1100&q=90"
                    alt="Sunlight over a green agricultural landscape"
                  />

                  <div className="weather-image-badge">
                    <i className="bi bi-cloud-sun"></i>
                    <div>
                      <strong>Weather Matters</strong>
                      <span>Plan your farm activities</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-lg-6">
                <div className="weather-content">
                  <span className="section-eyebrow">
                    <i className="bi bi-cloud-sun"></i>
                    WEATHER INFORMATION
                  </span>

                  <h2>
                    Stay Prepared for
                    <span> Changing Weather</span>
                  </h2>

                  <p>
                    Weather conditions influence sowing, irrigation,
                    fertilizer application and harvesting. Access weather
                    information to plan your agricultural activities more
                    effectively.
                  </p>

                  <div className="weather-benefits">
                    <div>
                      <i className="bi bi-check-circle-fill"></i>
                      Current weather information
                    </div>
                    <div>
                      <i className="bi bi-check-circle-fill"></i>
                      Forecast information
                    </div>
                    <div>
                      <i className="bi bi-check-circle-fill"></i>
                      Better agricultural planning
                    </div>
                  </div>

                  <Link to="/register" className="btn weather-btn">
                    Explore Weather Features
                    <i className="bi bi-arrow-right"></i>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="process-section section-padding">
          <div className="container">
            <div className="section-heading text-center">
              <span className="section-eyebrow">
                <i className="bi bi-diagram-3"></i>
                SIMPLE PROCESS
              </span>

              <h2>
                Get Started in
                <span> Three Easy Steps</span>
              </h2>

              <p>
                Begin your smart farming journey with a few simple steps.
              </p>
            </div>

            <div className="process-grid">
              <div className="process-step">
                <div className="process-icon">
                  <i className="bi bi-person-plus"></i>
                  <span>01</span>
                </div>
                <h3>Create Your Account</h3>
                <p>
                  Register on AgriSmart and create your farmer profile.
                </p>
              </div>

              <div className="process-connector">
                <i className="bi bi-arrow-right"></i>
              </div>

              <div className="process-step">
                <div className="process-icon">
                  <i className="bi bi-house-check"></i>
                  <span>02</span>
                </div>
                <h3>Add Your Farm Details</h3>
                <p>
                  Enter your farm location, land area and relevant details.
                </p>
              </div>

              <div className="process-connector">
                <i className="bi bi-arrow-right"></i>
              </div>

              <div className="process-step">
                <div className="process-icon">
                  <i className="bi bi-graph-up-arrow"></i>
                  <span>03</span>
                </div>
                <h3>Explore Smart Features</h3>
                <p>
                  Use agricultural information and farm management tools.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FARMING TIPS */}
        <section className="tips-section section-padding" id="tips">
          <div className="container">
            <div className="section-heading text-center">
              <span className="section-eyebrow">
                <i className="bi bi-journal-richtext"></i>
                FARMER KNOWLEDGE
              </span>

              <h2>
                Simple Practices for
                <span> Better Farming</span>
              </h2>

              <p>
                A few useful practices can help support healthier crops
                and more organized farm management.
              </p>
            </div>

            <div className="row g-4 tips-grid">
              {tips.map((tip, index) => (
                <div className="col-md-6 col-lg-4" key={tip.title}>
                  <article className="tip-card">
                    <div className="tip-card-top">
                      <div className="tip-icon">
                        <i className={tip.icon}></i>
                      </div>
                      <span className="tip-number">
                        0{index + 1}
                      </span>
                    </div>

                    <span className="tip-tag">{tip.tag}</span>
                    <h3>{tip.title}</h3>
                    <p>{tip.description}</p>

                    <div className="tip-card-bottom">
                      <span></span>
                      <i className="bi bi-leaf"></i>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CONTACT SECTION */}
        <section className="contact-section section-padding" id="contact">
          <div className="container">
            <div className="contact-main">
              <div className="contact-content">
                <span className="contact-eyebrow">
                  <i className="bi bi-chat-dots"></i>
                  GET IN TOUCH
                </span>

                <h2>
                  Let's Grow a
                  <span> Better Future Together.</span>
                </h2>

                <p>
                  Have a question or want to know more about AgriSmart?
                  Get in touch with us. We would be happy to hear from you.
                </p>

                <Link to="/register" className="btn contact-cta">
                  Join AgriSmart
                  <i className="bi bi-arrow-right"></i>
                </Link>
              </div>

              <div className="contact-details">
                <a
                  href="mailto:agrismart@gmail.com"
                  className="contact-detail-card"
                >
                  <div className="contact-detail-icon">
                    <i className="bi bi-envelope"></i>
                  </div>
                  <div>
                    <span>Email Us</span>
                    <strong>agrismart@gmail.com</strong>
                  </div>
                  <i className="bi bi-arrow-up-right contact-detail-arrow"></i>
                </a>

                <a
                  href="tel:+917821987805"
                  className="contact-detail-card"
                >
                  <div className="contact-detail-icon">
                    <i className="bi bi-telephone"></i>
                  </div>
                  <div>
                    <span>Call Us</span>
                    <strong>+91 78219 87805</strong>
                  </div>
                  <i className="bi bi-arrow-up-right contact-detail-arrow"></i>
                </a>

                <a
                  href="https://wa.me/917821987805"
                  target="_blank"
                  rel="noreferrer"
                  className="contact-detail-card"
                >
                  <div className="contact-detail-icon whatsapp-icon">
                    <i className="bi bi-whatsapp"></i>
                  </div>
                  <div>
                    <span>WhatsApp</span>
                    <strong>Chat with AgriSmart</strong>
                  </div>
                  <i className="bi bi-arrow-up-right contact-detail-arrow"></i>
                </a>
              </div>
            </div>

            <div className="contact-bottom">
              <div>
                <i className="bi bi-leaf-fill"></i>
                <span>AgriSmart — Growing Smarter Together</span>
              </div>
              <span>Technology • Knowledge • Agriculture</span>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Home;
