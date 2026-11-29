/* GreenBasket Order Success Logic */
document.addEventListener("DOMContentLoaded", () => {
  const orderIdEl = document.getElementById("orderId");
  const paymentEl = document.getElementById("orderPayment");
  const totalEl = document.getElementById("orderTotal");
  const itemsSummaryEl = document.getElementById("orderItemsSummary");

  function parsePrice(val) {
    return Number(String(val || 0).replace(/[^0-9.]/g, "")) || 0;
  }

  let lastOrder = null;
  try {
    lastOrder = JSON.parse(localStorage.getItem("lastOrder"));
  } catch {
    lastOrder = null;
  }

  if (lastOrder && lastOrder.id) {
    if (orderIdEl) orderIdEl.textContent = `#${lastOrder.id}`;
    if (paymentEl) paymentEl.textContent = lastOrder.paymentMethod || "Confirmed";
    if (totalEl) totalEl.textContent = `₹${lastOrder.total || 0}`;

    if (itemsSummaryEl && Array.isArray(lastOrder.items) && lastOrder.items.length > 0) {
      itemsSummaryEl.innerHTML = `
        <h4>Items Ordered (${lastOrder.items.reduce((s, i) => s + (Number(i.quantity) || 1), 0)})</h4>
        ${lastOrder.items
          .map((item) => {
            const qty = Number(item.quantity) || 1;
            const lineTotal = parsePrice(item.price) * qty;
            return `
              <div class="summary-mini-item">
                <span>${item.name} × ${qty}</span>
                <strong>₹${lineTotal}</strong>
              </div>
            `;
          })
          .join("")}
      `;
    } else if (itemsSummaryEl) {
      itemsSummaryEl.style.display = "none";
    }
  } else {
    const fallbackId = "#GB" + Math.floor(100000 + Math.random() * 900000);
    if (orderIdEl) orderIdEl.textContent = fallbackId;
    if (itemsSummaryEl) itemsSummaryEl.style.display = "none";
  }

  localStorage.removeItem("cart");
  if (window.GB) {
    window.GB.updateCartCount(false);
  }
});
