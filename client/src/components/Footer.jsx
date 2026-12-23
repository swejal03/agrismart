
import './Footer.css';

function Footer() {
  return (
    <footer className="agri-footer">
      <div className="container py-4">
        <div className="row align-items-center">
          <div className="col-md-6 text-center text-md-start">
            <h5 className="footer-brand">
              <i className="bi bi-flower1 me-2"></i>
              SmartAgri
            </h5>
            <p className="mb-0">
              Smart farming decisions for a better agricultural future.
            </p>
          </div>

          <div className="col-md-6 text-center text-md-end mt-3 mt-md-0">
            <p className="mb-0">
              © {new Date().getFullYear()} Smart Agriculture System.
              All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
