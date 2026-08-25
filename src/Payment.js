import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const Payment = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const { order, totalAmount } = location.state || {};
  
  const [paymentMode, setPaymentMode] = useState("Debit card");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  if (!order) {
    return (
      <div className="container py-5 text-center min-vh-100 d-flex justify-content-center align-items-center">
        <div>
          <i className="bi bi-bag-x text-muted" style={{ fontSize: "4rem" }}></i>
          <h3 className="mt-3 text-dark fw-bold">No order selected for payment.</h3>
          <button className="btn btn-primary mt-3 rounded-pill px-4" onClick={() => navigate("/order")}>Go to Cart</button>
        </div>
      </div>
    );
  }

  const handlePayment = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const payload = {
        amount: totalAmount,
        paymentMode: paymentMode,
        flag: true,
        order: { orderId: order.orderId }
      };

      const response = await fetch("http://localhost:8000/payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Payment failed. Please try again.");
      }

      setSuccess(true);
      setTimeout(() => {
        navigate("/order"); // Redirecting back to order/cart page
      }, 2000);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5 min-vh-100 d-flex justify-content-center align-items-center">
      <div className="col-12 col-md-8 col-lg-6">
        <div className="bg-white rounded-5 shadow-sm border p-4 p-md-5">
          <div className="text-center mb-4">
            <div className="d-inline-flex justify-content-center align-items-center bg-primary-subtle text-primary rounded-circle mb-3" style={{ width: "60px", height: "60px" }}>
              <i className="bi bi-credit-card-fill fs-3"></i>
            </div>
            <h2 className="fw-bold text-dark">Payment Details</h2>
            <p className="text-muted">Complete your purchase securely</p>
          </div>
          
          <div className="mb-4 p-4 bg-light rounded-4 border">
            <h5 className="mb-3 fw-bold border-bottom pb-2">Order Summary</h5>
            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">Product:</span>
              <span className="fw-medium text-end text-break ms-3">{order.product?.productName || order.productName}</span>
            </div>
            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">Quantity:</span>
              <span className="fw-medium">{order.quantity}</span>
            </div>
            <div className="d-flex justify-content-between border-top pt-3 mt-3 align-items-center">
              <span className="fw-bold fs-5 text-dark">Total Amount:</span>
              <span className="fw-bold fs-4 text-primary">₹{totalAmount.toLocaleString()}</span>
            </div>
          </div>

          {error && (
            <div className="alert alert-danger rounded-3 d-flex align-items-center" role="alert">
              <i className="bi bi-exclamation-triangle-fill me-2 bg-transparent text-danger"></i>
              <div>{error}</div>
            </div>
          )}
          {success && (
            <div className="alert alert-success rounded-3 d-flex align-items-center" role="alert">
              <i className="bi bi-check-circle-fill me-2 bg-transparent text-success"></i>
              <div>Payment successful! Redirecting...</div>
            </div>
          )}

          <form onSubmit={handlePayment}>
            <div className="mb-4">
              <label className="form-label fw-semibold text-dark">Select Payment Mode</label>
              <select 
                className="form-select form-select-lg rounded-3 shadow-none border" 
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                required
              >
                <option value="Debit card">Debit Card</option>
                <option value="Credit card">Credit Card</option>
                <option value="UPI">UPI</option>
                <option value="NetBanking">NetBanking</option>
                <option value="Cash on delivery">Cash on Delivery</option>
              </select>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary btn-lg w-100 rounded-pill fw-bold shadow position-relative"
              disabled={loading || success}
              style={{ transition: "all 0.3s ease" }}
            >
              {loading ? (
                <span>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Processing...
                </span>
              ) : (
                <>
                  Pay ₹{totalAmount.toLocaleString()}
                  <i className="bi bi-shield-lock-fill ms-2"></i>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Payment;
