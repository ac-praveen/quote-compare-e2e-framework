const API_BASE = "http://localhost:8000";
let selectedQuote = null;
let currentTier = "standard";

function syncAuthBadge() {
  const token = localStorage.getItem("auth_token");
  const email = localStorage.getItem("user_email");
  const badge = document.getElementById("auth-status");
  if (token) {
    badge.textContent = email ? `Authenticated: ${email}` : "Authenticated Session";
    if (email) document.getElementById("customer-email").value = email;
  }
}

async function fetchQuotes() {
  const region = document.getElementById("region-select").value;
  currentTier = document.getElementById("tier-select").value;
  const months = Number(document.getElementById("months-select").value);

  const banner = document.getElementById("fallback-banner");
  banner.classList.add("hidden");

  try {
    const rateRes = await fetch(`${API_BASE}/api/providers/rates`);
    if (!rateRes.ok) banner.classList.remove("hidden");
  } catch {
    banner.classList.remove("hidden");
  }

  const res = await fetch(`${API_BASE}/api/quotes/calculate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ region, tier: currentTier, months }),
  });

  const data = await res.json();
  renderQuotes(data.quotes);
}

function renderQuotes(quotes) {
  const grid = document.getElementById("quotes-grid");
  grid.innerHTML = "";

  quotes.forEach((q) => {
    const card = document.createElement("article");
    card.className = "card";
    card.setAttribute("data-testid", `quote-card-${q.provider_id}`);
    card.innerHTML = `
      <h3>${q.provider_name}</h3>
      <div class="price" data-testid="price-${q.provider_id}">€${q.monthly_price.toFixed(2)}/mo</div>
      <p>Deductible: €${q.deductible} • Rating: ${q.rating}/5</p>
      <button type="button" data-testid="select-${q.provider_id}">Select Plan</button>
    `;
    card.querySelector("button").addEventListener("click", () => openCheckout(q));
    grid.appendChild(card);
  });

  document.getElementById("results-section").classList.remove("hidden");
  document.getElementById("checkout-section").classList.add("hidden");
  document.getElementById("confirmation-section").classList.add("hidden");
}

function openCheckout(quote) {
  selectedQuote = quote;
  document.getElementById("selected-plan-summary").textContent =
    `${quote.provider_name} (${currentTier.toUpperCase()}) — €${quote.monthly_price.toFixed(2)}/month`;
  document.getElementById("checkout-section").classList.remove("hidden");
}

async function submitBooking() {
  const email = document.getElementById("customer-email").value.trim();
  if (!email || !selectedQuote) return;

  const token = localStorage.getItem("auth_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}/api/orders`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      provider_id: selectedQuote.provider_id,
      provider_name: selectedQuote.provider_name,
      monthly_price: selectedQuote.monthly_price,
      customer_email: email,
      tier: currentTier,
    }),
  });

  const order = await res.json();
  document.getElementById("order-id").textContent = order.order_id;
  document.getElementById("order-status").textContent = order.status;
  document.getElementById("checkout-section").classList.add("hidden");
  document.getElementById("confirmation-section").classList.remove("hidden");
}

document.getElementById("compare-btn").addEventListener("click", fetchQuotes);
document.getElementById("confirm-booking-btn").addEventListener("click", submitBooking);
syncAuthBadge();
