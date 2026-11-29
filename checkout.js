/* GreenBasket Checkout Logic */
document.addEventListener("DOMContentLoaded", () => {
  const itemsListEl = document.getElementById("checkoutItemsList");
  const subtotalEl = document.getElementById("checkoutSubtotal");
  const deliveryEl = document.getElementById("checkoutDelivery");
  const discountEl = document.getElementById("checkoutDiscount");
  const grandTotalEl = document.getElementById("grandTotal");
  const alertEl = document.getElementById("checkoutAlert");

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

  function showAlert(msg) {
    if (alertEl) {
      alertEl.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i><span>${msg}</span>`;
      alertEl.style.display = "flex";
      alertEl.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      alert(msg);
    }
  }

  function hideAlert() {
    if (alertEl) alertEl.style.display = "none";
  }

  function prefillUserDetails(userMobile) {
    const mobileField = document.getElementById("mobile");
    const addressField = document.getElementById("address");
    const allAddresses = JSON.parse(localStorage.getItem("addresses")) || {};

    if (userMobile && mobileField && !mobileField.value) {
      mobileField.value = userMobile;
    }
    if (userMobile && addressField && !addressField.value && allAddresses[userMobile]) {
      addressField.value = allAddresses[userMobile];
    }
  }

  const currentUser = localStorage.getItem("loggedInUser");
  if (currentUser) prefillUserDetails(currentUser);

  window.__onCheckoutUserLoggedIn = function (mobile) {
    hideAlert();
    prefillUserDetails(mobile);
  };

  function calculateTotals() {
    const cart = getCart();
    let subtotal = 0;
    cart.forEach((item) => {
      subtotal += parsePrice(item.price) * (Number(item.quantity) || 1);
    });
    const deliveryFee = cart.length > 0 ? (subtotal >= 499 ? 0 : 20) : 0;
    const discount = cart.length > 0 ? 15 : 0;
    const grandTotal = cart.length > 0 ? Math.max(0, subtotal + deliveryFee - discount) : 0;
    return { cart, subtotal, deliveryFee, discount, grandTotal };
  }

  function renderCheckoutSummary() {
    const { cart, subtotal, deliveryFee, discount, grandTotal } = calculateTotals();

    if (itemsListEl) {
      if (cart.length === 0) {
        itemsListEl.innerHTML = `
          <div style="text-align:center; padding: 18px 0; color: var(--gb-muted);">
            Your cart is empty. <a href="categories.html" style="color:var(--gb-forest);font-weight:700;text-decoration:underline;">Add groceries</a>
          </div>
        `;
      } else {
        itemsListEl.innerHTML = cart
          .map((item) => {
            const price = parsePrice(item.price);
            const qty = Number(item.quantity) || 1;
            return `
              <div class="checkout-item-row">
                <div class="checkout-item-left">
                  <img src="${item.image}" alt="${item.name}">
                  <div>
                    <div class="checkout-item-name">${item.name}</div>
                    <div class="checkout-item-qty">Qty: ${qty} • ${item.unit || ""}</div>
                  </div>
                </div>
                <div class="checkout-item-price">₹${price * qty}</div>
              </div>
            `;
          })
          .join("");
      }
    }

    if (subtotalEl) subtotalEl.textContent = `₹${subtotal}`;
    if (deliveryEl) {
      deliveryEl.innerHTML =
        deliveryFee === 0 && cart.length > 0
          ? `<span style="color:var(--gb-fresh-dark);font-weight:800;">FREE</span>`
          : `₹${deliveryFee}`;
    }
    if (discountEl) discountEl.textContent = cart.length > 0 ? `- ₹${discount}` : "₹0";
    if (grandTotalEl) grandTotalEl.textContent = `₹${grandTotal}`;
  }

  renderCheckoutSummary();

  window.placeOrder = function () {
    hideAlert();

    const name = document.getElementById("name").value.trim();
    const mobile = document.getElementById("mobile").value.trim();
    const address = document.getElementById("address").value.trim();
    const city = document.getElementById("city").value.trim();
    const pincode = document.getElementById("pincode").value.trim();

    const checkedPayment = document.querySelector('input[name="payment"]:checked');
    const paymentMethod = checkedPayment ? checkedPayment.value : "UPI Payment";

    if (!name || !address || !city) {
      showAlert("Please fill in your full name, street address, and city.");
      return;
    }

    if (name.length < 3) {
      showAlert("Please enter a valid full name (at least 3 characters).");
      return;
    }

    if (!/^[0-9]{10}$/.test(mobile)) {
      showAlert("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (!/^[0-9]{6}$/.test(pincode)) {
      showAlert("Please enter a valid 6-digit pincode.");
      return;
    }

    const { cart, subtotal, deliveryFee, discount, grandTotal } = calculateTotals();

    if (cart.length === 0) {
      showAlert("Your cart is empty! Add groceries before placing an order.");
      return;
    }

    const user = localStorage.getItem("loggedInUser");
    if (!user) {
      showAlert("Please sign in with your mobile number to confirm your order.");
      if (typeof window.openLoginModal === "function") {
        window.openLoginModal();
      }
      return;
    }

    let allOrders = {};
    try {
      allOrders = JSON.parse(localStorage.getItem("allOrders")) || {};
    } catch {
      allOrders = {};
    }

    const newOrder = {
      id: "GB" + String(Date.now()).slice(-6),
      items: cart,
      subtotal,
      deliveryFee,
      discount,
      total: grandTotal,
      paymentMethod,
      deliveryAddress: `${name}, ${address}, ${city} - ${pincode} (Ph: ${mobile})`,
      date: new Date().toLocaleString(),
      status: "Placed",
    };

    if (!allOrders[user]) {
      allOrders[user] = [];
    }

    allOrders[user].unshift(newOrder);
    localStorage.setItem("allOrders", JSON.stringify(allOrders));
    localStorage.setItem("lastOrder", JSON.stringify(newOrder));
    localStorage.removeItem("cart");

    window.location.href = "success.html";
  };
});
