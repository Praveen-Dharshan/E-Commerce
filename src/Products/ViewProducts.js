import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";

const ViewProducts = () => {
  const { productId } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favouriteId, setFavouriteId] = useState(null);
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [cartItems, setCartItems] = useState([]);
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    fetchProductDetails();
    fetchCartItems();

    const handleOrdersUpdate = () => {
      fetchCartItems();
    };

    window.addEventListener("ordersUpdated", handleOrdersUpdate);

    return () => {
      window.removeEventListener("ordersUpdated", handleOrdersUpdate);
    };
  }, [productId]);

  useEffect(() => {
    if (product) {
      checkFavoriteStatus();
    }

    const handleFavoritesUpdate = () => {
      if (product) checkFavoriteStatus();
    };
    window.addEventListener("favoritesUpdated", handleFavoritesUpdate);

    return () => {
      window.removeEventListener("favoritesUpdated", handleFavoritesUpdate);
    };
  }, [product]);

  const isProductFavorite = (productId) => {
    return favorites.some(
      (fav) => fav.product && fav.product.productId === productId,
    );
  };

  const checkFavoriteStatus = async () => {
    try {
      const response = await fetch("http://localhost:8000/getFavourite");
      if (response.ok) {
        const favData = await response.json();
        setFavorites(favData || []);
        
        const existingFav = favData.find(
          (fav) => fav.product && fav.product.productId === product.productId,
        );

        if (existingFav) {
          setIsFavorite(true);
          setFavouriteId(existingFav.favouriteId);
        } else {
          setIsFavorite(false);
          setFavouriteId(null);
        }
      }
    } catch (err) {
      console.error("Error checking favorite status:", err);
    }
  };

  const fetchProductDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch all products since there might not be a specific GET endpoint by ID based on previous implementations
      const response = await fetch("http://localhost:8000/getProduct");
      if (!response.ok) {
        throw new Error("Failed to fetch product details");
      }
      const data = await response.json();
      const foundProduct = data.find(
        (p) => p.productId === parseInt(productId),
      );

      if (foundProduct) {
        setProduct(foundProduct);
      } else {
        setError("Product not found.");
      }
    } catch (err) {
      console.error("Error fetching product data:", err);
      setError("Unable to load product. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async () => {
    if (!product) return;

    try {
      if (isFavorite && favouriteId) {
        // Remove from favorites
        const response = await fetch(
          `http://localhost:8000/deleteFavourite/${favouriteId}`,
          {
            method: "DELETE",
          },
        );
        if (response.ok) {
          setIsFavorite(false);
          setFavouriteId(null);
          window.dispatchEvent(new Event("favoritesUpdated"));
        }
      } else {
        // Add to favorites
        const payload = {
          productName: product.productName,
          flag: true,
          product: {
            productId: product.productId,
          },
        };
        const response = await fetch("http://localhost:8000/addToFavourite", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });
        if (response.ok) {
          // Re-check to get the new favouriteId assigned by the backend
          checkFavoriteStatus();
          window.dispatchEvent(new Event("favoritesUpdated"));
        }
      }
    } catch (err) {
      console.error("Error toggling favorite:", err);
      alert("Could not update favorites. Please try again.");
    }
  };

  const fetchCartItems = async () => {
    try {
      const response = await fetch("http://localhost:8000/getOrder");
      if (response.ok) {
        const data = await response.json();
        setCartItems(data || []);
      }
    } catch (err) {
      console.error("Error fetching cart items:", err);
    }
  };

  const isProductInCart = () => {
    if (!product) return false;
    return cartItems.some(
      (item) => item.product && item.product.productId === product.productId
    );
  };

  const addToCart = async (e, product) => {
    e.preventDefault(); 
    e.stopPropagation();

    if (isProductInCart()) {
      alert("Product added already in cart");
      return;
    }

    try {
      const payload = {
        price: product.price,
        quantity: 1,
        flag: true,
        productName: product.productName,
        product: {
          productId: product.productId,
        },
      };

      const response = await fetch("http://localhost:8000/placeOrder", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        alert("Product added to cart successfully!");
        fetchCartItems(); // Update local state
        window.dispatchEvent(new Event("ordersUpdated"));
      } else {
        throw new Error("Failed to add to cart");
      }
    } catch (err) {
      console.error("Error adding to cart:", err);
      alert("Could not add to cart. Please try again.");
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

  if (error || !product) {
    return (
      <div className="container py-5 min-vh-100">
        <div className="alert alert-danger" role="alert">
          {error || "Product not found"}
        </div>
        <Link to="/categeory" className="btn btn-primary mt-3">
          Back to Categories
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-5 bg-light min-vh-100">
      <div className="mb-4 pt-3">
        <Link
          to={`/products/${product.categeory?.categeoryId || ""}`}
          className="btn btn-outline-secondary btn-sm mb-3"
        >
          <i className="bi bi-arrow-left me-1"></i> Back to Products
        </Link>
      </div>

      <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
        <div className="row g-0">
          {/* Product Image Section */}
          <div className="col-md-6 bg-white d-flex align-items-center justify-content-center p-4 position-relative">
            {product.discount > 0 && (
              <span className="position-absolute top-0 start-0 m-4 badge bg-danger rounded-pill px-3 py-2 shadow-sm fs-6">
                {product.discount}% OFF
              </span>
            )}
            {product.flag && (
              <span className="position-absolute top-0 end-0 m-4 badge bg-warning text-dark rounded-pill px-3 py-2 shadow-sm fs-6">
                <i className="bi bi-star-fill me-1"></i> Featured
              </span>
            )}
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                className="img-fluid rounded"
                alt={product.productName}
                style={{ maxHeight: "500px", objectFit: "contain" }}
              />
            ) : (
              <div
                className="text-muted d-flex flex-column align-items-center justify-content-center"
                style={{ height: "400px" }}
              >
                <i className="bi bi-image" style={{ fontSize: "5rem" }}></i>
                <p className="mt-2">No Image Available</p>
              </div>
            )}
          </div>

          {/* Product Details Section */}
          <div className="col-md-6 bg-light p-5 d-flex flex-column">
            <div className="d-flex justify-content-between align-items-start mb-2">
              <h1 className="fw-bold text-dark display-5 mb-0">
                {product.productName}
              </h1>
              <button
                onClick={toggleFavorite}
                className={`btn rounded-circle shadow-sm p-3 ms-3 ${isFavorite ? 'btn-danger text-white' : 'btn-white text-danger'}`}
                style={{
                  width: "60px",
                  height: "60px",
                  backgroundColor: isFavorite ? "" : "#fff",
                }}
                title={
                  isFavorite ? "Remove from Favorites" : "Add to Favorites"
                }
              >
                <i
                  className={`bi ${isFavorite ? 'bi-heart-fill' : 'bi-heart'} fs-4`}
                ></i>
              </button>
            </div>

            <div className="d-flex align-items-center mb-4">
              <div className="text-warning me-3 fs-5">
                <i className="bi bi-star-fill"></i>
                <span className="text-dark fw-medium ms-1">
                  {product.rating || "N/A"}
                </span>
              </div>
              {product.quantity <= 0 && (
                <span className="badge bg-danger-subtle text-danger border border-danger-subtle rounded-pill fs-6 px-3 py-2">
                  Out of Stock
                </span>
              )}
            </div>

            <div className="mb-4">
              <span className="fs-1 fw-bold text-primary">
                ₹{product.price.toLocaleString()}
              </span>
              {product.discount > 0 && (
                <span className="text-muted text-decoration-line-through ms-3 fs-4">
                  ₹
                  {Math.round(
                    product.price / (1 - product.discount / 100),
                  ).toLocaleString()}
                </span>
              )}
            </div>

            <div className="mb-4 flex-grow-1">
              <h4 className="fw-semibold text-dark mb-3">Description</h4>
              <p className="text-muted fs-5" style={{ lineHeight: "1.6" }}>
                {product.description ||
                  "No detailed description available for this product."}
              </p>
            </div>

            <div className="mb-4 bg-white p-4 rounded-4 shadow-sm border">
              <label
                htmlFor="quantitySelect"
                className="form-label fw-bold text-dark mb-3"
              >
                Select Quantity
              </label>
              <div className="input-group mb-3" style={{ maxWidth: "180px" }}>
                <button
                  className="btn btn-outline-secondary px-3"
                  type="button"
                  onClick={() =>
                    setSelectedQuantity(Math.max(1, selectedQuantity - 1))
                  }
                  disabled={selectedQuantity <= 1}
                >
                  <i className="bi bi-dash fs-5"></i>
                </button>
                <input
                  type="number"
                  className="form-control text-center fw-bold fs-5"
                  id="quantitySelect"
                  min="1"
                  value={selectedQuantity}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    if (!isNaN(val) && val >= 1) {
                      setSelectedQuantity(val);
                    }
                  }}
                />
                <button
                  className="btn btn-outline-secondary px-3"
                  type="button"
                  onClick={() => setSelectedQuantity(selectedQuantity + 1)}
                >
                  <i className="bi bi-plus fs-5"></i>
                </button>
              </div>

              {selectedQuantity > product.quantity ? (
                <div className="d-flex align-items-center text-danger bg-danger-subtle p-3 rounded-3 mt-3">
                  <i className="bi bi-exclamation-triangle-fill fs-4 me-2"></i>
                  <div>
                    <span className="fw-bold d-block">
                      Quantity not available.
                    </span>
                    <small>
                      Only {product.quantity} units are currently in stock.
                    </small>
                  </div>
                </div>
              ) : (
                <div className="d-flex align-items-center text-success bg-success-subtle p-3 rounded-3 mt-3">
                  <i className="bi bi-check-circle-fill fs-4 me-2"></i>
                  <span className="fw-medium">
                    Available! You can order this quantity.
                  </span>
                </div>
              )}
            </div>

            <div className="d-grid gap-3 mt-auto">
              <button   
                onClick={(e) => addToCart(e, product)}
                className={`btn btn-lg rounded-pill fw-bold shadow py-3 ${isProductInCart() ? 'btn-secondary' : 'btn-primary'}`} 
                disabled={product.quantity <= 0 || selectedQuantity > product.quantity || isProductInCart()}
              >
                <i className={`bi ${isProductInCart() ? 'bi-check-circle' : 'bi-cart-plus'} me-2`}></i> 
                {isProductInCart() ? 'Already in Cart' : 'Add to Cart'}
              </button>
              {/* <button
                className="btn btn-outline-primary btn-lg rounded-pill fw-bold py-3"
                disabled={
                  product.quantity <= 0 || selectedQuantity > product.quantity
                }
              >
                Buy Now
              </button> */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewProducts;
