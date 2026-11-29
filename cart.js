/* GreenBasket Cart Logic */
document.addEventListener("DOMContentLoaded", () => {
  const cartItemsEl = document.getElementById("cartItems");
  const subtotalEl = document.getElementById("subtotal");
  const deliveryEl = document.getElementById("deliveryFee");
  const discountEl = document.getElementById("discount");
  const grandTotalEl = document.getElementById("grandTotal");
  const itemCountEl = document.getElementById("itemCount");
  const saveTextEl = document.getElementById("saveText");
  const saveBadgeEl = document.getElementById("saveBadge");
  const progressTextEl = document.getElementById("deliveryProgressText");
  const progressFillEl = document.getElementById("deliveryProgressFill");
  const checkoutBtn = document.getElementById("proceedCheckoutBtn");

  function parsePrice(val) {
    return Number(String(val || 0).replace(/[^0-9.]/g, "")) || 0;
  }

  function getCart() {
    try {
      return JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
  }

  function renderCart() {
    const cart = getCart();
    const totalCount = cart.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
    if (itemCountEl) itemCountEl.textContent = totalCount;

    if (window.GB) {
      window.GB.updateCartCount(false);
    }

    if (cart.length === 0) {
      cartItemsEl.innerHTML = `
        <div class="empty-cart">
          <div class="empty-cart-badge">
            <i class="fa-solid fa-basket-shopping"></i>
          </div>
          <h2>Your Basket is Empty</h2>
          <p>Looks like you haven't added any fresh fruits, vegetables, or daily essentials yet.</p>
          <a href="categories.html" class="empty-shop-btn">
            <span>Browse Fresh Groceries</span>
            <i class="fa-solid fa-arrow-right"></i>
          </a>
        </div>
      `;

      if (subtotalEl) subtotalEl.textContent = "₹0";
      if (deliveryEl) deliveryEl.textContent = "₹0";
      if (discountEl) discountEl.textContent = "₹0";
      if (grandTotalEl) grandTotalEl.textContent = "₹0";
      if (saveBadgeEl) saveBadgeEl.style.display = "none";
      if (checkoutBtn) checkoutBtn.disabled = true;

      if (progressTextEl) {
        progressTextEl.innerHTML = `Add <strong>₹499</strong> worth of items to unlock <strong>Free Express Delivery</strong>`;
      }
      if (progressFillEl) progressFillEl.style.width = "0%";
      return;
    }

    if (checkoutBtn) checkoutBtn.disabled = false;
    if (saveBadgeEl) saveBadgeEl.style.display = "flex";

    let subtotal = 0;
    cartItemsEl.innerHTML = cart
      .map((item, index) => {
        const price = parsePrice(item.price);
        const qty = Number(item.quantity) || 1;
        const lineTotal = price * qty;
        subtotal += lineTotal;

        return `
          <div class="cart-item">
            <div class="product-info">
              <div class="cart-thumb-wrap">
                <img src="${item.image}" alt="${item.name}">
              </div>
              <div>
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-meta">${item.category || "Groceries"} • ${item.unit || "1 pack"}</div>
              </div>
            </div>

            <div class="cart-unit-price">₹${price}</div>

            <div class="qty-box">
              <button type="button" onclick="changeQty(${index}, -1)" aria-label="Decrease quantity">−</button>
              <span>${qty}</span>
              <button type="button" onclick="changeQty(${index}, 1)" aria-label="Increase quantity">+</button>
            </div>

            <div class="cart-line-total">₹${lineTotal}</div>

            <button type="button" class="remove-item-btn" onclick="removeCartItem(${index})" aria-label="Remove ${item.name}">
              <i class="fa-regular fa-trash-can"></i>
            </button>
          </div>
        `;
      })
      .join("");

    const deliveryCharge = subtotal >= 499 ? 0 : 20;
    const discount = 15;
    const grandTotal = Math.max(0, subtotal + deliveryCharge - discount);
    const totalSaved = discount + (deliveryCharge === 0 ? 20 : 0);

    if (subtotalEl) subtotalEl.textContent = `₹${subtotal}`;
    if (deliveryEl) {
      deliveryEl.innerHTML =
        deliveryCharge === 0
          ? `<span style="color:var(--gb-fresh-dark);font-weight:800;">FREE</span>`
          : `₹${deliveryCharge}`;
    }
    if (discountEl) discountEl.textContent = `- ₹${discount}`;
    if (grandTotalEl) grandTotalEl.textContent = `₹${grandTotal}`;
    if (saveTextEl) {
      saveTextEl.textContent = `You saved ₹${totalSaved} on this order`;
    }

    if (progressTextEl && progressFillEl) {
      const pct = Math.min(100, Math.round((subtotal / 499) * 100));
      progressFillEl.style.width = `${pct}%`;
      if (subtotal >= 499) {
        progressTextEl.innerHTML = `<i class="fa-solid fa-circle-check" style="color:var(--gb-fresh-dark)"></i> Awesome! You unlocked <strong>Free Express Delivery</strong>`;
      } else {
        const remaining = 499 - subtotal;
        progressTextEl.innerHTML = `Add <strong>₹${remaining}</strong> more for <strong>Free Express Delivery</strong>`;
      }
    }
  }

  window.changeQty = function (index, delta) {
    const cart = getCart();
    if (!cart[index]) return;
    cart[index].quantity += delta;
    if (cart[index].quantity <= 0) {
      const removedName = cart[index].name;
      cart.splice(index, 1);
      if (window.showToast) window.showToast(`${removedName} removed from cart`, "fa-solid fa-trash-can");
    }
    saveCart(cart);
    renderCart();
  };

  window.removeCartItem = function (index) {
    const cart = getCart();
    if (!cart[index]) return;
    const removedName = cart[index].name;
    cart.splice(index, 1);
    saveCart(cart);
    if (window.showToast) window.showToast(`${removedName} removed from cart`, "fa-solid fa-trash-can");
    renderCart();
  };

  window.renderCart = renderCart;
  renderCart();
});
