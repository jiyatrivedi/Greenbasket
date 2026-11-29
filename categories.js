/* GreenBasket Categories & Product Listing Logic */
document.addEventListener("DOMContentLoaded", () => {
  const productGrid = document.getElementById("categoryProductGrid") || document.querySelector(".product-grid");
  const titleEl = document.getElementById("category-title");
  const subtitleEl = document.getElementById("categorySubtitle");
  const currentCatEl = document.getElementById("current-cat");
  const resultsBadge = document.getElementById("resultsCountBadge");
  const searchInputBox = document.getElementById("searchInput");
  const sortSelect = document.getElementById("sortSelect");
  const showSelect = document.getElementById("showSelect");
  const paginationEl = document.getElementById("pagination");
  const filterHighRated = document.getElementById("filterHighRated");
  const filterUnder100 = document.getElementById("filterUnder100");

  let activeCategory = "Vegetables";
  let activeSearch = "";
  let currentPage = 1;

  function parsePrice(val) {
    return Number(String(val || 0).replace(/[^0-9.]/g, "")) || 0;
  }

  function updateSidebarActive(catName) {
    document.querySelectorAll("#categorySidebarList li").forEach((li) => {
      li.classList.toggle("active", li.dataset.category === catName);
    });
  }

  function getBaseList() {
    if (typeof products === "undefined") return [];
    const all = Object.values(products).flat();

    if (activeSearch.trim() !== "") {
      const q = activeSearch.toLowerCase().trim();
      const seen = new Set();
      return all.filter((p) => {
        const match =
          (p.name || "").toLowerCase().includes(q) ||
          (p.category || "").toLowerCase().includes(q);
        if (match && !seen.has(p.id)) {
          seen.add(p.id);
          return true;
        }
        return false;
      });
    }

    if (activeCategory === "All") {
      return [...all];
    }

    return [...(products[activeCategory] || [])];
  }

  function applyFiltersAndSort(list) {
    let filtered = [...list];

    if (filterHighRated && filterHighRated.checked) {
      filtered = filtered.filter((p) => (Number(p.rating) || 4.5) >= 4.6);
    }

    if (filterUnder100 && filterUnder100.checked) {
      filtered = filtered.filter((p) => parsePrice(p.price) < 100);
    }

    const sortMode = sortSelect ? sortSelect.value : "popular";
    if (sortMode === "price-low") {
      filtered.sort((a, b) => parsePrice(a.price) - parsePrice(b.price));
    } else if (sortMode === "price-high") {
      filtered.sort((a, b) => parsePrice(b.price) - parsePrice(a.price));
    } else if (sortMode === "rating") {
      filtered.sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
    } else if (sortMode === "newest") {
      filtered.sort((a, b) => b.id - a.id);
    } else {
      filtered.sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
    }

    return filtered;
  }

  function renderPagination(totalItems, perPage) {
    if (!paginationEl) return;
    const perPageNum = Math.max(1, Number(perPage) || 12);
    if (perPage === "all" || totalItems <= perPageNum) {
      paginationEl.innerHTML = "";
      return;
    }

    const totalPages = Math.ceil(totalItems / perPageNum);
    if (currentPage > totalPages) currentPage = 1;

    let html = `
      <button type="button" data-page="${currentPage - 1}" ${currentPage === 1 ? "disabled" : ""} aria-label="Previous page">
        <i class="fa-solid fa-chevron-left"></i>
      </button>
    `;

    for (let i = 1; i <= totalPages; i++) {
      html += `<button type="button" class="${i === currentPage ? "active-page" : ""}" data-page="${i}">${i}</button>`;
    }

    html += `
      <button type="button" data-page="${currentPage + 1}" ${currentPage === totalPages ? "disabled" : ""} aria-label="Next page">
        <i class="fa-solid fa-chevron-right"></i>
      </button>
    `;

    paginationEl.innerHTML = html;
  }

  function renderGrid() {
    if (!productGrid || !window.GB) return;

    const base = getBaseList();
    const list = applyFiltersAndSort(base);

    if (resultsBadge) {
      resultsBadge.textContent = `${list.length} ${list.length === 1 ? "product" : "products"}`;
    }

    if (activeSearch.trim() !== "") {
      if (titleEl) titleEl.textContent = `Search: "${activeSearch.trim()}"`;
      if (currentCatEl) currentCatEl.textContent = `Search Results`;
      if (subtitleEl) subtitleEl.textContent = `Showing matches across all aisles`;
      updateSidebarActive("");
    } else {
      const displayCat = activeCategory === "All" ? "All Products" : activeCategory;
      if (titleEl) titleEl.textContent = displayCat;
      if (currentCatEl) currentCatEl.textContent = displayCat;
      if (subtitleEl) subtitleEl.textContent = `Handpicked & fresh daily`;
      updateSidebarActive(activeCategory);
    }

    if (list.length === 0) {
      productGrid.innerHTML = `
        <div class="gb-empty-state">
          <i class="fa-solid fa-magnifying-glass"></i>
          <h3>No matching groceries found</h3>
          <p>Try clearing your filters or searching for another fresh item.</p>
          <button type="button" class="gb-reset-btn" id="resetFiltersBtn">
            <i class="fa-solid fa-rotate-left"></i>
            <span>Reset Filters</span>
          </button>
        </div>
      `;
      if (paginationEl) paginationEl.innerHTML = "";
      const resetBtn = document.getElementById("resetFiltersBtn");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          activeSearch = "";
          if (searchInputBox) searchInputBox.value = "";
          if (filterHighRated) filterHighRated.checked = false;
          if (filterUnder100) filterUnder100.checked = false;
          activeCategory = "All";
          currentPage = 1;
          renderGrid();
        });
      }
      return;
    }

    const perPageVal = (showSelect && showSelect.value) || "12";
    let pageItems = list;
    if (perPageVal !== "all") {
      const perPage = Math.max(1, Number(perPageVal) || 12);
      const totalPages = Math.ceil(list.length / perPage);
      if (currentPage > totalPages) currentPage = 1;
      const start = (currentPage - 1) * perPage;
      pageItems = list.slice(start, start + perPage);
    }

    productGrid.innerHTML = pageItems
      .map((product, idx) =>
        window.GB.createProductCardHTML(product, {
          btnClass: "cart-btn",
          delayMs: (idx % 6) * 35,
        })
      )
      .join("");

    window.GB.syncCardStates();
    window.GB.initScrollReveal();
    renderPagination(list.length, perPageVal);
  }

  // Expose global functions expected by inline HTML attributes
  window.openSidebar = function () {
    document.querySelector(".mobile-sidebar")?.classList.add("active");
    document.querySelector(".overlay")?.classList.add("active");
  };

  window.closeSidebar = function () {
    document.querySelector(".mobile-sidebar")?.classList.remove("active");
    document.querySelector(".overlay")?.classList.remove("active");
  };

  window.changeCategory = function (element) {
    const category = element.dataset.category || element.innerText.trim();
    activeCategory = category;
    activeSearch = "";
    currentPage = 1;
    if (searchInputBox) searchInputBox.value = "";
    renderGrid();
    window.closeSidebar();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  window.showProducts = function (category) {
    activeCategory = category;
    activeSearch = "";
    currentPage = 1;
    renderGrid();
  };

  window.searchProducts = function (text) {
    activeSearch = String(text || "");
    currentPage = 1;
    renderGrid();
  };

  // Pagination clicks
  if (paginationEl) {
    paginationEl.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-page]");
      if (!btn || btn.disabled) return;
      currentPage = Number(btn.dataset.page);
      renderGrid();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Sort, Show, Quick Filters
  if (sortSelect) sortSelect.addEventListener("change", () => { currentPage = 1; renderGrid(); });
  if (showSelect) showSelect.addEventListener("change", () => { currentPage = 1; renderGrid(); });
  if (filterHighRated) filterHighRated.addEventListener("change", () => { currentPage = 1; renderGrid(); });
  if (filterUnder100) filterUnder100.addEventListener("change", () => { currentPage = 1; renderGrid(); });

  if (searchInputBox) {
    searchInputBox.addEventListener("input", function () {
      activeSearch = this.value;
      currentPage = 1;
      renderGrid();
    });
  }

  // Initial URL params check
  const params = new URLSearchParams(window.location.search);
  const keyword = params.get("search");
  const selectedCategory = params.get("category");

  if (keyword) {
    activeSearch = keyword;
    if (searchInputBox) searchInputBox.value = keyword;
  } else if (selectedCategory && typeof products !== "undefined" && (products[selectedCategory] || selectedCategory === "All")) {
    activeCategory = selectedCategory;
  } else {
    activeCategory = "Vegetables";
  }

  renderGrid();
});
