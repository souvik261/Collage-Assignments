import React, { useState } from "react";
import "./EcommerceNavbar.css";

const EcommerceNavbar = ({
  cartCount = 0,
  isAuthenticated = false,
  userName = "Guest",
  searchQuery = "",
  onSearchChange = () => {},
  onSelectCategory = () => {},
  onOpenCart = () => {},
  onAuthClick = () => {},
  onOpenOrders = () => {},
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const categories = ["All", "Electronics", "Clothing", "Accessories"];

  return (
    <header className="ecom-navbar">
      <div className="ecom-navbar-container">
        <a
          href="#products"
          className="ecom-logo"
          onClick={() => {
            onSelectCategory("All");
            setMenuOpen(false);
          }}
        >
          ShopEase
        </a>

        <div className="ecom-search-box">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search products..."
            aria-label="Search products"
            className="ecom-search-input"
          />
        </div>

        <button
          className={`ecom-hamburger ${menuOpen ? "active" : ""}`}
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <nav className={`ecom-nav-menu ${menuOpen ? "open" : ""}`}>
          <ul className="ecom-category-list">
            {categories.map((cat) => (
              <li key={cat}>
                <button
                  type="button"
                  className="ecom-category-btn"
                  onClick={() => {
                    onSelectCategory(cat);
                    setMenuOpen(false);
                  }}
                >
                  {cat}
                </button>
              </li>
            ))}
          </ul>

          <div className="ecom-actions">
            {isAuthenticated && (
              <button
                type="button"
                className="ecom-action-btn"
                onClick={() => {
                  onOpenOrders();
                  setMenuOpen(false);
                }}
              >
                Orders
              </button>
            )}

            <button
              type="button"
              className="ecom-cart-btn"
              onClick={() => {
                onOpenCart();
                setMenuOpen(false);
              }}
            >
              Cart <span className="ecom-cart-badge">{cartCount}</span>
            </button>

            <button
              type="button"
              className="ecom-auth-btn"
              onClick={() => {
                onAuthClick();
                setMenuOpen(false);
              }}
            >
              {isAuthenticated ? `${userName} (Logout)` : "Login"}
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
};

export default EcommerceNavbar;