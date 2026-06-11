import React, { useEffect, useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { WishlistContext } from "../Context/WishlistContext";
import { CartContext } from "../Context/CartContext";
import Header from "../Components/Header/Header";
import './Bracelets.css';
import Breadcrumb from '../Components/Breadcrumb/Breadcrumb';
import BraceletBanner from '../Components/BraceletBanner/BraceletBanner';
import Footer from '../Components/Footer/Footer';
import Filter from "../Components/Filter/Filter";

const Bracelets = () => {
  const { wishlist, addToWishlist, removeFromWishlist } = useContext(WishlistContext);
  const { cart , addToCart } = useContext(CartContext);
  const navigate = useNavigate();

  const [bracelets, setBracelets] = useState([]);
  const [error, setError] = useState("");  
  const [loading, setLoading] = useState(true);  
  const [displayedProducts, setDisplayedProducts] = useState([]);
  const [isFiltered, setIsFiltered] = useState(false);
  const [visibleCount, setVisibleCount] = useState(8);

  useEffect(() => {
    fetch("http://localhost:4000/bracelets")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch data");
        }
        return response.json();
      })
      .then((data) => {
        console.log("Received data:", data);  
        if (data.success) {
          console.log("Bracelets data:", data.data);  
          setBracelets(data.data);  
          setDisplayedProducts(data.data);
        } else {
          setError("No bracelets found.");
        }
      })
      .catch((error) => {
        setError("Error fetching bracelets: " + error.message);
      })
      .finally(() => {
        setLoading(false);  
      });
  }, []);

  const isInWishlist = (product) =>
    wishlist.some((item) => item.productid === product.productid);

  const handleAddToCart = (product) => {
    if (product.stock === 0) {
      return;
    }
    console.log("Product", product);
    addToCart(product);
    navigate("/cart");
  };

  const isInCart = (product) =>
  cart.some((item) => item.productid === product.productid);

const handleFilterApply = (filteredResults) => {
  setDisplayedProducts(filteredResults);
  setVisibleCount(8);
  setIsFiltered(true);
};

const handleFilterReset = () => {
  setDisplayedProducts(bracelets);
  setVisibleCount(8);
  setIsFiltered(false);
};

  return (
    <div className="bracelets-container">
      <Breadcrumb/>
      <BraceletBanner/>
      <h1>Add a Sparkle to Your Wrist!</h1>

      <Filter
  category="bracelets"
  onFilterApply={handleFilterApply}
  onFilterReset={handleFilterReset}
/>
{isFiltered && displayedProducts.length === 0 && (
  <p className="no-results">No products match your filters.</p>
)}

      {loading ? (
        <p>Loading...</p>  
      ) : error ? (
        <p className="error-message">{error}</p>  
      ) : (
        
        <div className="product-grid">
          {displayedProducts.slice(0, visibleCount).map((product) => (
            <div className="product-card" key={product.productid}>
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
              <Link to={`/product/${product.productid}`}>
                <img src={product.images[0]} alt={product.productName} className="product-image" />
              </Link>
              <div className="bracelets-name">{product.productName}</div>
              <div className="bracelets-price">
                <span className="new-price">₹{product.new_price}</span>
                <span className="old-price">₹{product.old_price}</span>
              </div>


              {product.stock === 0 ? (
  <>
    <p className="out-of-stock">Out of Stock</p>
    {console.log(`Out of Stock: ${product.productName}`)} 
  </>
) : (
  <>
    {product.stock <5 && (
      <>
       <p className="low-stock">{product.stock} left! Hurry up!</p>
        {console.log(`Low Stock: ${product.productName}`)} 
      </>
    )}
    <button
      className="add-to-cart-btn"
      onClick={() => handleAddToCart(product)}
    >
      Add to Cart
    </button>
  </>
)}

            </div>
          ))}
        </div>
      )}

    
      <Footer/>
    </div>
  );
};

export default Bracelets;
