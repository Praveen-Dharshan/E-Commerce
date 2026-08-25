export default function Footer() {
  return (
    <>
      <footer className="text-center text-lg-start bg-body-tertiary text-muted">
        <section className="bg-dark text-white">
          <div className="container text-center text-md-start mt-5">
            <div className="row mt-3">
              <div className="col-md-3 col-lg-4 col-xl-3 mx-auto mb-4">
                <h6 className="text-uppercase fw-bold mb-4">
                  <br></br>
                  <i className="fas fa-gem me-3"></i>prvndharshiz
                </h6>
                <p>
                  Here you can use rows and columns to organize your footer
                  content. Lorem ipsum dolor sit amet, consectetur adipisicing
                  elit.
                </p>
              </div>
              <div className="col-md-2 col-lg-2 col-xl-2 mx-auto mb-4">
                <br></br>
                <h6 className="text-uppercase fw-bold mb-4">Social Links</h6>
                <p>
                  <a href="#!" className="text-decoration-none">
                    FaceBook
                  </a>
                </p>
                <p>
                  <a href="#!" className="text-decoration-none">
                    Twitter
                  </a>
                </p>
                <p>
                  <a href="#!" className="text-decoration-none">
                    Instagram
                  </a>
                </p>
              </div>
              <div className="col-md-3 col-lg-2 col-xl-2 mx-auto mb-4">
                <br></br>
                <h6 className="text-uppercase fw-bold mb-4">Useful links</h6>
                <p>
                  <a href="#!" className="nav-link text-decoration-none">
                    Pricing
                  </a>
                </p>
                <p>
                  <a href="#!" className="nav-link text-decoration-none">
                    Settings
                  </a>
                </p>
                <p>
                  <a href="#!" className="nav-link text-decoration-none">
                    Orders
                  </a>
                </p>
              </div>
              <div className="col-md-4 col-lg-3 col-xl-3 mx-auto mb-md-0 mb-4">
                <br></br>
                <h6 className="text-uppercase fw-bold mb-4">Contact</h6>
                <p>
                  <i className="fas fa-home me-1"></i> New York, NY 10012, US
                </p>
                <p>
                  <i className="fas fa-envelope me-1"></i>
                  info@example.com
                </p>
                <p>
                  <i className="fas fa-phone me-1"></i> + 01 234 567 88
                </p>
              </div>
            </div>
          </div>
        </section>
        <a className="nav-link text-decoration-none text-center" href="">
          © 2021 Copyright : prvndharshiz.com
        </a>
      </footer>
    </>
  );
}
