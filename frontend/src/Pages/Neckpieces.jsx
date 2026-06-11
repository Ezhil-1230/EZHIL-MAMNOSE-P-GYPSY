import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Neckpieces.css";
import { WishlistContext } from "../Context/WishlistContext";
import { CartContext } from "../Context/CartContext";
import Header from "../Components/Header/Header";
import Footer from "../Components/Footer/Footer";
import NeckPieceBanner from "../Components/NeckPieceBanner/NeckPieceBanner";
import Breadcrumb from "../Components/Breadcrumb/Breadcrumb";
import Filter from "../Components/Filter/Filter";

const Neckpieces = () => {
  const { wishlist, addToWishlist, removeFromWishlist } = useContext(WishlistContext);
  const { cart, addToCart } = useContext(CartContext);
  const navigate = useNavigate();

  const [neckpieces, setNeckpieces] = useState([]);
  const [error, setError] = useState("");
  const [visibleCount, setVisibleCount] = useState(8);
  const [showAll, setShowAll] = useState(false);
  const [displayedProducts, setDisplayedProducts] = useState([]);
  const [isFiltered, setIsFiltered] = useState(false);

  useEffect(() => {
    fetch("http://localhost:4000/neckpieces") // Replace with actual API endpoint
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch data");
        }
        return response.json();
      })
      .then((data) => {
        if (data.success) {
          setNeckpieces(data.data);
          setDisplayedProducts(data.data);
        } else {
          setError("No neckpieces found.");
        }
      })
      .catch((error) => {
        setError("Error fetching neckpieces: " + error.message);
      });
  }, []);

  const isInWishlist = (product) =>
    wishlist.some((item) => item.productid === product.productid);

  const handleAddToCart = (product) => {
    if (product.stock > 0) {
      addToCart(product);
      navigate("/cart");
    }
  };

  const handleFilterApply = (filteredResults) => {
  setDisplayedProducts(filteredResults);
  setVisibleCount(8);
  setIsFiltered(true);
};

const handleFilterReset = () => {
  setDisplayedProducts(neckpieces);
  setVisibleCount(8);
  setIsFiltered(false);
};

  const toggleView = () => {
    if (showAll) {
      setVisibleCount(8); // Collapse to initial view
    } else {
      setVisibleCount(neckpieces.length); // Show all products
    }
    setShowAll(!showAll);
  };

  return (
    <div className="neckpieces-container">
      <Breadcrumb />
      <NeckPieceBanner />
      <h1>Discover the art of refined beauty with our stunning neckpieces!</h1>
     

      <Filter
  category="neckpieces"
  onFilterApply={handleFilterApply}
  onFilterReset={handleFilterReset}
/>
{isFiltered && displayedProducts.length === 0 && (
  <p className="no-results">No products match your filters.</p>
)}
 {error && <p className="error-message">{error}</p>}

      {/* Product Grid */}
      <div className="product-grid">
        {displayedProducts.slice(0, visibleCount).map((product) => (
          <div className="product-card" key={product.productid}>
            {/* Wishlist Icon */}
            <div
              className={`wishlist-icon ${isInWishlist(product) ? "active" : ""}`}
              onClick={() => {
                if (isInWishlist(product)) {
                  removeFromWishlist(product);
                } else {
                  addToWishlist(product);
                }
              }}
            >
              ♥
            </div>

            {/* Product Image */}
            <Link to={`/product/${product.productid}`}>
              <div className="neckpiece-image-container">
                <img
                  src={product.images[0]}
                  alt={product.productName}
                  className="product-image"
                />
                {product.stock === 0 && <div className="out-of-stock-badge">Out of Stock</div>}
              </div>
            </Link>

            {/* Product Details */}
            <div className="neckpiece-name">{product.productName}</div>
            <div className="neckpiece-price">
              <span className="new-price">₹{product.new_price}</span>{" "}
              <span className="old-price">₹{product.old_price}</span>
            </div>

            {product.stock === 0 ? (
              <p className="out-of-stock">Out of Stock</p>
            ) : (
              <>
                {product.stock < 5 && (
                  <p className="low-stock">{product.stock} left! Hurry up!</p>
                )}
                <button className="add-to-cart-btn" onClick={() => handleAddToCart(product)}>
                  Add to Cart
                </button>
              </>
            )}
          </div>
        ))}
      </div>

      {/* View More / View Less Button */}
      {neckpieces.length > 8 && (
        <button className="view-toggle-btn" onClick={toggleView}>
          {showAll ? "View Less" : "View More"}
        </button>
      )}

      <Footer />
    </div>
  );
};

export default Neckpieces;
