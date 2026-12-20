
import { Heart, Plus, ArrowRight } from 'lucide-react';

export default function ProductCard({
  product,
  wishlist,
  toggleWishlist,
  openProductDetails,
  addToCart,
  productImage,
  money
}) {
  const isWishlisted = wishlist.includes(product.id);

  return (
    <article className="product-card">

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
          onClick={() => toggleWishlist(product.id)}
          aria-label="Toggle wishlist"
        >
          <Heart
            size={19}
            fill={isWishlisted ? 'currentColor' : 'none'}
          />
        </button>
      </div>

      <div className="product-info">

        <span className="product-type">
          SHOPSPHERE COLLECTION
        </span>

        <h3>{product.name}</h3>

        <p>{product.description}</p>

        <button
          className="view-details-btn"
          onClick={() => openProductDetails(product)}
        >
          View Details <ArrowRight size={15} />
        </button>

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
  );
}
