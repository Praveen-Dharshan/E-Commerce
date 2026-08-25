import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";

const CategoryProducts = () => {
  const { categoryId } = useParams();
  const [products, setProducts] = useState([]);
  const [categoryName, setCategoryName] = useState("Category");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCategoryData();
  }, [categoryId]);


  const fetchCategoryData = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch category details to get the name
      const categoryRes = await fetch(
        `http://localhost:8000/getCategeory/${categoryId}`,
      );
      if (categoryRes.ok) {
        const categoryData = await categoryRes.json();
        setCategoryName(categoryData.name || `Category ${categoryId}`);
      }

      // 2. Fetch all products and filter locally (since backend doesn't have a specific endpoint for products by categoryId, only categoryName)
      const productsRes = await fetch("http://localhost:8000/getProduct");
      if (!productsRes.ok) {
        throw new Error("Failed to fetch products");
      }
      const productsData = await productsRes.json();

      // Filter products that belong to this categoryId
      const filteredProducts = productsData.filter(
        (product) =>
          product.categeory &&
          product.categeory.categeoryId === parseInt(categoryId),
      );

      setProducts(filteredProducts);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError(
        "Unable to load products. Please check your backend connection.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5 bg-light min-vh-100">
      <div className="d-flex justify-content-between align-items-center mb-4 pt-3">
        <div>
          <Link
            to="/categeory"
            className="btn btn-outline-secondary btn-sm mb-2"
          >
            <i className="bi bi-arrow-left me-1"></i> Back to Categories
          </Link>
          <h1 className="display-5 fw-bold text-dark mb-0 text-capitalize">
            {categoryName} Products
          </h1>
        </div>
      </div>

      {error && (
        <div className="alert alert-warning shadow-sm" role="alert">
          {error}
        </div>
      )}

      {/* Product List Section */}
      <div className="row g-4 pt-2">
        {products.length === 0 && !error ? (
          <div className="col-12 text-center py-5">
            <div className="bg-white rounded-4 shadow-sm p-5 border">
              <i
                className="bi bi-box-seam text-muted"
                style={{ fontSize: "4rem" }}
              ></i>
              <h3 className="mt-3 text-dark fw-bold">No Products Found</h3>
              <p className="text-muted">
                There are currently no products in the {categoryName} category.
              </p>
            </div>
          </div>
        ) : (
          products.map((product) => (
            <div key={product.productId} className="col-md-6 col-lg-4 col-xl-3">
              <div className="card h-100 border-0 shadow-sm product-card overflow-hidden">
                <div
                  className="position-relative"
                  style={{ height: "220px", backgroundColor: "#f8f9fa" }}
                >
                  <Link
                    to={`/product/${product.productId}`}
                    className="d-block w-100 h-100"
                  >
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        className="w-100 h-100 object-fit-cover"
                        alt={product.productName}
                      />
                    ) : (
                      <div className="w-100 h-100 d-flex justify-content-center align-items-center text-muted">
                        <i
                          className="bi bi-image"
                          style={{ fontSize: "3rem" }}
                        ></i>
                      </div>
                    )}
                  </Link>
                  {product.discount > 0 && (
                    <span className="position-absolute top-0 start-0 m-3 badge bg-danger rounded-pill px-3 py-2 shadow-sm">
                      {product.discount}% OFF
                    </span>
                  )}
                  {product.flag && (
                    <span className="position-absolute top-0 end-0 m-3 badge bg-warning text-dark rounded-pill px-3 py-2 shadow-sm">
                      <i className="bi bi-star-fill me-1"></i> Featured
                    </span>
                  )}
                </div>

                <div className="card-body d-flex flex-column p-4">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <Link
                      to={`/product/${product.productId}`}
                      className="text-decoration-none"
                    >
                      <h5
                        className="card-title fw-bold text-dark text-truncate mb-0"
                        title={product.productName}
                      >
                        {product.productName}
                      </h5>
                    </Link>
                  </div>

                  <div className="mb-2 d-flex align-items-center">
                    <div className="text-warning me-2">
                      <i className="bi bi-star-fill"></i>{" "}
                      <span className="text-dark fw-medium">
                        {product.rating || "N/A"}
                      </span>
                    </div>
                    {product.quantity <= 0 && (
                      <span className="badge bg-danger-subtle text-danger border border-danger-subtle rounded-pill">
                        Out of Stock
                      </span>
                    )}
                  </div>

                  <p
                    className="card-text text-muted small flex-grow-1"
                    style={{
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }} 
                    >
                    {product.description ||
                      "No description available for this product."}
                  </p>

                  <div className="mt-3 pt-3 border-top d-flex justify-content-between align-items-center">
                    <div className="fw-bold fs-5 text-primary">
                      ₹{product.price.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <style>{`
        .product-card {
          transition: transform 0.3s ease, box-shadow 0.3s ease;
          border-radius: 16px !important;
        }
        .product-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 1rem 3rem rgba(0,0,0,.15)!important;
        }
        .object-fit-cover {
          object-fit: cover;
        }
      `}</style>
    </div>
  );
};

export default CategoryProducts;
