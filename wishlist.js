/* GreenBasket Wishlist Logic */
document.addEventListener("DOMContentLoaded", () => {
  const wishlistItemsEl = document.getElementById("wishlistItems");

  function parsePrice(val) {
    return Number(String(val || 0).replace(/[^0-9.]/g, "")) || 0;
  }

  function getWishlist() {
    try {
      return JSON.parse(localStorage.getItem("wishlist")) || [];
    } catch {
      return [];
    }
  }

  function saveWishlist(list) {
    localStorage.setItem("wishlist", JSON.stringify(list));
  }

  function renderWishlist() {
    const wishlist = getWishlist();

    if (window.GB) {
      window.GB.updateWishlistCount(false);
      window.GB.updateCartCount(false);
    }

    if (wishlist.length === 0) {
      wishlistItemsEl.innerHTML = `
        <div class="empty-wishlist">
          <div class="empty-wishlist-icon">
            <i class="fa-regular fa-heart"></i>
          </div>
          <h3>Your Wishlist is Empty</h3>
          <p>Tap the heart icon on any fresh fruit, vegetable, or pantry product to save it for later.</p>
          <a href="categories.html">
            <span>Explore Groceries</span>
            <i class="fa-solid fa-arrow-right"></i>
          </a>
        </div>
      `;
      return;
    }

    wishlistItemsEl.innerHTML = wishlist
      .map(
        (item, index) => `
      <article class="wish-card">
        <div class="wish-media">
          <img src="${item.image}" alt="${item.name}">
        </div>
        <div class="wish-meta">
          <span>${item.category || "Grocery"}</span>
          <span>${item.unit || "1 pack"}</span>
        </div>
        <h3>${item.name}</h3>
        <div class="wish-price">₹${parsePrice(item.price)}</div>
        <div class="wish-actions">
          <button type="button" class="wish-move-btn" onclick="moveToCart(${index})">
            <i class="fa-solid fa-bag-shopping"></i>
            <span>Add to Cart</span>
          </button>
          <button type="button" class="wish-remove-btn" onclick="removeItem(${index})" aria-label="Remove ${item.name}">
            <i class="fa-regular fa-trash-can"></i>
          </button>
        </div>
      </article>
    `
      )
      .join("");
  }

  window.removeItem = function (index) {
    const wishlist = getWishlist();
    const removed = wishlist[index];
    wishlist.splice(index, 1);
    saveWishlist(wishlist);
    if (window.showToast && removed) {
      window.showToast(`${removed.name} removed from wishlist`, "fa-regular fa-heart");
    }
    renderWishlist();
  };

  window.moveToCart = function (index) {
    const wishlist = getWishlist();
    const item = wishlist[index];
    if (!item) return;

    let cart = [];
    try {
      cart = JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
      cart = [];
    }

    const existing = cart.find((c) => Number(c.id) === Number(item.id));
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ ...item, quantity: 1 });
    }
    localStorage.setItem("cart", JSON.stringify(cart));

    if (window.GB) {
      window.GB.updateCartCount(true);
    }
    if (window.showToast) {
      window.showToast(`${item.name} added to cart`, "fa-solid fa-bag-shopping");
    }
  };

  window.renderWishlist = renderWishlist;
  renderWishlist();
});
