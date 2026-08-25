import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:8000/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        // Save the JWT token to User's local browser storage
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        
        // Redirect upon success
        navigate("/");
        window.dispatchEvent(new Event("loginStatusChanged"));
      } else {
        setError(data.error || "Login failed due to invalid credentials.");
      }
    } catch (err) {
      setError("An error occurred during login. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5 min-vh-100 d-flex justify-content-center align-items-center">
      <form
        className="mx-auto border bg-white p-5 rounded-4 shadow-sm"
        style={{ maxWidth: "450px", width: "100%" }}
        onSubmit={handleLogin}
      >
        <div className="text-center mb-4">
          <div className="d-inline-flex justify-content-center align-items-center bg-primary-subtle text-primary rounded-circle mb-3" style={{ width: "60px", height: "60px" }}>
            <i className="bi bi-person-fill fs-3"></i>
          </div>
          <h2 className="fw-bold text-dark">User Login</h2>
        </div>

        {error && (
          <div className="alert alert-danger rounded-3 d-flex align-items-center py-2" role="alert">
            <i className="bi bi-exclamation-triangle-fill me-2 bg-transparent text-danger"></i>
            <div>{error}</div>
          </div>
        )}

        <div className="mb-4">
          <label className="form-label fw-semibold text-dark" htmlFor="email">Email Address</label>
          <input
            type="email"
            id="email"
            className="form-control form-control-lg bg-light"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="mb-4">
          <label className="form-label fw-semibold text-dark" htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            className="form-control form-control-lg bg-light"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <div className="row mb-4">
          <div className="col d-flex">
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id="remember"
              />
              <label className="form-check-label text-muted" htmlFor="remember">
                Remember me
              </label>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-lg w-100 rounded-pill fw-bold shadow position-relative mb-4"
          disabled={loading}
          style={{ transition: "all 0.3s ease" }}
        >
          {loading ? (
            <span>
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              Signing in...
            </span>
          ) : (
            <>
              Sign in
              <i className="bi bi-box-arrow-in-right ms-2"></i>
            </>
          )}
        </button>

        <div className="text-center text-muted">
          <p>
            Not a member?{" "}
            <Link to="/register" className="text-primary text-decoration-none fw-semibold">
              Register
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}
