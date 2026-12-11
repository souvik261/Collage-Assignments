import React, { useState, useEffect } from "react";
import EcommerceNavbar from "./EcommerceNavbar";
import "./App.css";

function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch Products
  useEffect(() => {
    fetch("https://fakestoreapi.com/products")
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Add to Cart
  const addToCart = (product) => {
    setCart(prev => {
      const item = prev.find(p => p.id === product.id);

      if (item) {
        return prev.map(p =>
          p.id === product.id
            ? { ...p, quantity: p.quantity + 1 }
            : p
        );
      }

      return [...prev, { ...product, quantity: 1 }];
    });
  };

  // Filter Products
  const filteredProducts = products.filter(product =>
    product.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
    (selectedCategory === "All" ||
      product.category === selectedCategory)
  );

  return (
    <div>
      <EcommerceNavbar
        cartCount={cart.reduce((sum, p) => sum + p.quantity, 0)}
        isAuthenticated={false}
        userName="Guest"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSelectCategory={setSelectedCategory}
        onOpenCart={() => alert("Cart Items: " + cart.length)}
        onAuthClick={() => alert("Login clicked")}
        onOpenOrders={() => alert("Order History")}
      />

      <h2 className="heading">Our Products</h2>

      {loading && <h3>Loading Products...</h3>}

      {!loading && (
        <div className="products">
          {filteredProducts.map(product => (
            <div className="product-card" key={product.id}>

              <img src={product.image} alt={product.title} />

              <h3>{product.title}</h3>

              <p>{product.category}</p>

              <h3>${product.price}</h3>

              <button onClick={() => addToCart(product)}>
                Add to Cart
              </button>

            </div>
          ))}
        </div>
      )}

      {!loading && filteredProducts.length === 0 && (
        <p className="empty">No Products Found!</p>
      )}
    </div>
  );
}

export default App;