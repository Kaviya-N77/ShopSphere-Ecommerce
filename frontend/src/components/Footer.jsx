
export default function Footer({ goHome }) {
  return (
    <footer className="footer" id="contact">
      <div className="footer-main">

        <div className="footer-brand">
          <h2>
            Shop<span>Sphere.</span>
          </h2>
          <p>Your everyday shopping destination.</p>
          <p>Discover. Shop. Enjoy.</p>
        </div>

        <div>
          <h3>Quick Links</h3>
          <a href="#home" onClick={goHome}>Home</a>
          <a href="#products" onClick={goHome}>Shop Products</a>
          <a href="#categories" onClick={goHome}>Categories</a>
        </div>

        <div>
          <h3>Customer Support</h3>
          <p>Shopping assistance</p>
          <p>Order information</p>
          <p>Customer care</p>
        </div>

        <div>
          <h3>Our Store</h3>
          <p>Quality products</p>
          <p>Simple online shopping</p>
          <p>Built with React & Spring Boot</p>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© 2026 ShopSphere. All rights reserved.</p>
        <span>Designed for a better shopping experience.</span>
      </div>
    </footer>
  );
}
