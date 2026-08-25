import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const Order = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  useEffect(() => {
    loadOrders();

    const handleOrdersUpdate = () => {
      loadOrders();
    };

    window.addEventListener("ordersUpdated", handleOrdersUpdate);

    return () => {
      window.removeEventListener("ordersUpdated", handleOrdersUpdate);
    };
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const response = await fetch("http://localhost:8000/getOrder");
      if (!response.ok) {
        throw new Error("Failed to fetch orders");
      }
      const data = await response.json();
      setOrders(data || []);
      setError(null);
    } catch (err) {
      console.error("Error fetching orders:", err);
      setError("Unable to load orders.");
    } finally {
      setLoading(false);
    }
  };

  const removeOrder = async (e, orderId) => {
    if(e) e.stopPropagation();
    try {
      const response = await fetch(
        `http://localhost:8000/deleteOrder/${orderId}`,
        {
          method: "DELETE",
        }
      );
      if (response.ok) {
        // Optimistically update UI
        setOrders((prevOrders) =>
          prevOrders.filter((order) => order.orderId !== orderId)
        );
        if (selectedOrderId === orderId) {
          setSelectedOrderId(null);
        }
        window.dispatchEvent(new Event("ordersUpdated"));
      } else {
        throw new Error("Failed to cancel order");
      }
    } catch (err) {
      console.error("Error canceling order:", err);
      alert("Could not cancel order. Please try again later.");
    }
  };

  const updateQuantity = async (order, newQuantity) => {
    if (newQuantity < 1) return;
    try {
      const payload = {
        quantity: newQuantity,
        price: order.price,
        productName: order.productName,
      };

      const response = await fetch(
        `http://localhost:8000/updateOrder/${order.orderId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (response.ok) {
        setOrders((prevOrders) =>
          prevOrders.map((o) =>
            o.orderId === order.orderId ? { ...o, quantity: newQuantity } : o
          )
        );
        window.dispatchEvent(new Event("ordersUpdated"));
      } else {
        throw new Error("Failed to update quantity");
      }
    } catch (err) {
      console.error("Error updating quantity:", err);
      alert("Could not update quantity. Please try again later.");
    }
  };

  const handleQuantityIncrease = (e, order) => {
    if(e) e.stopPropagation();
    const maxQty = order.product?.quantity || 10;
    if (order.quantity < maxQty) {
      updateQuantity(order, order.quantity + 1);
    } else {
      alert(`Cannot exceed available stock of ${maxQty}`);
    }
  };

  const handleQuantityDecrease = (e, order) => {
    if(e) e.stopPropagation();
    if (order.quantity > 1) {
      updateQuantity(order, order.quantity - 1);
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

  // Calculate order totals based on selected product explicitly (or auto-select first)
  const activeOrder = orders.find((o) => o.orderId === selectedOrderId) || orders[0];

  let totalMRP = 0;
  let finalTotal = 0;
  let totalDiscountAmount = 0;
  let activeQuantity = 0;

  if (activeOrder) {
    const product = activeOrder.product || {};
    const price = activeOrder.price;
    const qty = activeOrder.quantity;
    const discountPercent = product.discount || 0;

    // Calculate original price based on discounted price
    const originalUnitPrice =
      discountPercent > 0
        ? Math.round(price / (1 - discountPercent / 100))
        : price;

    totalMRP = originalUnitPrice * qty;
    finalTotal = price * qty;
    totalDiscountAmount = totalMRP - finalTotal;
    activeQuantity = qty;
  }

  return (
    <div className="container py-5 bg-light min-vh-100">
      <div className="d-flex justify-content-between align-items-center mb-4 pt-3">
        <div>
          <h1 className="display-5 fw-bold text-dark mb-0">Your Shopping Cart</h1>
        </div>
      </div>

      {error && (
        <div className="alert alert-warning shadow-sm" role="alert">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="col-12 text-center py-5">
          <div className="bg-white rounded-4 shadow-sm p-5 border">
            <i
              className="bi bi-cart-x text-muted"
              style={{ fontSize: "4rem" }}
            ></i>
            <h3 className="mt-3 text-dark fw-bold">Your Cart is Empty</h3>
            <p className="text-muted mb-4">
              You haven't added any products to your cart yet.
            </p>
            <Link to="/categeory" className="btn btn-primary rounded-pill px-4">
              Browse Products
            </Link>
          </div>
        </div>
      ) : (
        <div className="row g-4 pt-2">
          {/* Main Cart Items Table */}
          <div className="col-lg-8">
            <div className="bg-white rounded-4 shadow-sm border overflow-hidden">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th scope="col" className="ps-4 py-3">Product Details</th>
                      <th scope="col" className="py-3 text-center">Unit Price</th>
                      <th scope="col" className="py-3 text-center">Quantity</th>
                      <th scope="col" className="py-3 text-center">Total</th>
                      <th scope="col" className="pe-4 py-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => {
                      const product = order.product;
                      const displayName = product ? product.productName : order.productName;
                      const displayPrice = order.price;
                      const imageUrl = product ? product.imageUrl : null;
                      const productId = product ? product.productId : null;
                      const discountPercent = product?.discount || 0;
                      const originalUnitPrice = discountPercent > 0 ? Math.round(displayPrice / (1 - discountPercent / 100)) : displayPrice;

                      // Identify if this row is the currently active/selected one
                      const isSelected = activeOrder && activeOrder.orderId === order.orderId;

                      return (
                        <tr
                          key={order.orderId}
                          onClick={() => setSelectedOrderId(order.orderId)}
                          style={{ cursor: "pointer" }}
                          className={isSelected ? "table-primary border-primary border-2" : ""}
                        >
                          <td className="ps-4 py-4">
                            <div className="d-flex align-items-center">
                              {/* Product Image */}
                              <div
                                className="rounded overflow-hidden flex-shrink-0 bg-white border d-flex justify-content-center align-items-center"
                                style={{ width: "80px", height: "80px" }}
                              >
                                {imageUrl ? (
                                  <img
                                    src={imageUrl}
                                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                    alt={displayName}
                                  />
                                ) : (
                                  <i className="bi bi-image text-muted fs-3"></i>
                                )}
                              </div>
                              {/* Product Info */}
                              <div className="ms-3">
                                {productId ? (
                                  <Link
                                    to={`/product/${productId}`}
                                    onClick={(e) => e.stopPropagation()}
                                    className="text-decoration-none text-dark fw-bold fs-6 d-block mb-1 product-title-hover"
                                  >
                                    {displayName}
                                  </Link>
                                ) : (
                                  <span className="fw-bold fs-6 d-block mb-1 text-dark">
                                    {displayName}
                                  </span>
                                )}
                                {order.flag && (
                                  <span className={`badge border ${isSelected ? "bg-primary text-white border-primary" : "bg-success-subtle text-success border-success-subtle"}`}>
                                    <i className="bi bi-check-circle me-1"></i>
                                    In Stock
                                  </span>
                                )}

                              </div>
                            </div>
                          </td>

                          <td className="py-4 text-center">
                            <div className="d-flex flex-column align-items-center">
                              <span className="fw-semibold text-dark">
                                ₹{displayPrice.toLocaleString()}
                              </span>
                              {discountPercent > 0 && (
                                <small className="text-muted text-decoration-line-through">
                                  ₹{originalUnitPrice.toLocaleString()}
                                </small>
                              )}
                            </div>
                          </td>

                          <td className="py-4 text-center">
                            <div className="d-inline-flex justify-content-center align-items-center border rounded-pill p-1 shadow-sm bg-white">
                              <button
                                className="btn btn-sm btn-light rounded-circle fw-bold d-flex justify-content-center align-items-center quantity-btn"
                                onClick={(e) => handleQuantityDecrease(e, order)}
                                abled={order.quantity <= 1}
                                style={{ width: "32px", height: "32px" }}
                              >
                                -
                              </button>
                              <span className="fw-bold px-3 text-dark">
                                {order.quantity}
                              </span>
                              <button
                                className="btn btn-sm btn-light rounded-circle fw-bold d-flex justify-content-center align-items-center quantity-btn"
                                onClick={(e) => handleQuantityIncrease(e, order)}
                                abled={order.product && order.quantity >= order.product.quantity}
                                style={{ width: "32px", height: "32px" }}
                              >
                                +
                              </button>
                            </div>
                          </td>

                          <td className="py-4 text-center">
                            <span className="fw-bold text-primary fs-5">
                              ₹{(displayPrice * order.quantity).toLocaleString()}
                            </span>
                          </td>

                          <td className="pe-4 py-4 text-center">
                            <button
                              onClick={(e) => removeOrder(e, order.orderId)}
                              className="btn btn-outline-danger btn-sm rounded-circle d-inline-flex justify-content-center align-items-center p-2 remove-btn"
                              title="Remove Item"
                              style={{ width: "40px", height: "40px" }}
                            >
                              <i className="bi bi-trash fs-5"></i>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Checkout Summary Card */}
          <div className="col-lg-4">
            <div className="bg-white rounded-4 shadow-sm border p-4 sticky-top" style={{ top: "2rem" }}>
              <h4 className="fw-bold text-dark border-bottom pb-3 mb-4 d-flex justify-content-between">
                <span>Selected Summary</span>
                <span className="fs-6 text-muted fw-normal mt-1 text-end">
                  Click a row to view
                </span>
              </h4>

              {activeOrder ? (
                <>
                  <h6 className="fw-medium text-secondary mb-3 pb-2 border-bottom">
                    {activeOrder.product?.productName || activeOrder.productName}
                  </h6>
                  <div className="d-flex justify-content-between mb-3 text-muted">
                    <span>Amount ({activeQuantity} items)</span>
                    <span className="fw-medium text-dark">₹{totalMRP.toLocaleString()}</span>
                  </div>

                  {totalDiscountAmount > 0 && (
                    <div className="d-flex justify-content-between mb-3 text-success">
                      <span>Discount</span>
                      <span className="fw-bold">- ₹{totalDiscountAmount.toLocaleString()}</span>
                    </div>
                  )}

                  <div className="d-flex justify-content-between mb-4 border-bottom pb-4 text-muted">
                    <span>Delivery Charges</span>
                    <span className="text-success fw-medium">Free</span>
                  </div>

                  <div className="d-flex justify-content-between mb-4 align-items-center border-bottom pb-4">
                    <span className="fs-5 fw-bold text-dark">Total</span>
                    <span className="fs-3 fw-bold text-primary">₹{finalTotal.toLocaleString()}</span>
                  </div>

                  {totalDiscountAmount > 0 && (
                    <div className="alert alert-success d-flex align-items-center mb-4 rounded-3 py-2 border-0 bg-success-subtle text-success">
                      <i className="bi bi-piggy-bank-fill me-2 fs-5"></i>
                      <span className="fw-medium">
                        You're saving ₹{totalDiscountAmount.toLocaleString()}!
                      </span>
                    </div>
                  )}
                  
                  <div className="text-center">
                    <Link
                      to="/payment"
                      state={{ order: activeOrder, totalAmount: finalTotal }}
                      className="btn btn-primary btn-lg w-100 rounded-pill fw-bold shadow-sm d-flex justify-content-center align-items-center py-3 checkout-btn"
                    >
                      Checkout Item
                      <i className="bi bi-arrow-right-short ms-2 fs-4"></i>
                    </Link>
                  </div>
                </>
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted">Select an item from the cart to view its summary.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        .product-title-hover:hover {
          color: #0d6efd !important;
        }
        .quantity-btn {
          transition: all 0.2s ease;
          background-color: #f8f9fa;
          border: 1px solid transparent;
        }
        .quantity-btn:hover:not(:disabled) {
          background-color: #e9ecef;
          border-color: #dee2e6;
        }
        .quantity-btn:active:not(:disabled) {
          transform: scale(0.95);
        }
        .remove-btn {
          transition: all 0.2s ease;
        }
        .remove-btn:hover {
          transform: scale(1.1);
        }
        .checkout-btn {
          transition: all 0.3s ease;
        }
        .checkout-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 0.5rem 1rem rgba(13, 110, 253, 0.25) !important;
        }
        .table-primary {
          transition: background-color 0.3s ease;
        }
      `}</style>
    </div>
  );
};

export default Order;
