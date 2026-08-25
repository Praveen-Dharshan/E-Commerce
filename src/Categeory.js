import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const CategoryCard = ({ category }) => {
  return (
    <div className="col-md-4 col-sm-6 mb-4">
      <div className="card h-100 shadow-sm border-0 template-card overflow-hidden">
        {category.imageurl ? (
          <div style={{ height: "200px", backgroundColor: "#f8f9fa" }}>
            <img
              src={category.imageurl}
              className="w-100 h-100 object-fit-cover"
              alt={category.name}
            />
          </div>
        ) : (
          <div
            className="d-flex justify-content-center align-items-center bg-light"
            style={{ height: "200px" }}
          >
            <i
              className="bi bi-image text-muted"
              style={{ fontSize: "4rem" }}
            ></i>
          </div>
        )}

        <div className="card-body d-flex flex-column text-center py-4 bg-white border-start border-end border-bottom-0">
          <h4 className="card-title text-dark fw-bold mb-2 text-capitalize">
            {category.name || "Unnamed category"}
          </h4>
          <p
            className="card-text text-muted small flex-grow-1"
            style={{
              display: "-webkit-box",
              WebkitLineClamp: 3,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {category.description ||
              "No description available for this category. Discover amazing products inside."}
          </p>
        </div>

        <div className="card-footer bg-white border-start border-end border-bottom border-top-0 text-center pb-4 pt-0">
          <Link
            to={`/products/${category.categeoryId}`}
            className="btn btn-outline-primary px-4 py-2 rounded-pill fw-medium w-100 shadow-sm"
          >
            View Products
          </Link>
        </div>
      </div>
    </div>
  );
};

export default function Categeory() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch("http://localhost:8000/getCategeory");
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setCategories(data);
    } catch (err) {
      console.error("Failed to fetch categories.", err);
      setError("Unable to reach backend server. Showing offline data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5 bg-light min-vh-100">
      <div className="text-center mb-5 pt-3">
        <h1 className="display-4 fw-bold text-dark mb-3">
          Our Product Categories
        </h1>
        <p className="lead text-muted mx-auto" style={{ maxWidth: "600px" }}>
          Explore our wide range of categories. Start shopping with the best
          collections available right now.
        </p>

        {error && (
          <div
            className="alert alert-warning mt-4 mx-auto shadow-sm"
            style={{ maxWidth: "600px" }}
            role="alert"
          >
            <i className="bi bi-exclamation-triangle-fill me-2"></i>
            {error}
          </div>
        )}
      </div>

      <div className="row g-4 justify-content-center">
        {categories.map((category) => (
          <CategoryCard key={category.categeoryId} category={category} />
        ))}
        {categories.length === 0 && !error && (
          <div className="col-12 text-center text-muted py-5">
            <h4>No Categories Available</h4>
          </div>
        )}
      </div>

      {/* Small inline style block to add hover effect since user didn't want a custom CSS file but hovering looks good */}
      <style>{`
        .template-card {
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        .template-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 1rem 3rem rgba(0,0,0,.175)!important;
        }
      `}</style>
    </div>
  );
}
