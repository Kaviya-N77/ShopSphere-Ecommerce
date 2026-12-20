
import {
  Search,
  ShoppingCart,
  UserRound,
  Menu,
  X
} from 'lucide-react';

export default function Navbar({
  menuOpen,
  setMenuOpen,
  search,
  setSearch,
  loggedInUser,
  openOrders,
  logout,
  openAuth,
  cartCount,
  setPage,
  goHome
}) {
  const scrollToSection = (id) => {
    setPage('home');

    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({
        behavior: 'smooth'
      });
    }, 100);
    setMenuOpen(false);
  };

  return (
    <header className="navbar">
      <div className="nav-container">

        <button className="nav-logo" onClick={goHome}>
          ShopSphere<span>.</span>
        </button>

        <nav className={`nav-links ${menuOpen ? 'active' : ''}`}>
          <button onClick={() => { goHome(); setMenuOpen(false); }}>
            Home
          </button>

          <button onClick={() => scrollToSection('products')}>
            Shop
          </button>

          <button onClick={() => scrollToSection('categories')}>
            Categories
          </button>

          <button onClick={() => scrollToSection('contact')}>
            Contact
          </button>
        </nav>

        <div className="nav-actions">

          <div className="nav-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loggedInUser ? (
            <>
              <button className="nav-login" onClick={openOrders}>
                <UserRound size={18} />
                My Account
              </button>

              <button className="nav-login" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <button className="nav-login" onClick={openAuth}>
              <UserRound size={18} />
              Login
            </button>
          )}

          <button
            className="nav-cart"
            onClick={() => setPage('cart')}
          >
            <ShoppingCart size={19} />
            Cart
            <b>{cartCount}</b>
          </button>

        </div>

        <button
          className="nav-menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>

      </div>
    </header>
  );
}
