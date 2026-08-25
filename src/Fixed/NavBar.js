import { Link } from "react-router-dom";

export default function NavBar() {
  return (
    <>
      <nav className="navbar navbar-expand-lg bg-body-tertiary bg-dark fixed-top" style={{ marginTop: "-10px" }}>
        <div className="container-fluid bg-dark">
          <a className="navbar-brand me-2" href="">
            <img
              src="https://file.aiquickdraw.com/imgcompressed/img/compressed_ca64e4ffdba3f7e7d8bd72fbaffe6afa.webp"
              height="36px"
              width="100%"
              alt="Welcome Logo"
              loading="lazy"
              style={{ marginTop: "10px"}}
            />
          </a>

          <button
            data-mdb-collapse-init
            className="navbar-toggler"
            type="button"
            data-mdb-target="#navbarButtonsExample"
            aria-controls="navbarButtonsExample"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <i className="fas fa-bars"></i>
          </button>

          <div className="collapse navbar-collapse" id="navbarButtonsExample">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              <li className="nav-item">
                <a className="nav-link text-white" href="">
                  Welcome Buddy.!
                </a>
              </li>
            </ul>

            <div className="d-flex align-items-center">
              <Link to="/login" className="btn btn-dark px-9" role="button">
                Login
                <i className="fab fa-github"></i>
              </Link>
              <Link
                to="/order"
                className="btn btn-warning me-3"
                style={{ color: "white", textDecoration: "none" }}
              >
                <i className="bi bi-cart3 me-1"></i> Cart
              </Link>

              <Link
                to="/favourite"
                className="btn btn-danger me-3"
                style={{ color: "white", textDecoration: "none" }}
              >
                <i className="bi bi-heart me-1"></i> Favorites
              </Link>

              <button type="button" className="btn btn-primary me-3">
                Help
              </button>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
