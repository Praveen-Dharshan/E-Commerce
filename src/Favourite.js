import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const Favourite = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadFavorites();

    const handleFavoritesUpdate = () => {
      loadFavorites();  
    };

    window.addEventListener("favoritesUpdated", handleFavoritesUpdate);

    return () => {
      window.removeEventListener("favoritesUpdated", handleFavoritesUpdate);
    };
  }, []);

  const loadFavorites = async () => {
    setLoading(true);
    try {
      const response = await fetch("http://localhost:8000/getFavourite");
      if (!response.ok) {
        throw new Error("Failed to fetch favorites");
      }
      const data = await response.json();
      setFavorites(data || []);
      setError(null);
    } catch (err) {
      console.error("Error fetching favorites:", err);
      setError("Unable to load favorites.");
    } finally {
      setLoading(false);
    }
  };

  const removeFavorite = async (favouriteId) => {
    try {
      const response = await fetch(
        `http://localhost:8000/deleteFavourite/${favouriteId}`,
        {
          method: "DELETE",
        },
      );
      if (response.ok) {
        // Optimistically update UI
        setFavorites((prevFavs) =>
          prevFavs.filter((fav) => fav.favouriteId !== favouriteId),
        );
        window.dispatchEvent(new Event("favoritesUpdated"));
      } else {
        throw new Error("Failed to delete favorite");
      }
    } catch (err) {
      console.error("Error deleting favorite:", err);
      alert("Could not remove from favorites. Please try again later.");
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center min-vh-100 d-flex justify-content-center align-items-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5 bg-light min-vh-100">
      <div className="d-flex justify-content-between align-items-center mb-4 pt-3">
        <div>
          <h1 className="display-5 fw-bold text-dark mb-0">My Favorites</h1>
        </div>
      </div>

      {error && (
        <div className="alert alert-warning shadow-sm" role="alert">
          {error}
        </div>
      )}

      <div className="pt-2">
        {favorites.length === 0 ? (
          <div className="text-center py-5">
            <div className="bg-white rounded-4 shadow-sm p-5 border">
              <i
                className="bi bi-heart text-muted"
                style={{ fontSize: "4rem" }}
              ></i>
              <h3 className="mt-3 text-dark fw-bold">No Favorites Yet</h3>
              <p className="text-muted mb-4">
                You haven't added any products to your favorites list.
              </p>
              <Link
                to="/categeory"
                className="btn btn-primary rounded-pill px-4"
              >
                Browse Products
              </Link>
            </div>
          </div>
        ) : (
          <div className="table-responsive bg-white rounded-4 shadow-sm border">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th scope="col" className="px-4 py-3 border-0">Product</th>
                  <th scope="col" className="px-4 py-3 border-0">Price</th>
                  <th scope="col" className="px-4 py-3 border-0">Rating</th>
                  <th scope="col" className="px-4 py-3 border-0 text-end">Action</th>
                </tr>
              </thead>
              <tbody className="border-top-0">
                {favorites.map((fav) => {
                  const product = fav.product;
                  if (!product) return null;

                  return (
                    <tr key={fav.favouriteId}>
                      <td className="px-4 py-3 border-bottom">
                        <Link
                          to={`/product/${product.productId}`}
                          className="text-decoration-none d-flex align-items-center"
                        >
                          <div
                            className="rounded overflow-hidden me-3 flex-shrink-0"
                            style={{
                              width: "60px",
                              height: "60px",
                              backgroundColor: "#f8f9fa",
                            }}
                          >
                            {product.imageUrl ? (
                              <img
                                src={product.imageUrl}
                                className="w-100 h-100 object-fit-cover"
                                alt={product.productName}
                              />
                            ) : (
                              <div className="w-100 h-100 d-flex justify-content-center align-items-center text-muted">
                                <i className="bi bi-image"></i>
                              </div>
                            )}
                          </div>
                          <div>
                            <h6
                              className="mb-0 text-dark fw-bold text-truncate"
                              style={{ maxWidth: "300px" }}
                            >
                              {product.productName}
                            </h6>
                            {product.discount > 0 && (
                              <span
                                className="badge bg-danger-subtle text-danger rounded-pill px-2 py-1 mt-1 d-inline-block"
                                style={{ fontSize: "0.7rem" }}
                              >
                                {product.discount}% OFF
                              </span>
                            )}
                          </div>
                        </Link>
                      </td>
                      <td className="px-4 py-3 border-bottom fw-bold text-primary">
                        ₹{product.price?.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 border-bottom">
                        <div className="d-flex align-items-center text-warning">
                          <i className="bi bi-star-fill me-1"></i>
                          <span className="text-dark fw-medium small ms-1">
                            {product.rating || "N/A"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 border-bottom text-end">
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            removeFavorite(fav.favouriteId);
                          }}
                          className="btn btn-outline-danger btn-sm rounded-circle d-inline-flex justify-content-center align-items-center hover-danger border"
                          style={{ width: "36px", height: "36px" }}
                          title="Remove from Favorites"
                        >
                          <i className="bi bi-trash-fill"></i>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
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
        .hover-danger:hover {
          background-color: #dc3545 !important;
          color: white !important;
        }
      `}</style>
    </div>
  );
};

export default Favourite;
