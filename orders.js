/* GreenBasket Orders History Logic */
document.addEventListener("DOMContentLoaded", () => {
  const ordersList = document.getElementById("ordersList");
  const user = localStorage.getItem("loggedInUser");

  function parsePrice(val) {
    return Number(String(val || 0).replace(/[^0-9.]/g, "")) || 0;
  }

  let allOrders = {};
  try {
    allOrders = JSON.parse(localStorage.getItem("allOrders")) || {};
  } catch {
    allOrders = {};
  }

  const orders = user ? allOrders[user] || [] : [];

  if (!user) {
    ordersList.innerHTML = `
      <div class="empty-orders">
        <div class="empty-orders-icon">
          <i class="fa-solid fa-user-lock"></i>
        </div>
        <h2>Sign In to View Your Orders</h2>
        <p>Log in with your 10-digit mobile number to track active deliveries and past receipts.</p>
        <button type="button" class="shop-btn" onclick="window.openLoginModal && window.openLoginModal()">
          <i class="fa-regular fa-user"></i>
          <span>Login with Mobile</span>
        </button>
      </div>
    `;
    return;
  }

  if (orders.length === 0) {
    ordersList.innerHTML = `
      <div class="empty-orders">
        <div class="empty-orders-icon">
          <i class="fa-solid fa-box-open"></i>
        </div>
        <h2>No Orders Placed Yet</h2>
        <p>Your order history will appear here once you complete your first GreenBasket checkout.</p>
        <a href="categories.html" class="shop-btn">
          <span>Start Shopping</span>
          <i class="fa-solid fa-arrow-right"></i>
        </a>
      </div>
    `;
    return;
  }

  ordersList.innerHTML = orders
    .map((order, orderIndex) => {
      let computedSubtotal = 0;
      const itemsHTML = (order.items || [])
        .map((item) => {
          const price = parsePrice(item.price);
          const qty = Number(item.quantity) || 1;
          computedSubtotal += price * qty;
          return `
            <div class="order-item-row">
              <div class="order-item-left">
                <img src="${item.image}" alt="${item.name}">
                <div>
                  <div class="order-item-name">${item.name}</div>
                  <div class="order-item-qty">Qty: ${qty} • ₹${price} each</div>
                </div>
              </div>
              <div class="order-item-price">₹${price * qty}</div>
            </div>
          `;
        })
        .join("");

      const displayTotal = order.total !== undefined ? order.total : computedSubtotal;

      return `
        <article class="order-card">
          <div class="order-card-head">
            <div>
              <h3>Order #${order.id}</h3>
              <span class="order-date"><i class="fa-regular fa-calendar"></i> ${order.date || "Recent"}</span>
            </div>
            <div class="order-badges">
              <span class="order-status-pill"><i class="fa-solid fa-circle-check"></i> ${order.status || "Placed"}</span>
              ${order.paymentMethod ? `<span class="order-pay-pill">${order.paymentMethod}</span>` : ""}
            </div>
          </div>

          <div class="order-items">
            ${itemsHTML}
          </div>

          <div class="order-card-foot">
            <div class="order-address-line">
              ${
                order.deliveryAddress
                  ? `<i class="fa-solid fa-location-dot" style="color:var(--gb-fresh-dark);margin-right:5px;"></i> ${order.deliveryAddress}`
                  : `Delivered to +91 ${user}`
              }
            </div>
            <div class="order-foot-right">
              <div class="order-total">Total: ₹${displayTotal}</div>
              <button type="button" class="reorder-btn" onclick="reorderItems(${orderIndex})">
                <i class="fa-solid fa-rotate-right"></i>
                <span>Reorder</span>
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  window.reorderItems = function (orderIndex) {
    const order = orders[orderIndex];
    if (!order || !Array.isArray(order.items)) return;

    let cart = [];
    try {
      cart = JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
      cart = [];
    }

    order.items.forEach((item) => {
      const existing = cart.find((c) => Number(c.id) === Number(item.id));
      if (existing) {
        existing.quantity += Number(item.quantity) || 1;
      } else {
        cart.push({ ...item, quantity: Number(item.quantity) || 1 });
      }
    });

    localStorage.setItem("cart", JSON.stringify(cart));
    if (window.GB) window.GB.updateCartCount(true);
    if (window.showToast) window.showToast("Items added back to your cart!", "fa-solid fa-bag-shopping");
    setTimeout(() => {
      window.location.href = "cart.html";
    }, 550);
  };
});
