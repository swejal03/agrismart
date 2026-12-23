
import { Link } from 'react-router-dom';
import './Navbar.css';

function Navbar() {
  return (
    <nav className="navbar navbar-expand-xl agri-navbar sticky-top">
      <div className="container">

        {/* Logo */}
        <Link to="/" className="navbar-brand agri-logo">
          <span className="logo-icon">
            <i className="bi bi-flower3"></i>
          </span>
          <span>
            Agri<span className="logo-highlight">Smart</span>
          </span>
        </Link>

        {/* Mobile Toggle */}
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#agriNavbar"
          aria-controls="agriNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="agriNavbar">

          <ul className="navbar-nav mx-auto align-items-xl-center">

            <li className="nav-item">
              <Link className="nav-link active" to="/">Home</Link>
            </li>

            <li className="nav-item">
              <a className="nav-link" href="#about">About Us</a>
            </li>

            {/* SERVICES MEGA MENU */}
            <li className="nav-item dropdown agri-mega-parent">

              <button
                className="nav-link dropdown-toggle agri-service-toggle"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                Services
              </button>

              <div className="dropdown-menu agri-mega-menu">

                <div className="mega-grid">

                  {/* Column 1 */}
                  <div className="mega-column">
                    <h6 className="mega-heading">FARM ADVISORY</h6>

                    <Link to="/crop-recommendation" className="mega-link">
                      <i className="bi bi-flower2"></i>
                      <span>
                        <strong>Crop Recommendation</strong>
                        <small>Find suitable crops for your farm</small>
                      </span>
                    </Link>

                    <Link to="/crop-information" className="mega-link">
                      <i className="bi bi-book"></i>
                      <span>
                        <strong>Crop Information</strong>
                        <small>Explore crop cultivation details</small>
                      </span>
                    </Link>
                  </div>

                  {/* Column 2 */}
                  <div className="mega-column">
                    <h6 className="mega-heading">FARM PROTECTION</h6>

                    <Link to="/weather" className="mega-link">
                      <i className="bi bi-cloud-sun"></i>
                      <span>
                        <strong>Weather Updates</strong>
                        <small>Check weather conditions</small>
                      </span>
                    </Link>

                    <Link to="/disease-advisory" className="mega-link">
                      <i className="bi bi-shield-check"></i>
                      <span>
                        <strong>Disease Advisory</strong>
                        <small>Learn crop disease management</small>
                      </span>
                    </Link>
                  </div>

                  {/* Column 3 */}
                  <div className="mega-column">
                    <h6 className="mega-heading">FARM KNOWLEDGE</h6>

                    <Link to="/farming-tips" className="mega-link">
                      <i className="bi bi-lightbulb"></i>
                      <span>
                        <strong>Farming Tips</strong>
                        <small>Improve everyday farm practices</small>
                      </span>
                    </Link>

                    <a href="#contact" className="mega-link">
                      <i className="bi bi-headset"></i>
                      <span>
                        <strong>Farmer Support</strong>
                        <small>Get help using AgriSmart</small>
                      </span>
                    </a>
                  </div>

                </div>
              </div>
            </li>

            <li className="nav-item">
              <a className="nav-link" href="#crop-library">Crop Library</a>
            </li>

            <li className="nav-item">
              <a className="nav-link" href="#weather">Weather</a>
            </li>

            {/* RESOURCES DROPDOWN */}
            <li className="nav-item dropdown">
              <button
                className="nav-link dropdown-toggle agri-service-toggle"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                Resources
              </button>

              <ul className="dropdown-menu agri-small-menu">
                <li>
                  <a className="dropdown-item" href="#tips">Farming Tips</a>
                </li>
                <li>
                  <a className="dropdown-item" href="#disease">Disease Guide</a>
                </li>
                <li>
                  <a className="dropdown-item" href="#about">About AgriSmart</a>
                </li>
              </ul>
            </li>

            <li className="nav-item">
              <a className="nav-link" href="#contact">Contact</a>
            </li>

          </ul>

          {/* Login and Register */}
          <div className="navbar-actions">
            <Link to="/login" className="nav-login">
              Login
            </Link>

            <Link to="/register" className="btn agri-register-btn">
              Join as Farmer
              <i className="bi bi-arrow-up-right ms-2"></i>
            </Link>
          </div>

        </div>
      </div>
    </nav>
  );
}

export default Navbar;
