import React, { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { WishlistContext } from "../Context/WishlistContext";
import "./Account.css";
import "./MyReturns.css";
import MyCustomDesigns from './MyCustomDesigns'; 

function Account() {
  const [userData, setUserData] = useState(null);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("orders");
  const [formData, setFormData] = useState({
    street: "",
    city: "",
    state: "",
    pincode: "",
    phone: "",
    landmark: "",
  });
  const [addresses, setAddresses] = useState([]);
  const [editIndex, setEditIndex] = useState(null);
  const [orders, setOrders] = useState([]);
  const [notification, setNotification] = useState({ message: "", type: "", visible: false });
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [returns, setReturns] = useState([]);
  const [isReturnsLoading, setIsReturnsLoading] = useState(true);
  const [returnsError, setReturnsError] = useState(null);
  const navigate = useNavigate();
  const { wishlist } = useContext(WishlistContext);
  const [customDesignImages, setCustomDesignImages] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("auth_token");
        if (!token) {
          setError("No token found. Please log in.");
          navigate("/authcard");
          return;
        }

        const [userResponse, ordersResponse, returnsResponse] = await Promise.all([
          fetch("http://localhost:4000/api/address/account", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("http://localhost:4000/api/address/orders", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("http://localhost:4000/api/return/returns/user", {
            headers: { Authorization: `Bearer ${token}` },
          })
        ]);

        if (userResponse.ok) {
          const data = await userResponse.json();
          setUserData(data);
          setAddresses(data.addresses || []);
        } else {
          const errorData = await userResponse.json();
          setError(errorData.message || "Failed to fetch account details.");
        }

        if (ordersResponse.ok) {
          const orderData = await ordersResponse.json();
          setOrders(orderData.orders);
        } else {
          const errorData = await ordersResponse.json();
          setError(errorData.message || "Failed to fetch orders.");
        }

        if (returnsResponse.ok) {
          const returnData = await returnsResponse.json();
          setReturns(returnData.returns || []);
          setReturnsError(null);
        } else {
          const errorData = await returnsResponse.json();
          setReturnsError(errorData.message || "Failed to fetch return requests");
        }
      } catch (error) {
        console.error("Error fetching account details:", error);
        setError("An error occurred while fetching account details.");
      } finally {
        setIsReturnsLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  useEffect(() => {
  const fetchCustomImages = async () => {
    const token = localStorage.getItem("auth_token");
    if (!token) return;
    try {
      const res = await fetch('http://localhost:4000/api/custom-design-orders/my-designs', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data.designs) {
        // Create a map of designName -> canvasImage
        const imageMap = {};
        data.designs.forEach(d => {
          imageMap[d.designName] = d.canvasImage;
        });
        setCustomDesignImages(imageMap);
      }
    } catch (err) {
      console.error('Error fetching custom images:', err);
    }
  };
  fetchCustomImages();
}, []);
 
  const handleLogout = () => {
    localStorage.clear();
    navigate("/authcard");
    window.location.reload();
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    const { street, city, state, pincode, phone, landmark } = formData;
    if (!street || !city || !state || !pincode || !phone || !landmark) {
      setNotification({ message: "All fields are required.", type: "error", visible: true });
      return false;
    }
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(phone)) {
      setNotification({ message: "Please enter a valid 10-digit phone number.", type: "error", visible: true });
      return false;
    }
    const pincodeRegex = /^[0-9]{6}$/;
    if (!pincodeRegex.test(pincode)) {
      setNotification({ message: "Please enter a valid 6-digit pincode.", type: "error", visible: true });
      return false;
    }
    return true;
  };

  const handleSaveAddress = async () => {
    if (!validateForm()) return;
    const token = localStorage.getItem("auth_token");
    if (!token) return;

    try {
      const endpoint = editIndex !== null 
        ? `http://localhost:4000/api/address/update-address/${addresses[editIndex]._id}`
        : "http://localhost:4000/api/address/add-address";
      
      const method = editIndex !== null ? "PUT" : "PUT";
      
      const response = await fetch(endpoint, {
        method,
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setAddresses(data.user.address);
        setNotification({ 
          message: editIndex !== null 
            ? "Address updated successfully!" 
            : "Address added successfully!", 
          type: "success", 
          visible: true 
        });
        setFormData({ street: "", city: "", state: "", pincode: "", phone: "", landmark: "" });
        setEditIndex(null);
      } else {
        setNotification({ message: data.message || "Failed to save address.", type: "error", visible: true });
      }
    } catch (error) {
      console.error("Error saving address:", error);
      setNotification({ message: "An error occurred while saving address.", type: "error", visible: true });
    }
  };

  const handleEditAddress = (index) => {
    setFormData(addresses[index]);
    setEditIndex(index);
  };

  const handleReturnRequest = (orderId, productId) => {
    navigate(`/returnform`, { state: { orderId, productId } });
  };

  const handleDeleteAddress = async (index) => {
    if (!addresses || addresses.length === 0) {
      setNotification({ message: "No addresses available.", type: "info", visible: true });
      return;
    }
    
    const addressId = addresses[index]?._id;
    if (!addressId) {
      setNotification({ message: "Address ID not found.", type: "error", visible: true });
      return;
    }
    
    const token = localStorage.getItem("auth_token");
    if (!token) return;

    try {
      const response = await fetch(`http://localhost:4000/api/address/delete-address/${addressId}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` },
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setAddresses(data.user.address);
        setNotification({ message: "Address deleted successfully!", type: "success", visible: true });
      } else {
        setNotification({ message: data.message || "Failed to delete address.", type: "error", visible: true });
      }
    } catch (error) {
      console.error("Error deleting address:", error);
      setNotification({ message: "An error occurred while deleting address.", type: "error", visible: true });
    }
  };

  const fetchOrderDetails = async (orderId) => {
    try {
      const token = localStorage.getItem("auth_token");
      if (!token) return;
      
      const response = await fetch(`http://localhost:4000/orders/${orderId}`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` },
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        setSelectedOrder(data.order);
        setIsModalOpen(true);
      } else {
        setNotification({ message: "Failed to fetch order details.", type: "error", visible: true });
      }
    } catch (error) {
      console.error("Error fetching order details:", error);
      setNotification({ message: "An error occurred while fetching order details.", type: "error", visible: true });
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("auth_token");
      if (!token) return;
      
      const response = await fetch("http://localhost:4000/api/reviews", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          productid: selectedProductId, 
          rating, 
          reviewText 
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setSubmitMessage("Review posted successfully");
        setSubmitError("");
        setTimeout(() => {
          setShowReviewModal(false);
          setRating(0);
          setReviewText("");
          setSubmitMessage("");
        }, 2000);
      } else {
        setSubmitError(data.message || "Failed to submit review");
        setSubmitMessage("");
      }
    } catch (error) {
      console.error("Error submitting review:", error);
      setSubmitError("An error occurred while submitting review");
      setSubmitMessage("");
    }
  };

  const openReviewModal = (productId) => {
    setSelectedProductId(productId);
    setShowReviewModal(true);
    setRating(0);
    setReviewText("");
    setSubmitMessage("");
    setSubmitError("");
  };

  const closeNotification = () => {
    setNotification({ ...notification, visible: false });
  };

  useEffect(() => {
    if (notification.visible) {
      const timer = setTimeout(() => closeNotification(), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification.visible]);

  const handleWishlistClick = (productId) => {
    navigate(`/product/${productId}`);
  };

  const getStatusBadgeClass = (status) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'status-pending';
      case 'approved':
        return 'status-approved';
      case 'rejected':
        return 'status-rejected';
      case 'processing':
        return 'status-processing';
      case 'completed':
        return 'status-completed';
      default:
        return 'status-pending';
    }
  };

   const getItemImage = (item) => {
    if (item.productid >= 9000000) {
      const canvasImage = customDesignImages[item.productName];
      if (canvasImage) return canvasImage;
      return "https://placehold.co/80x80?text=🎨";
    }
    const img = Array.isArray(item.images) ? item.images[0] : item.images;
    return img || "/placeholder-product.jpg";
  };

  if (error) return <div className="error-message">{error}</div>;
  if (!userData) return <div className="loading-spinner"></div>;

  return (
    <div className="account-dashboard">
      {notification.visible && (
        <div className={`notification-alert ${notification.type} ${notification.visible ? "visible" : ""}`}>
          {notification.message}
          <button className="notification-close" onClick={closeNotification}>
            ×
          </button>
        </div>
      )}

      <div className="profile-header">
        <div className="profile-avatar">
          <span>{userData.name.charAt(0).toUpperCase()}</span>
        </div>
        <div className="profile-info">
          <h1>{userData.name}</h1>
          <p>{userData.email}</p>
          <button className="logout-btn" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i> Logout
          </button>
        </div>
      </div>

      <nav className="dashboard-nav">
        <ul>
          <li className={activeTab === "orders" ? "active" : ""} onClick={() => setActiveTab("orders")}>
            <i className="fas fa-shopping-bag"></i> Orders
          </li>
          <li className={activeTab === "addresses" ? "active" : ""} onClick={() => setActiveTab("addresses")}>
            <i className="fas fa-map-marker-alt"></i> Addresses
          </li>
          <li className={activeTab === "wishlist" ? "active" : ""} onClick={() => setActiveTab("wishlist")}>
            <i className="fas fa-heart"></i> Wishlist
          </li>
          <li className={activeTab === "returns" ? "active" : ""} onClick={() => setActiveTab("returns")}>
            <i className="fas fa-undo"></i> Returns
          </li>
          <li className={activeTab === "customdesigns" ? "active" : ""} onClick={() => setActiveTab("customdesigns")}>
           <i className="fas fa-paint-brush"></i> My Designs
          </li>
        </ul>
      </nav>

      <div className="dashboard-content">
        {activeTab === "customdesigns" && <MyCustomDesigns />}
        {activeTab === "orders" && (
          <div className="orders-section">
            <h2><i className="fas fa-shopping-bag"></i> My Orders</h2>
            {orders.length > 0 ? (
              <div className="orders-grid">
                {orders.map((order) => (
                  <div key={order._id} className="order-card">
                    <div className="order-header">
                      <div>
                        <span className="order-id">Order #{order._id.slice(-8).toUpperCase()}</span>
                        <span className="order-date">
                          {new Date(order.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric', month: 'short', day: 'numeric'
                          })}
                        </span>
                      </div>
                      <span className={`order-status ${order.orderStatus.toLowerCase()}`}>
                        {order.orderStatus}
                      </span>
                    </div>

                    <div className="order-items-preview">
                      {order.items.slice(0, 3).map((item, idx) => (
                        <div key={idx} className="order-item-preview">
                          <img 
                          src={getItemImage(item)}
onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/80x80?text=🎨"; }}
                            alt={item.productName} 
                            className="product-thumbnail"
                          />
                          <div className="product-info">
                            <h4>{item.productName}</h4>
                            <p>{item.quantity} × ₹{item.price.toFixed(2)}</p>
                          </div>
                        </div>
                      ))}
                      {order.items.length > 3 && (
                        <div className="more-items">
                          +{order.items.length - 3} more items
                        </div>
                      )}
                    </div>

                    <div className="order-footer">
                      <div className="order-total">
                        Total: ₹{order.totalPrice.toFixed(2)}
                      </div>
                      <div className="order-actions">
                        <button 
                          className="view-details-btn"
                          onClick={() => fetchOrderDetails(order._id)}
                        >
                          View Details
                        </button>
                      </div>
                    </div>

                    <div className="order-delivery-estimate">
  {order.orderStatus === 'Processing' && (
    <span className="delivery-estimate-tag">🚚 Est. delivery: 7–10 business days</span>
  )}
  {order.orderStatus === 'Shipped' && (
    <span className="delivery-estimate-tag">🚚 Est. delivery: 2–3 business days</span>
  )}
  {order.orderStatus === 'Pending' && (
    <span className="delivery-estimate-tag">⏳ Being processed</span>
  )}
  {order.orderStatus === 'Delivered' && (
    <span className="delivery-estimate-tag delivered">✅ Delivered</span>
  )}
</div>

                    {order.orderStatus === "Delivered" && (
                      <div className="post-delivery-actions">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="item-actions">
                            <button
                              className="review-btn"
                              onClick={() => openReviewModal(item.productid)}
                            >
                              Review {item.productName}
                            </button>
                            <button
                              className="return-btn"
                              onClick={() => handleReturnRequest(order._id, item.productid)}
                            >
                              Return Item
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <i className="fas fa-shopping-bag fa-3x"></i>
                <h3>No Orders Yet</h3>
                <p>You haven't placed any orders with us yet.</p>
                <button className="shop-now-btn" onClick={() => navigate("/")}>
                  Start Shopping
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === "addresses" && (
          <div className="addresses-section">
            <h2><i className="fas fa-map-marker-alt"></i> My Addresses</h2>
            
            <div className="address-form-container">
              <h3>{editIndex !== null ? "Edit Address" : "Add New Address"}</h3>
              <div className="address-form-grid">
                <div className="form-group">
                  <label>Street Address*</label>
                  <input
                    type="text"
                    name="street"
                    value={formData.street}
                    onChange={handleChange}
                    placeholder="House No., Building, Street"
                  />
                </div>
                <div className="form-group">
                  <label>Landmark*</label>
                  <input
                    type="text"
                    name="landmark"
                    value={formData.landmark}
                    onChange={handleChange}
                    placeholder="Nearby location"
                  />
                </div>
                <div className="form-group">
                  <label>City*</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Your city"
                  />
                </div>
                <div className="form-group">
                  <label>State*</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    placeholder="Your state"
                  />
                </div>
                <div className="form-group">
                  <label>Pincode*</label>
                  <input
                    type="text"
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleChange}
                    placeholder="6-digit pincode"
                  />
                </div>
                <div className="form-group">
                  <label>Phone Number*</label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                  />
                </div>
              </div>
              <div className="form-actions">
                {editIndex !== null && (
                  <button 
                    className="cancel-btn"
                    onClick={() => {
                      setFormData({ street: "", city: "", state: "", pincode: "", phone: "", landmark: "" });
                      setEditIndex(null);
                    }}
                  >
                    Cancel
                  </button>
                )}
                <button className="save-btn" onClick={handleSaveAddress}>
                  {editIndex !== null ? "Update Address" : "Save Address"}
                </button>
              </div>
            </div>

            <div className="saved-addresses">
              <h3>Saved Addresses</h3>
              {addresses.length > 0 ? (
                <div className="address-grid">
                  {addresses.map((address, index) => (
                    <div key={index} className="address-card">
                      <div className="address-details">
                        <p className="address-name">{address.name || "No name"}</p>
                        <p>{address.street}, {address.landmark}</p>
                        <p>{address.city}, {address.state} - {address.pincode}</p>
                        <p className="address-phone">
                          <i className="fas fa-phone"></i> {address.phone}
                        </p>
                      </div>
                      <div className="address-actions">
                        <button 
                          className="edit-btn"
                          onClick={() => handleEditAddress(index)}
                        >
                          <i className="fas fa-edit"></i> Edit
                        </button>
                        <button 
                          className="delete-btn"
                          onClick={() => handleDeleteAddress(index)}
                        >
                          <i className="fas fa-trash"></i> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <i className="fas fa-map-marker-alt fa-3x"></i>
                  <h3>No Saved Addresses</h3>
                  <p>You haven't saved any addresses yet.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "wishlist" && (
          <div className="account-wishlist-section">
            <h2><i className="fas fa-heart"></i> My Wishlist</h2>
            {wishlist.length > 0 ? (
              <div className="account-wishlist-grid">
                {wishlist.map((item) => (
                  <div 
                    key={item.productid} 
                    className="account-wishlist-card"
                    onClick={() => handleWishlistClick(item.productid)}
                  >
                    <div className="account-wishlist-image">
                      <img 
src={getItemImage(item)}
onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/80x80?text=🎨"; }}
                        alt={item.productName || "Product"} 
                      />
                      <div className="account-wishlist-overlay">
                        <button className="view-product-btn">
                          View Product
                        </button>
                      </div>
                    </div>
                    <div className="account-wishlist-details">
                      <h3>{item.productName || "Product Name"}</h3>
                      <p className="price">₹{item.new_price || item.price || "N/A"}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <i className="fas fa-heart fa-3x"></i>
                <h3>Your Wishlist is Empty</h3>
                <p>Save items you love to your wishlist for later.</p>
                <button className="shop-now-btn" onClick={() => navigate("/")}>
                  Start Shopping
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === "returns" && (
          <div className="my-returns-container">
            <h2><i className="fas fa-undo"></i> My Return Requests</h2>
            
            {isReturnsLoading ? (
              <div className="loading-spinner">
                <div className="spinner"></div>
                <p>Loading your return requests...</p>
              </div>
            ) : returnsError ? (
              <div className="error-message">
                <svg className="error-icon" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                </svg>
                <p>{returnsError}</p>
              </div>
            ) : returns.length > 0 ? (
              <ul className="my-returns-list">
                {returns.map((returnRequest, index) => (
                  <li 
                    className="my-returns-item" 
                    key={returnRequest._id}
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="return-item-header">
                      <h4>Return #{returnRequest._id.slice(-6).toUpperCase()}</h4>
                      <span className={`status-badge ${getStatusBadgeClass(returnRequest.status)}`}>
                        {returnRequest.status}
                      </span>
                    </div>
                    
                    <div className="return-details">
                      <div className="detail-row">
                        <span className="detail-label">Order ID:</span>
                        <span className="detail-value">{returnRequest.orderId || 'N/A'}</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Product ID:</span>
                        <span className="detail-value">{returnRequest.productId}</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Reason:</span>
                        <span className="detail-value">{returnRequest.reason || 'Not specified'}</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Condition:</span>
                        <span className="detail-value">{returnRequest.condition || 'N/A'}</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Request Date:</span>
                        <span className="detail-value">
                          {new Date(returnRequest.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="no-returns-message">
                <svg className="empty-icon" viewBox="0 0 24 24">
                  <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/>
                </svg>
                <p>No return requests found</p>
                <p className="sub-text">You haven't requested any returns yet.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {isModalOpen && selectedOrder && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2>Order Details</h2>
              <button 
                className="modal-close-btn"
                onClick={() => setIsModalOpen(false)}
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="order-summary">
                <div className="summary-item">
                  <span>Order ID:</span>
                  <span>{selectedOrder._id}</span>
                </div>
                <div className="summary-item">
                  <span>Order Date:</span>
                  <span>
                    {new Date(selectedOrder.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric', month: 'long', day: 'numeric'
                    })}
                  </span>
                </div>
                <div className="summary-item">
                  <span>Status:</span>
                  <span className={`status-badge ${selectedOrder.orderStatus.toLowerCase()}`}>
                    {selectedOrder.orderStatus}
                  </span>
                </div>
                <div className="summary-item">
                  <span>Payment:</span>
                  <span>
                    {selectedOrder.paymentMethod} ({selectedOrder.paymentStatus})
                  </span>
                </div>
                <div className="summary-item total">
                  <span>Total Amount:</span>
                  <span>₹{selectedOrder.totalPrice.toFixed(2)}</span>
                </div>
              </div>

              <div className="order-items-details">
                <h3>Order Items ({selectedOrder.items.length})</h3>
                <div className="items-list">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="order-item-detail">
                      <div className="item-image">
                        <img 
src={getItemImage(item)}
onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/80x80?text=🎨"; }}
                          alt={item.productName} 
                        />
                      </div>
                      <div className="item-info">
                        <h4>{item.productName}</h4>
                        <p>Quantity: {item.quantity}</p>
                        <p>Price: ₹{item.price.toFixed(2)}</p>
                        <p>Subtotal: ₹{(item.quantity * item.price).toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="address-details-grid">
                <div className="address-section">
                  <h3>Shipping Address</h3>
                 {selectedOrder.shippingAddress ? (
                    <>
                      <p>{selectedOrder.shippingAddress.name}</p>
                      <p>{selectedOrder.shippingAddress.address}</p>
                      <p>{selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.postalCode}</p>
                      <p>{selectedOrder.shippingAddress.country}</p>
                      <p>Phone: {selectedOrder.shippingAddress.phone}</p>
                    </>
                  ) : (
                    <p>No shipping address provided</p>
                  )}
                </div>
                <div className="address-section">
                  <h3>Billing Address</h3>
                  {selectedOrder.billingAddress ? (
                    <>
                      <p>{selectedOrder.billingAddress.name}</p>
                      <p>{selectedOrder.billingAddress.address}</p>
                      <p>{selectedOrder.billingAddress.city}, {selectedOrder.billingAddress.postalCode}</p>
                      <p>{selectedOrder.billingAddress.country}</p>
                      <p>Phone: {selectedOrder.billingAddress.phone}</p>
                    </>
                  ) : (
                    <p>Same as shipping address</p>
                  )}
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button 
                className="close-modal-btn"
                onClick={() => setIsModalOpen(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showReviewModal && (
        <div className="modal-overlay">
          <div className="review-modal-container">
            <div className="modal-header">
              <h2>Write a Review</h2>
              <button 
                className="modal-close-btn"
                onClick={() => setShowReviewModal(false)}
              >
                ×
              </button>
            </div>

            <div className="modal-body">
              {submitMessage ? (
                <div className="success-message">
                  <i className="fas fa-check-circle"></i>
                  <p>{submitMessage}</p>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit}>
                  <div className="form-group">
                    <label>Your Rating</label>
                    <div className="rating-stars">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <i
                          key={star}
                          className={`fas fa-star ${star <= rating ? "active" : ""}`}
                          onClick={() => setRating(star)}
                        ></i>
                      ))}
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Your Review</label>
                    <textarea
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      placeholder="Share your experience with this product..."
                      required
                    ></textarea>
                  </div>

                  {submitError && (
                    <div className="error-message">
                      <i className="fas fa-exclamation-circle"></i>
                      <p>{submitError}</p>
                    </div>
                  )}

                  <div className="form-actions">
                    <button type="submit" className="submit-review-btn">
                      Submit Review
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Account;