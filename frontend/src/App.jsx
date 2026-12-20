
import { useEffect, useState } from 'react';
import {
  Search, ShoppingCart, UserRound, Menu, X,
  Plus, Minus, Trash2, ArrowRight, Truck,
  ShieldCheck, Headphones, Heart, Package,
  RefreshCw, ShoppingBag, LogIn, LogOut
} from 'lucide-react';

import API from './api';
import './App.css';

const categories = [
  { name: 'Electronics', image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=700' },
  { name: 'Audio', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700' },
  { name: 'Watches', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700' },
  { name: 'Accessories', image: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=700' }
];

function productImage(name = '') {
  const n = name.toLowerCase();

  if (n.includes('laptop') || n.includes('computer')) {
    return 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=700';
  }

  if (n.includes('headphone') || n.includes('earphone')) {
    return 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700';
  }

  if (n.includes('watch')) {
    return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700';
  }

  if (n.includes('mouse')) {
    return 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=700';
  }

  return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700';
}

function money(value) {
  return `₹${Number(value || 0).toLocaleString('en-IN')}`;
}

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  const [error, setError] = useState('');
  const [ordersError, setOrdersError] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [page, setPage] = useState('home');

  const [menuOpen, setMenuOpen] = useState(false);
  const [wishlist, setWishlist] = useState([]);

  // LOGIN STATE
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // LOAD PRODUCTS
  useEffect(() => {
    API.get('/api/products')
      .then(res => {
        setProducts(Array.isArray(res.data) ? res.data : []);
      })
      .catch(err => {
        console.error(err);
        setError('Could not load products. Check whether Product Service is running.');
      })
      .finally(() => setLoading(false));
  }, []);

  // CART CALCULATIONS
  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  // PRODUCT FILTERING
  const filteredProducts = products.filter(product => {
    const name = (product.name || '').toLowerCase();
    const description = (product.description || '').toLowerCase();
    const term = search.toLowerCase();

    const matchesSearch =
      name.includes(term) || description.includes(term);

    const matchesCategory =
      category === 'All' ||
      (category === 'Electronics' &&
        (name.includes('laptop') || name.includes('computer'))) ||
      (category === 'Audio' &&
        (name.includes('headphone') || name.includes('earphone'))) ||
      (category === 'Watches' && name.includes('watch')) ||
      (category === 'Accessories' &&
        (name.includes('mouse') || name.includes('accessory')));

    return matchesSearch && matchesCategory;
  });

  // ADD TO CART
  const addToCart = product => {
    setCart(old => {
      const found = old.find(item => item.id === product.id);

      if (found) {
        return old.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...old, { ...product, quantity: 1 }];
    });
  };

  // CHANGE CART QUANTITY
  const changeQuantity = (id, amount) => {
    setCart(old =>
      old
        .map(item =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter(item => item.quantity > 0)
    );
  };

  // LOGIN
  const handleLogin = async e => {
    e.preventDefault();

    setAuthError('');

    if (!authEmail.trim() || !authPassword.trim()) {
      setAuthError('Please enter your email and password.');
      return;
    }

    setAuthLoading(true);

    try {
      const response = await API.post('/api/users/login', {
        email: authEmail.trim(),
        password: authPassword
      });

      const data = response.data;
      const user = data?.user || data?.data?.user || data;

      const id = user?.id ?? user?.userId ?? data?.userId;

      if (id === undefined || id === null) {
        throw new Error(
          'Login response did not contain a user ID. Please check your backend login response.'
        );
      }

      setLoggedInUser({
        id: Number(id),
        name: user?.name || user?.username || authEmail.split('@')[0],
        email: user?.email || authEmail.trim()
      });

      setAuthPassword('');
      setAuthEmail('');
      setAuthError('');
      setPage('home');
      setMenuOpen(false);
    } catch (err) {
      console.error('Login error:', err);

      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message;

      setAuthError(
        err.response?.status === 401
          ? 'Invalid email or password. Please try again.'
          : message || 'Login failed. Please check your details and try again.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  // LOGOUT
  const handleLogout = () => {
    setLoggedInUser(null);
    setOrders([]);
    setOrdersError('');
    setPage('home');
    setMenuOpen(false);
  };

  // OPEN LOGIN
  const openLogin = () => {
    setAuthError('');
    setAuthPassword('');
    setPage('login');
    setMenuOpen(false);
  };

  // LOAD LOGGED-IN USER ORDERS
  const loadOrders = async () => {
    if (!loggedInUser) {
      setPage('login');
      return;
    }

    setOrdersLoading(true);
    setOrdersError('');

    try {
      const res = await API.get('/api/orders');
      const data = Array.isArray(res.data) ? res.data : [];

      setOrders(
        data.filter(
          order => Number(order.userId) === Number(loggedInUser.id)
        )
      );
    } catch (err) {
      console.error('Order history error:', err);
      setOrdersError('Unable to load orders. Please try again.');
    } finally {
      setOrdersLoading(false);
    }
  };

  const openOrders = () => {
    if (!loggedInUser) {
      openLogin();
      return;
    }

    setPage('orders');
    setMenuOpen(false);
    loadOrders();
  };

  // CHECKOUT
  const openCheckout = () => {
    if (!loggedInUser) {
      openLogin();
      return;
    }

    if (cart.length === 0) {
      alert('Your cart is empty.');
      return;
    }

    setPage('checkout');
  };

  // PLACE ORDER
  const placeOrder = async () => {
    if (!loggedInUser) {
      alert('Please login before placing your order.');
      openLogin();
      return;
    }

    if (cart.length === 0) {
      alert('Your cart is empty.');
      return;
    }

    setPlacingOrder(true);

    try {
      for (const item of cart) {
        const orderData = {
          userId: Number(loggedInUser.id),
          productId: Number(item.id),
          quantity: Number(item.quantity),
          totalPrice: Number(item.price) * Number(item.quantity)
        };

        await API.post('/api/orders', orderData);
      }

      setCart([]);
      alert('Congratulations! Your order has been placed successfully.');

      setPage('orders');
      await loadOrders();
    } catch (err) {
      console.error('Place order error:', err);

      alert(
        'Unable to place order: ' +
        (err.response?.data?.message || err.message)
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  // GO HOME
  const goHome = () => {
    setPage('home');
    setMenuOpen(false);
  };

  return (
    <div className="app">

      {/* NAVBAR */}
      <header className="navbar">

        <a href="#home" className="logo" onClick={goHome}>
          Shop<span>Sphere.</span>
        </a>

        <button
          className="mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
          <a href="#home" onClick={goHome}>Home</a>
          <a href="#products" onClick={goHome}>Shop</a>
          <a href="#categories" onClick={goHome}>Categories</a>
          <a href="#contact" onClick={goHome}>Contact</a>
        </nav>

        <div className="header-actions">

          <div className="search-box">
            <Search size={18} />

            <input
              placeholder="Search products..."
              value={search}
              onChange={e => {
                setSearch(e.target.value);
                setPage('home');
              }}
            />
          </div>

          {loggedInUser ? (
            <>
              <button className="account-area" onClick={openOrders}>
                <Package size={19} />
                <span>My Orders</span>
              </button>

              <button className="account-area" onClick={handleLogout}>
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <button className="account-area" onClick={openLogin}>
              <UserRound size={19} />
              <span>Login</span>
            </button>
          )}

          <button
            className="cart-button"
            onClick={() => {
              setPage('cart');
              setMenuOpen(false);
            }}
          >
            <ShoppingCart size={20} />
            <span>Cart</span>
            <b>{cartCount}</b>
          </button>

        </div>
      </header>

      {/* HOME PAGE */}
      {page === 'home' && (
        <>
          <section className="hero" id="home">

            <div className="hero-content">
              <span className="hero-tag">WELCOME TO SHOPSPHERE</span>

              <h1>
                Everything you love.<br />
                <span>All in one place.</span>
              </h1>

              <p>
                Discover your favourite gadgets and everyday essentials.
                Find something special at ShopSphere.
              </p>

              <a href="#products" className="primary-btn">
                Shop Now <ArrowRight size={18} />
              </a>

              <div className="hero-trust">
                <ShieldCheck size={18} />
                A simple and convenient shopping experience
              </div>
            </div>

            <div className="hero-image">
              <img
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1100"
                alt="Modern shopping store"
              />

              <div className="hero-image-label">
                <span>DISCOVER MORE</span>
                <strong>Shop your favourites.</strong>
              </div>
            </div>

          </section>

          <section className="benefits">

            <div className="benefit-item">
              <Truck size={28} />
              <div>
                <strong>Easy Shopping</strong>
                <p>Simple online ordering</p>
              </div>
            </div>

            <div className="benefit-item">
              <ShieldCheck size={28} />
              <div>
                <strong>Secure Orders</strong>
                <p>Organised order management</p>
              </div>
            </div>

            <div className="benefit-item">
              <Headphones size={28} />
              <div>
                <strong>Customer Care</strong>
                <p>We're here to help</p>
              </div>
            </div>

          </section>

          {/* CATEGORIES */}
          <section className="categories-section" id="categories">

            <div className="section-heading">
              <div>
                <span>FIND YOUR FAVOURITES</span>
                <h2>Shop by Category</h2>
                <p>Explore our product collections.</p>
              </div>
            </div>

            <div className="category-grid">
              {categories.map(item => (
                <button
                  className="category-card"
                  key={item.name}
                  onClick={() => {
                    setCategory(item.name);
                    document
                      .getElementById('products')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <img src={item.image} alt={item.name} />

                  <div className="category-overlay">
                    <h3>{item.name}</h3>
                    <span>
                      Explore <ArrowRight size={16} />
                    </span>
                  </div>
                </button>
              ))}
            </div>

          </section>

          {/* PRODUCTS */}
          <section className="products-section" id="products">

            <div className="section-heading product-heading">
              <div>
                <span>OUR COLLECTION</span>
                <h2>Featured Products</h2>
                <p>Find your next favourite product.</p>
              </div>

              <button
                className="view-all"
                onClick={() => {
                  setCategory('All');
                  setSearch('');
                }}
              >
                View All Products <ArrowRight size={17} />
              </button>
            </div>

            <div className="filter-tabs">
              {['All', 'Electronics', 'Audio', 'Watches', 'Accessories'].map(item => (
                <button
                  key={item}
                  className={category === item ? 'active' : ''}
                  onClick={() => setCategory(item)}
                >
                  {item === 'All' ? 'All Products' : item}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="message">Loading products...</div>
            ) : error ? (
              <div className="message">{error}</div>
            ) : filteredProducts.length === 0 ? (
              <div className="message">No matching products found.</div>
            ) : (
              <div className="product-grid">

                {filteredProducts.map(product => (
                  <article className="product-card" key={product.id}>

                    <div className="product-image">
                      <img
                        src={productImage(product.name)}
                        alt={product.name}
                      />

                      <span className="product-badge">
                        SHOPSPHERE PICK
                      </span>

                      <button
                        className="wishlist-btn"
                        aria-label="Add to wishlist"
                        onClick={() =>
                          setWishlist(old =>
                            old.includes(product.id)
                              ? old.filter(id => id !== product.id)
                              : [...old, product.id]
                          )
                        }
                      >
                        <Heart
                          size={19}
                          fill={
                            wishlist.includes(product.id)
                              ? 'currentColor'
                              : 'none'
                          }
                        />
                      </button>
                    </div>

                    <div className="product-info">
                      <span className="product-type">
                        SHOPSPHERE COLLECTION
                      </span>

                      <h3>{product.name}</h3>
                      <p>{product.description}</p>

                      <div className="product-bottom">
                        <strong>{money(product.price)}</strong>

                        <button
                          className="add-btn"
                          onClick={() => addToCart(product)}
                        >
                          <Plus size={17} />
                          Add to Cart
                        </button>
                      </div>
                    </div>

                  </article>
                ))}

              </div>
            )}

          </section>
        </>
      )}

      {/* LOGIN PAGE */}
      {page === 'login' && (
        <main className="auth-wrapper">

          <section className="auth-visual">
            <div className="auth-visual-content">

              <h1>
                Shop<span>Sphere.</span>
              </h1>

              <p className="auth-welcome">
                Welcome back to your shopping destination.
              </p>

              <p>
                Login to access your account, explore products,
                manage your cart and view your orders.
              </p>

              <div className="auth-visual-note">
                DISCOVER. SHOP. ENJOY.
              </div>

            </div>
          </section>

          <section className="auth-form-section">
            <form className="auth-card" onSubmit={handleLogin}>

              <div className="auth-icon">
                <UserRound size={26} />
              </div>

              <div className="auth-subtitle">
                SHOPSPHERE ACCOUNT
              </div>

              <h1>Welcome Back!</h1>

              <p className="auth-description">
                Enter your registered email and password to login
                to your account.
              </p>

              <div className="auth-field">
                <label htmlFor="loginEmail">Email Address</label>

                <input
                  id="loginEmail"
                  type="email"
                  placeholder="Enter your email"
                  value={authEmail}
                  onChange={e => setAuthEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="loginPassword">Password</label>

                <input
                  id="loginPassword"
                  type="password"
                  placeholder="Enter your password"
                  value={authPassword}
                  onChange={e => setAuthPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>

              {authError && (
                <div className="auth-error">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                className="primary-btn auth-submit"
                disabled={authLoading}
              >
                {authLoading ? 'Logging in...' : 'Login to Account'}
                <LogIn size={18} />
              </button>

              <button
                type="button"
                className="back-btn auth-back"
                onClick={goHome}
              >
                <ArrowRight size={15} />
                Back to Shopping
              </button>

            </form>
          </section>

        </main>
      )}

      {/* CART PAGE */}
      {page === 'cart' && (
        <main className="inner-page">

          <div className="page-heading">
            <span>YOUR SHOPPING BAG</span>
            <h1>Shopping Cart</h1>
            <p>Review your selected products.</p>
          </div>

          {cart.length === 0 ? (
            <div className="empty-cart">
              <ShoppingBag size={55} />
              <h2>Your cart is empty</h2>
              <p>Discover something you love in our store.</p>

              <button className="primary-btn" onClick={goHome}>
                Start Shopping <ArrowRight size={18} />
              </button>
            </div>
          ) : (
            <div className="cart-layout">

              <div className="cart-items">
                {cart.map(item => (
                  <div className="cart-item" key={item.id}>

                    <img
                      src={productImage(item.name)}
                      alt={item.name}
                    />

                    <div className="cart-item-info">
                      <h3>{item.name}</h3>
                      <p>{money(item.price)}</p>

                      <div className="quantity-controls">
                        <button onClick={() => changeQuantity(item.id, -1)}>
                          <Minus size={15} />
                        </button>

                        <span>{item.quantity}</span>

                        <button onClick={() => changeQuantity(item.id, 1)}>
                          <Plus size={15} />
                        </button>
                      </div>
                    </div>

                    <button
                      className="remove-btn"
                      onClick={() =>
                        setCart(old =>
                          old.filter(p => p.id !== item.id)
                        )
                      }
                    >
                      <Trash2 size={18} />
                    </button>

                  </div>
                ))}
              </div>

              <aside className="cart-summary">
                <h2>Order Summary</h2>

                <div className="summary-row">
                  <span>Total Items</span>
                  <strong>{cartCount}</strong>
                </div>

                <div className="summary-total">
                  <span>Total</span>
                  <strong>{money(cartTotal)}</strong>
                </div>

                <button
                  className="primary-btn full-btn"
                  onClick={openCheckout}
                >
                  Proceed to Checkout <ArrowRight size={18} />
                </button>

                <button className="back-btn" onClick={goHome}>
                  Continue Shopping
                </button>
              </aside>

            </div>
          )}

        </main>
      )}

      {/* CHECKOUT PAGE */}
      {page === 'checkout' && (
        <main className="inner-page">

          <div className="page-heading">
            <span>SHOPSPHERE CHECKOUT</span>
            <h1>Complete Your Order</h1>
            <p>You're just one step away from your purchase.</p>
          </div>

          <div className="checkout-card">

            <div className="summary-row">
              <span>Logged in as</span>
              <strong>{loggedInUser?.email}</strong>
            </div>

            <h2>Order Summary</h2>

            {cart.map(item => (
              <div className="summary-row" key={item.id}>
                <span>{item.name} × {item.quantity}</span>
                <strong>
                  {money(Number(item.price) * item.quantity)}
                </strong>
              </div>
            ))}

            <div className="summary-total">
              <span>Total</span>
              <strong>{money(cartTotal)}</strong>
            </div>

            <button
              className="primary-btn full-btn"
              onClick={placeOrder}
              disabled={placingOrder}
            >
              {placingOrder ? 'Placing Order...' : 'Place Order'}
              <ArrowRight size={18} />
            </button>

            <button
              className="back-btn"
              onClick={() => setPage('cart')}
            >
              Back to Cart
            </button>

          </div>
        </main>
      )}

      {/* ORDERS PAGE */}
      {page === 'orders' && (
        <main className="inner-page">

          <div className="page-heading">
            <span>SHOPSPHERE ACCOUNT</span>
            <h1>My Orders</h1>
            <p>Track and review your shopping orders.</p>
          </div>

          <div className="orders-container">

            <div className="orders-top">
              <h2>Order History</h2>

              <button className="back-btn" onClick={loadOrders}>
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>

            {ordersLoading ? (
              <div className="message">
                Loading your orders...
              </div>
            ) : ordersError ? (
              <div className="message">{ordersError}</div>
            ) : orders.length === 0 ? (
              <div className="empty-cart">
                <Package size={55} />
                <h2>No orders found</h2>
                <p>Your placed orders will appear here.</p>

                <button className="primary-btn" onClick={goHome}>
                  Start Shopping <ArrowRight size={18} />
                </button>
              </div>
            ) : (
              <div className="orders-list">

                {orders.map(order => {
                  const product = products.find(
                    p => Number(p.id) === Number(order.productId)
                  );

                  return (
                    <article className="order-card" key={order.id}>

                      <div className="order-card-top">
                        <div>
                          <span>ORDER ID</span>
                          <h3>#{order.id}</h3>
                        </div>

                        <span className="order-status">
                          {order.status}
                        </span>
                      </div>

                      <div className="order-product">
                        <img
                          src={productImage(product?.name || '')}
                          alt={product?.name || 'Product'}
                        />

                        <div>
                          <h3>
                            {product?.name || `Product #${order.productId}`}
                          </h3>
                          <p>Quantity: {order.quantity}</p>
                          <p>Product ID: {order.productId}</p>
                        </div>
                      </div>

                      <div className="order-card-bottom">
                        <span>
                          {order.orderDate
                            ? new Date(order.orderDate).toLocaleString('en-IN')
                            : 'Date unavailable'}
                        </span>

                        <strong>{money(order.totalPrice)}</strong>
                      </div>

                    </article>
                  );
                })}

              </div>
            )}

            <button className="back-btn" onClick={goHome}>
              Continue Shopping
            </button>

          </div>
        </main>
      )}

      {/* FOOTER */}
      <footer className="footer" id="contact">

        <div className="footer-main">

          <div className="footer-brand">
            <h2>Shop<span>Sphere.</span></h2>
            <p>Your everyday shopping destination.</p>
          </div>

          <div>
            <h3>Quick Links</h3>
            <a href="#home" onClick={goHome}>Home</a>
            <a href="#products" onClick={goHome}>Shop Products</a>
            <a href="#categories" onClick={goHome}>Categories</a>
          </div>

          <div>
            <h3>Our Store</h3>
            <p>Discover new products.</p>
            <p>Enjoy a simple shopping experience.</p>
          </div>

          <div>
            <h3>ShopSphere</h3>
            <p>Discover. Shop. Enjoy.</p>
            <p>Built with React & Spring Boot.</p>
          </div>

        </div>

        <div className="footer-bottom">
          © 2026 ShopSphere. All rights reserved.
        </div>

      </footer>

    </div>
  );
}
