/* GreenBasket Account & Profile Logic */
document.addEventListener("DOMContentLoaded", () => {
  let user = localStorage.getItem("loggedInUser");

  const mobileEl = document.getElementById("userMobile");
  const addressEl = document.getElementById("userAddress");
  const addressBox = document.getElementById("addressBox");
  const addressInput = document.getElementById("addressInput");
  const editProfileBox = document.getElementById("editProfileBox");
  const newMobileInput = document.getElementById("newMobileInput");
  const logoutBtn = document.getElementById("logoutBtn");

  let allAddresses = {};
  try {
    allAddresses = JSON.parse(localStorage.getItem("addresses")) || {};
  } catch {
    allAddresses = {};
  }

  function refreshStats() {
    let allOrders = {};
    let wishlist = [];
    let cart = [];
    try { allOrders = JSON.parse(localStorage.getItem("allOrders")) || {}; } catch {}
    try { wishlist = JSON.parse(localStorage.getItem("wishlist")) || []; } catch {}
    try { cart = JSON.parse(localStorage.getItem("cart")) || []; } catch {}

    const ordersCount = user && allOrders[user] ? allOrders[user].length : 0;
    const cartCount = cart.reduce((sum, i) => sum + (Number(i.quantity) || 0), 0);

    const oEl = document.getElementById("statOrdersCount");
    const wEl = document.getElementById("statWishlistCount");
    const cEl = document.getElementById("statCartCount");

    if (oEl) oEl.textContent = ordersCount;
    if (wEl) wEl.textContent = wishlist.length;
    if (cEl) cEl.textContent = cartCount;
  }

  function loadAddress() {
    if (!addressEl) return;
    const address = user ? allAddresses[user] : null;
    addressEl.textContent = address ? address : "Not added yet";
    if (address && addressInput) {
      addressInput.value = address;
    }
  }

  function renderProfileHeader() {
    if (mobileEl) {
      mobileEl.textContent = user ? `+91 ${user}` : "Not Logged In — Click Login above";
    }
    loadAddress();
    refreshStats();
  }

  renderProfileHeader();

  window.toggleAddressForm = function () {
    if (!user) {
      if (window.openLoginModal) window.openLoginModal();
      return;
    }
    if (!addressBox) return;
    const isHidden = addressBox.style.display === "none" || !addressBox.style.display;
    addressBox.style.display = isHidden ? "flex" : "none";
    if (isHidden && addressInput) addressInput.focus();
  };

  window.saveAddress = function () {
    if (!user) {
      if (window.openLoginModal) window.openLoginModal();
      return;
    }
    const val = addressInput ? addressInput.value.trim() : "";
    if (!val) {
      if (window.showToast) window.showToast("Please enter a delivery address", "fa-solid fa-circle-exclamation");
      return;
    }
    allAddresses[user] = val;
    localStorage.setItem("addresses", JSON.stringify(allAddresses));
    loadAddress();
    if (addressBox) addressBox.style.display = "none";
    if (window.showToast) window.showToast("Delivery address saved!", "fa-solid fa-location-dot");
  };

  window.editProfile = function () {
    if (!user) {
      if (window.openLoginModal) window.openLoginModal();
      return;
    }
    if (!editProfileBox) return;
    const isHidden = editProfileBox.style.display === "none" || !editProfileBox.style.display;
    editProfileBox.style.display = isHidden ? "flex" : "none";
    if (isHidden && newMobileInput) {
      newMobileInput.value = user;
      newMobileInput.focus();
    }
  };

  window.cancelEditProfile = function () {
    if (editProfileBox) editProfileBox.style.display = "none";
  };

  window.saveProfileMobile = function () {
    const newMobile = newMobileInput ? newMobileInput.value.replace(/\D/g, "").trim() : "";
    if (!/^[0-9]{10}$/.test(newMobile)) {
      if (window.showToast) window.showToast("Enter a valid 10-digit mobile number", "fa-solid fa-circle-exclamation");
      return;
    }

    const oldUser = user;
    if (oldUser && oldUser !== newMobile) {
      if (allAddresses[oldUser]) {
        allAddresses[newMobile] = allAddresses[oldUser];
        delete allAddresses[oldUser];
        localStorage.setItem("addresses", JSON.stringify(allAddresses));
      }

      let allOrders = {};
      try { allOrders = JSON.parse(localStorage.getItem("allOrders")) || {}; } catch {}
      if (allOrders[oldUser]) {
        allOrders[newMobile] = [...(allOrders[newMobile] || []), ...allOrders[oldUser]];
        delete allOrders[oldUser];
        localStorage.setItem("allOrders", JSON.stringify(allOrders));
      }
    }

    localStorage.setItem("loggedInUser", newMobile);
    user = newMobile;
    if (editProfileBox) editProfileBox.style.display = "none";
    renderProfileHeader();
    if (window.showToast) window.showToast("Mobile number updated!", "fa-solid fa-circle-check");
  };

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("loggedInUser");
      if (window.showToast) window.showToast("Logged out successfully");
      setTimeout(() => {
        window.location.href = "index.html";
      }, 350);
    });
  }
});
