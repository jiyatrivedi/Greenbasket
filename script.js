/* GreenBasket Shared UI & Store Controller */
(function () {
  if (window.__gbInitialized) return;
  window.__gbInitialized = true;

  function parsePrice(priceVal) {
    return Number(String(priceVal || 0).replace(/[^0-9.]/g, "")) || 0;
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

  function getWishlist() {
    try {
      return JSON.parse(localStorage.getItem("wishlist")) || [];
    } catch {
      return [];
    }
  }

  function saveWishlist(wishlist) {
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
  }

  function findProduct(id) {
    const numId = Number(id);
    if (typeof getProductById === "function") {
      return getProductById(numId);
    }
    if (typeof products !== "undefined") {
      return Object.values(products).flat().find((p) => p.id === numId) || null;
    }
    return null;
  }

  function showToast(message, iconClass = "fa-solid fa-circle-check") {
    let toast = document.getElementById("gbToast") || document.getElementById("toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "gbToast";
      document.body.appendChild(toast);
    }
    toast.innerHTML = `<i class="${iconClass}"></i><span>${message}</span>`;
    toast.classList.add("show");
    clearTimeout(toast._hideTimer);
    toast._hideTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2600);
  }

  function bumpElement(el) {
    if (!el) return;
    el.classList.remove("gb-bump");
    void el.offsetWidth;
    el.classList.add("gb-bump");
  }

  function updateCartCount(animate = false) {
    const cart = getCart();
    const count = cart.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
    document.querySelectorAll(".cart-count").forEach((badge) => {
      badge.textContent = count;
      if (animate) bumpElement(badge);
    });
  }

  function updateWishlistCount(animate = false) {
    const wishlist = getWishlist();
    const count = wishlist.length;
    document.querySelectorAll(".wishlist-count").forEach((badge) => {
      badge.textContent = count;
      badge.classList.toggle("is-zero", count === 0);
      if (animate) bumpElement(badge);
    });
  }

  function buildQtyControlHTML(productId, qty, btnClass = "add-btn") {
    return `
      <div class="quantity" data-id="${productId}" data-btn-class="${btnClass}">
        <button type="button" class="minus" aria-label="Decrease quantity">−</button>
        <span>${qty}</span>
        <button type="button" class="plus" aria-label="Increase quantity">+</button>
      </div>
    `;
  }

  function buildAddBtnHTML(productId, btnClass = "add-btn") {
    return `
      <button type="button" class="${btnClass}" data-id="${productId}">
        Add <i class="fa-solid fa-plus"></i>
      </button>
    `;
  }

  function syncCardStates() {
    const cart = getCart();
    const wishlist = getWishlist();
    const cartMap = new Map(cart.map((item) => [Number(item.id), Number(item.quantity) || 1]));
    const wishSet = new Set(wishlist.map((item) => Number(item.id)));

    document.querySelectorAll(".wishlist-icon[data-id]").forEach((btn) => {
      const id = Number(btn.dataset.id);
      const isActive = wishSet.has(id);
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
      btn.innerHTML = `<i class="${isActive ? "fa-solid" : "fa-regular"} fa-heart"></i>`;
    });

    document.querySelectorAll(".add-btn[data-id], .cart-btn[data-id]").forEach((btn) => {
      const id = Number(btn.dataset.id);
      const qty = cartMap.get(id);
      if (qty && qty > 0) {
        const cls = btn.classList.contains("cart-btn") ? "cart-btn" : "add-btn";
        btn.outerHTML = buildQtyControlHTML(id, qty, cls);
      }
    });

    document.querySelectorAll(".quantity[data-id]").forEach((box) => {
      const id = Number(box.dataset.id);
      const qty = cartMap.get(id);
      if (!qty) {
        const cls = box.dataset.btnClass || "add-btn";
        box.outerHTML = buildAddBtnHTML(id, cls);
      } else {
        const span = box.querySelector("span");
        if (span) span.textContent = qty;
      }
    });
  }

  function createProductCardHTML(product, options = {}) {
    const btnClass = options.btnClass || "add-btn";
    const delayStyle = options.delayMs ? `style="transition-delay: ${options.delayMs}ms"` : "";
    const cart = getCart();
    const wishlist = getWishlist();
    const inCart = cart.find((item) => Number(item.id) === Number(product.id));
    const inWish = wishlist.some((item) => Number(item.id) === Number(product.id));

    const newNum = parsePrice(product.price);
    const oldNum = product.oldPrice ? parsePrice(product.oldPrice) : 0;
    const discountPct =
      oldNum > newNum ? Math.round(((oldNum - newNum) / oldNum) * 100) : 0;

    const badgeHTML =
      discountPct >= 12
        ? `<span class="gb-badge-discount">${discountPct}% OFF</span>`
        : product.badge
        ? `<span class="gb-badge-tag">${product.badge}</span>`
        : "";

    const actionHTML = inCart
      ? buildQtyControlHTML(product.id, inCart.quantity, btnClass)
      : buildAddBtnHTML(product.id, btnClass);

    return `
      <article class="gb-product-card product-card reveal" ${delayStyle} data-product-id="${product.id}">
        ${badgeHTML}
        <button type="button" class="wishlist-icon ${inWish ? "active" : ""}" data-id="${product.id}" aria-label="Toggle wishlist for ${product.name}" aria-pressed="${inWish}">
          <i class="${inWish ? "fa-solid" : "fa-regular"} fa-heart"></i>
        </button>

        <div class="gb-product-media">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
        </div>

        <div class="gb-product-meta-top">
          <span class="gb-unit-pill">${product.unit || "1 pack"}</span>
          <div class="rating" aria-label="Rated ${product.rating || 4.6} out of 5">
            <i class="fa-solid fa-star"></i>
            <span>${product.rating || 4.6}</span>
            ${product.reviews ? `<span class="reviews-count">(${product.reviews})</span>` : ""}
          </div>
        </div>

        <h3 class="gb-product-title">${product.name}</h3>

        <div class="gb-product-bottom">
          <div class="price-box">
            <span class="new-price">₹${newNum}</span>
            ${oldNum > newNum ? `<span class="old-price">₹${oldNum}</span>` : ""}
          </div>
          ${actionHTML}
        </div>
      </article>
    `;
  }

  function initScrollReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    items.forEach((el) => {
      if (!el.classList.contains("is-visible")) {
        observer.observe(el);
      }
    });
  }

  function initAuthModal() {
    const loginBtn = document.querySelector(".login-btn");
    const loginModal = document.querySelector(".login-modal");
    const closeLogin = document.querySelector(".close-login");
    const continueBtn = document.getElementById("continueBtn");
    const mobileInput = document.getElementById("mobileNumber");

    function refreshLoginButton() {
      if (!loginBtn) return;
      const loggedInUser = localStorage.getItem("loggedInUser");
      if (loggedInUser) {
        loginBtn.classList.add("is-logged-in");
        loginBtn.innerHTML = `<i class="fa-solid fa-user-check"></i><span>Account</span>`;
        loginBtn.title = `Signed in as +91 ${loggedInUser}`;
      } else {
        loginBtn.classList.remove("is-logged-in");
        loginBtn.innerHTML = `<i class="fa-regular fa-user"></i><span>Login</span>`;
        loginBtn.title = "Sign in to GreenBasket";
      }
    }

    refreshLoginButton();

    if (loginBtn) {
      loginBtn.addEventListener("click", () => {
        const loggedInUser = localStorage.getItem("loggedInUser");
        if (loggedInUser) {
          window.location.href = "account.html";
        } else if (loginModal) {
          loginModal.classList.add("active");
          if (mobileInput) setTimeout(() => mobileInput.focus(), 120);
        }
      });
    }

    if (closeLogin && loginModal) {
      closeLogin.addEventListener("click", () => {
        loginModal.classList.remove("active");
      });
    }

    if (loginModal) {
      loginModal.addEventListener("click", (e) => {
        if (e.target === loginModal) {
          loginModal.classList.remove("active");
        }
      });
    }

    function handleLoginSubmit() {
      if (!mobileInput) return;
      const mobile = mobileInput.value.replace(/\D/g, "").trim();
      const errBox = document.getElementById("loginError");

      if (!/^[0-9]{10}$/.test(mobile)) {
        if (errBox) {
          errBox.textContent = "Please enter a valid 10-digit mobile number.";
        } else {
          alert("Please enter a valid 10-digit mobile number");
        }
        mobileInput.focus();
        return;
      }

      if (errBox) errBox.textContent = "";
      localStorage.setItem("loggedInUser", mobile);
      refreshLoginButton();
      if (loginModal) loginModal.classList.remove("active");

      const isCheckout = window.location.pathname.toLowerCase().includes("checkout.html");
      if (isCheckout) {
        showToast("Signed in successfully! You can place your order now.");
        if (typeof window.__onCheckoutUserLoggedIn === "function") {
          window.__onCheckoutUserLoggedIn(mobile);
        }
      } else {
        showToast("Welcome back! Redirecting to your account...");
        setTimeout(() => {
          window.location.href = "account.html";
        }, 450);
      }
    }

    if (continueBtn) {
      continueBtn.addEventListener("click", handleLoginSubmit);
    }

    if (mobileInput) {
      mobileInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          handleLoginSubmit();
        }
      });
    }

    window.openLoginModal = function () {
      if (loginModal) {
        loginModal.classList.add("active");
        if (mobileInput) setTimeout(() => mobileInput.focus(), 120);
      }
    };
  }

  function initSearch() {
    const input = document.getElementById("searchInput");
    const box = document.getElementById("searchResults");
    const searchBtn = document.getElementById("searchBtn") || document.querySelector(".search-box button");

    if (!input) return;

    const isCategoriesPage = window.location.pathname.toLowerCase().includes("categories.html");

    function navigateSearch(query) {
      const clean = query.trim();
      if (!clean) return;
      if (isCategoriesPage && typeof window.searchProducts === "function") {
        window.searchProducts(clean);
        if (box) box.style.display = "none";
      } else {
        window.location.href = `categories.html?search=${encodeURIComponent(clean)}`;
      }
    }

    if (searchBtn) {
      searchBtn.addEventListener("click", (e) => {
        e.preventDefault();
        navigateSearch(input.value);
      });
    }

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        navigateSearch(input.value);
      }
    });

    if (!box || typeof products === "undefined") return;

    const allProducts = Object.values(products).flat();
    const popularTerms = ["Apples", "Milk", "Paneer", "Snacks", "Tea", "Mango", "Tomato"];

    function renderSuggestions(val) {
      box.innerHTML = "";
      if (!val) {
        box.innerHTML = `
          <div class="search-section-label">Trending Searches</div>
          <div class="search-chips">
            ${popularTerms
              .map(
                (term) =>
                  `<button type="button" class="search-chip" data-term="${term}">${term}</button>`
              )
              .join("")}
          </div>
        `;
        box.style.display = "block";
        return;
      }

      const filtered = allProducts
        .filter((p) => {
          const name = (p.name || "").toLowerCase();
          const cat = (p.category || "").toLowerCase();
          return name.includes(val) || cat.includes(val);
        })
        .slice(0, 8);

      if (!filtered.length) {
        box.innerHTML = `
          <div class="result-item" style="justify-content:center; color: var(--gb-muted); cursor: default;">
            No groceries found for "${val}"
          </div>
        `;
        box.style.display = "block";
        return;
      }

      box.innerHTML = `
        <div class="search-section-label">Matching Products</div>
        ${filtered
          .map(
            (product) => `
          <div class="result-item" data-search-name="${encodeURIComponent(product.name)}">
            <div class="result-item-left">
              <img src="${product.image}" alt="${product.name}">
              <div>
                <div class="name">${product.name}</div>
                <div class="sub">${product.category} • ${product.unit || ""}</div>
              </div>
            </div>
            <span class="result-price">₹${parsePrice(product.price)}</span>
          </div>
        `
          )
          .join("")}
      `;
      box.style.display = "block";
    }

    input.addEventListener("focus", function () {
      renderSuggestions(this.value.toLowerCase().trim());
    });

    input.addEventListener("input", function () {
      renderSuggestions(this.value.toLowerCase().trim());
    });

    box.addEventListener("click", (e) => {
      const chip = e.target.closest(".search-chip");
      if (chip) {
        const term = chip.dataset.term;
        input.value = term;
        navigateSearch(term);
        return;
      }
      const item = e.target.closest(".result-item[data-search-name]");
      if (item) {
        const name = decodeURIComponent(item.dataset.searchName);
        if (isCategoriesPage && typeof window.searchProducts === "function") {
          input.value = name;
          window.searchProducts(name);
          box.style.display = "none";
        } else {
          window.location.href = `categories.html?search=${encodeURIComponent(name)}`;
        }
      }
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".search-box")) {
        box.style.display = "none";
      }
    });
  }

  function initGlobalProductInteractions() {
    document.addEventListener("click", (e) => {
      // 1. Add to Cart (.add-btn or .cart-btn)
      const addBtn = e.target.closest(".add-btn, .cart-btn");
      if (addBtn) {
        const productId = Number(addBtn.dataset.id);
        const product = findProduct(productId);
        if (!product) return;

        const cart = getCart();
        const existing = cart.find((item) => Number(item.id) === productId);
        if (existing) {
          existing.quantity += 1;
        } else {
          cart.push({ ...product, quantity: 1 });
        }
        saveCart(cart);
        updateCartCount(true);
        syncCardStates();
        showToast(`${product.name} added to cart`, "fa-solid fa-bag-shopping");
        return;
      }

      // 2. Quantity Plus (.quantity .plus)
      const plusBtn = e.target.closest(".quantity .plus");
      if (plusBtn) {
        const box = plusBtn.closest(".quantity");
        const productId = Number(box.dataset.id || box.closest("[data-product-id]")?.dataset.productId);
        const cart = getCart();
        const item = cart.find((p) => Number(p.id) === productId);
        if (item) {
          item.quantity += 1;
        } else {
          const product = findProduct(productId);
          if (product) cart.push({ ...product, quantity: 1 });
        }
        saveCart(cart);
        updateCartCount(true);
        syncCardStates();
        return;
      }

      // 3. Quantity Minus (.quantity .minus)
      const minusBtn = e.target.closest(".quantity .minus");
      if (minusBtn) {
        const box = minusBtn.closest(".quantity");
        const productId = Number(box.dataset.id || box.closest("[data-product-id]")?.dataset.productId);
        let cart = getCart();
        const item = cart.find((p) => Number(p.id) === productId);

        if (item && item.quantity > 1) {
          item.quantity -= 1;
        } else {
          cart = cart.filter((p) => Number(p.id) !== productId);
          showToast("Removed from cart", "fa-solid fa-trash-can");
        }
        saveCart(cart);
        updateCartCount(true);
        syncCardStates();
        return;
      }

      // 4. Wishlist Toggle (.wishlist-icon)
      const wishBtn = e.target.closest(".wishlist-icon");
      if (wishBtn) {
        const productId = Number(wishBtn.dataset.id);
        const product = findProduct(productId);
        if (!product) return;

        let wishlist = getWishlist();
        const exists = wishlist.some((item) => Number(item.id) === productId);

        if (exists) {
          wishlist = wishlist.filter((item) => Number(item.id) !== productId);
          showToast(`${product.name} removed from wishlist`, "fa-regular fa-heart");
        } else {
          wishlist.push(product);
          wishBtn.classList.add("pop");
          setTimeout(() => wishBtn.classList.remove("pop"), 380);
          showToast(`${product.name} saved to wishlist`, "fa-solid fa-heart");
        }

        saveWishlist(wishlist);
        updateWishlistCount(true);
        syncCardStates();
      }
    });
  }

  function initHeaderScroll() {
    const header = document.querySelector(".gb-header");
    if (!header) return;
    const onScroll = () => {
      header.classList.toggle("scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function initGiftSlider() {
    const slider = document.getElementById("giftSlider");
    if (!slider) return;

    const prevBtn = document.getElementById("sliderPrev");
    const nextBtn = document.getElementById("sliderNext");
    const cards = slider.querySelectorAll(".gift-card");
    if (!cards.length) return;

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let currentIndex = 0;

    function goToSlide(index) {
      currentIndex = (index + cards.length) % cards.length;
      const target = cards[currentIndex];
      slider.scrollTo({
        left: target.offsetLeft - slider.offsetLeft,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }

    let autoTimer = prefersReducedMotion
      ? null
      : setInterval(() => goToSlide(currentIndex + 1), 3800);

    function resetAuto() {
      if (prefersReducedMotion) return;
      clearInterval(autoTimer);
      autoTimer = setInterval(() => goToSlide(currentIndex + 1), 3800);
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        goToSlide(currentIndex - 1);
        resetAuto();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        goToSlide(currentIndex + 1);
        resetAuto();
      });
    }

    slider.addEventListener("mouseenter", () => {
      if (autoTimer) clearInterval(autoTimer);
    });
    slider.addEventListener("mouseleave", resetAuto);
  }

  function initNewsletter() {
    const form = document.getElementById("newsletterForm");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const emailInput = form.querySelector("input[type='email']");
      const email = emailInput ? emailInput.value.trim() : "";
      if (!email || !email.includes("@")) {
        showToast("Please enter a valid email address", "fa-solid fa-circle-exclamation");
        return;
      }
      localStorage.setItem("newsletterEmail", email);
      form.reset();
      showToast("Subscribed! Welcome to GreenBasket Fresh Club.", "fa-solid fa-envelope-circle-check");
    });
  }

  // Expose shared helpers for page scripts
  window.GB = {
    parsePrice,
    getCart,
    saveCart,
    getWishlist,
    saveWishlist,
    findProduct,
    showToast,
    updateCartCount,
    updateWishlistCount,
    syncCardStates,
    createProductCardHTML,
    initScrollReveal,
  };

  window.updateCartCount = updateCartCount;
  window.showToast = showToast;

  document.addEventListener("DOMContentLoaded", () => {
    initHeaderScroll();
    initAuthModal();
    initSearch();
    initGlobalProductInteractions();
    initGiftSlider();
    initNewsletter();
    updateCartCount(false);
    updateWishlistCount(false);
    syncCardStates();
    initScrollReveal();
  });
})();
