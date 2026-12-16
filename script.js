const LOCATION_KEY = "gharcare.location";
const locationTrigger = document.querySelector("#location-trigger");
const locationDialog = document.querySelector("#location-dialog");
const locationOutput = document.querySelector("#header-location");
const citySelect = document.querySelector("#city-select");
const addressInput = document.querySelector("#address-input");
const locationError = document.querySelector("#location-error");
const searchForm = document.querySelector("#service-search");
const searchInput = document.querySelector("#service-query");
const clearSearchButton = document.querySelector("#clear-search");
const accountMenu = document.querySelector("#account-menu");
const loginDialog = document.querySelector("#login-dialog");
const userKey = "gharcare.user";
let loginStep = "phone";

function openDialog(dialog) {
  dialog.hidden = false;
  document.body.classList.add("dialog-open");
  dialog.querySelector("button, input, select")?.focus();
}

function closeDialog(dialog) {
  dialog.hidden = true;
  document.body.classList.remove("dialog-open");
}

function setLocation(value) {
  const cleanValue = value.trim();
  if (!cleanValue) {
    locationError.textContent = "Enter an area, pincode or address to continue.";
    addressInput.focus();
    return;
  }
  locationOutput.textContent = cleanValue;
  localStorage.setItem(LOCATION_KEY, cleanValue);
  closeDialog(locationDialog);
  locationTrigger.focus();
}

const savedLocation = localStorage.getItem(LOCATION_KEY);
if (savedLocation) locationOutput.textContent = savedLocation;

locationTrigger.addEventListener("click", () => {
  locationError.textContent = "";
  addressInput.value = "";
  openDialog(locationDialog);
});
document.querySelector("#account-trigger").addEventListener("click", () => {
  const user = JSON.parse(localStorage.getItem(userKey) || "null");
  if (user) {
    accountMenu.hidden = !accountMenu.hidden;
    document.querySelector("#account-trigger").setAttribute("aria-expanded", String(!accountMenu.hidden));
    return;
  }
  loginStep = "phone";
  document.querySelector("#otp-field").hidden = true;
  document.querySelector("#login-phone").disabled = false;
  document.querySelector("#login-description").textContent = "Enter your mobile number to continue.";
  document.querySelector("#login-continue").textContent = "Continue";
  document.querySelector("#login-error").textContent = "";
  openDialog(loginDialog);
});
document.querySelector("#login-continue").addEventListener("click", () => {
  const phone = document.querySelector("#login-phone").value.trim();
  const error = document.querySelector("#login-error");
  if (loginStep === "phone") {
    if (!/^[6-9]\d{9}$/.test(phone)) {
      error.textContent = "Enter a valid 10-digit Indian mobile number.";
      return;
    }
    loginStep = "otp";
    document.querySelector("#otp-field").hidden = false;
    document.querySelector("#login-phone").disabled = true;
    document.querySelector("#login-description").textContent = `A demo verification code is ready for +91 ${phone}.`;
    document.querySelector("#login-continue").textContent = "Verify & sign in";
    document.querySelector("#login-otp").focus();
    return;
  }
  const otp = document.querySelector("#login-otp").value.trim();
  if (!/^\d{6}$/.test(otp)) {
    error.textContent = "Enter six digits to finish demo sign-in.";
    return;
  }
  const user = { phone, name: `Member ${phone.slice(-4)}` };
  localStorage.setItem(userKey, JSON.stringify(user));
  updateAccount(user);
  closeDialog(loginDialog);
});
function updateAccount(user) {
  document.querySelector("#account-label").textContent = user ? user.name : "Account";
  document.querySelector("#account-welcome").textContent = user ? `Hello, ${user.name}` : "Welcome to GharCare";
  document.querySelector("#account-signout").hidden = !user;
}
updateAccount(JSON.parse(localStorage.getItem(userKey) || "null"));
document.querySelector("#account-signout").addEventListener("click", () => {
  localStorage.removeItem(userKey);
  accountMenu.hidden = true;
  document.querySelector("#account-trigger").setAttribute("aria-expanded", "false");
  updateAccount(null);
});
document.querySelector("#saved-addresses").addEventListener("click", () => {
  document.querySelector("#saved-address-value").textContent = localStorage.getItem(LOCATION_KEY) || "Manipal, Karnataka";
  accountMenu.hidden = true;
  openDialog(document.querySelector("#addresses-dialog"));
});
document.querySelector("#save-location").addEventListener("click", () => {
  const area = addressInput.value.trim();
  setLocation(area ? `${area}, ${citySelect.value}` : citySelect.value);
});
document.querySelector("#current-location").addEventListener("click", () => {
  locationError.textContent = "";
  if (!navigator.geolocation) {
    locationError.textContent = "Location access is not available in this browser.";
    return;
  }
  locationError.textContent = "Requesting your location…";
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => setLocation(`Nearby (${coords.latitude.toFixed(3)}, ${coords.longitude.toFixed(3)})`),
    (error) => {
      locationError.textContent = error.code === error.PERMISSION_DENIED
        ? "Location permission was denied. Choose a city or enter your area instead."
        : "We couldn't determine your location. Please enter it manually.";
    },
    { timeout: 10000, maximumAge: 60000 }
  );
});
document.querySelectorAll("[data-close-dialog]").forEach((button) => {
  button.addEventListener("click", () => closeDialog(button.closest(".modal-backdrop")));
});
locationDialog.addEventListener("click", (event) => {
  if (event.target === locationDialog) closeDialog(locationDialog);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") document.querySelectorAll(".modal-backdrop:not([hidden])").forEach(closeDialog);
});

const searchHints = [
  'Search "AC foam-jet service"',
  'Search "full home deep clean"',
  'Search "salon packages"',
  'Search "electrician near me"'
];
let hintIndex = 0;
const hintTimer = window.setInterval(() => {
  if (document.activeElement !== searchInput && !searchInput.value) {
    hintIndex = (hintIndex + 1) % searchHints.length;
    searchInput.placeholder = searchHints[hintIndex];
  }
}, 3200);
searchInput.addEventListener("input", () => {
  clearSearchButton.hidden = !searchInput.value;
  document.dispatchEvent(new CustomEvent("gharcare:search", { detail: searchInput.value.trim() }));
});
clearSearchButton.addEventListener("click", () => {
  searchInput.value = "";
  searchInput.dispatchEvent(new Event("input", { bubbles: true }));
  searchInput.focus();
});
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  document.querySelector("#services")?.scrollIntoView({ behavior: "smooth" });
});

document.querySelectorAll("[data-search-tag]").forEach((tag) => {
  tag.addEventListener("click", () => {
    searchInput.value = tag.dataset.searchTag;
    searchInput.dispatchEvent(new Event("input", { bubbles: true }));
    document.querySelector("#services").scrollIntoView({ behavior: "smooth" });
  });
});
document.querySelectorAll("[data-home-size]").forEach((option) => {
  option.addEventListener("click", () => {
    document.querySelectorAll("[data-home-size]").forEach((item) => item.classList.remove("is-selected"));
    option.classList.add("is-selected");
    document.dispatchEvent(new CustomEvent("gharcare:home-size", { detail: option.dataset.homeSize }));
  });
});
document.querySelectorAll("[data-speed]").forEach((option) => {
  option.addEventListener("click", () => {
    document.querySelectorAll("[data-speed]").forEach((item) => item.classList.remove("is-selected"));
    option.classList.add("is-selected");
    document.dispatchEvent(new CustomEvent("gharcare:speed", { detail: option.dataset.speed }));
  });
});

const categoryButtons = [...document.querySelectorAll(".category-link")];
const mobileCategoryScroller = document.querySelector("#mobile-category-scroller");
categoryButtons.forEach((button) => {
  const pill = document.createElement("button");
  pill.type = "button";
  pill.className = "category-pill" + (button.classList.contains("is-active") ? " is-active" : "");
  pill.dataset.category = button.dataset.category;
  pill.textContent = button.textContent.trim().replace(/^[^\w]+/, "");
  mobileCategoryScroller.append(pill);
});
document.querySelectorAll(".category-link, .category-pill").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".category-link, .category-pill").forEach((item) => {
      item.classList.toggle("is-active", item.dataset.category === button.dataset.category);
    });
    document.dispatchEvent(new CustomEvent("gharcare:category", { detail: button.dataset.category }));
  });
});

const services = [
  { id: "salon-facial", title: "Glow & Go facial ritual", category: "salon-women", rating: 4.86, reviews: 1240, duration: 75, price: 1199, mrp: 1599, icon: "✿", tint: "rose", express: false, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Skin analysis & cleanse", "Brightening facial with steam", "Face massage and finishing care"] },
  { id: "salon-wax", title: "Full arms, legs & underarms wax", category: "salon-women", rating: 4.82, reviews: 980, duration: 90, price: 899, mrp: 1299, icon: "❋", tint: "rose", express: true, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Sensitive-skin wax", "Pre & post-wax care", "Disposable hygiene kit"] },
  { id: "salon-mani", title: "Classic manicure & pedicure", category: "salon-women", rating: 4.88, reviews: 745, duration: 80, price: 799, mrp: 1099, icon: "◌", tint: "rose", express: true, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Nail shaping & cuticle care", "Soak, scrub and massage", "Polish of your choice"] },
  { id: "mens-cut", title: "Precision haircut & beard style", category: "mens-grooming", rating: 4.84, reviews: 1640, duration: 55, price: 549, mrp: 749, icon: "✂", tint: "sand", express: true, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Consultation with your stylist", "Haircut and beard sculpt", "Hot towel finish"] },
  { id: "mens-massage", title: "Deep tissue massage at home", category: "mens-grooming", rating: 4.91, reviews: 620, duration: 60, price: 1299, mrp: 1699, icon: "◈", tint: "sand", express: false, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["60-minute therapist-led session", "Premium massage oil", "Fresh linens and hygiene kit"] },
  { id: "ac-foam", title: "AC foam-jet service", category: "appliance", rating: 4.87, reviews: 2180, duration: 70, price: 699, mrp: 999, icon: "❄", tint: "blue", express: true, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Indoor unit filter deep-clean", "Foam-jet coil wash", "Cooling & drainage check"] },
  { id: "ac-repair", title: "AC diagnosis & repair visit", category: "appliance", rating: 4.79, reviews: 1350, duration: 60, price: 249, mrp: 399, icon: "⌁", tint: "blue", express: true, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Complete system diagnosis", "Transparent repair estimate", "30-day repair warranty"] },
  { id: "fridge-service", title: "Refrigerator check-up & care", category: "appliance", rating: 4.83, reviews: 540, duration: 60, price: 299, mrp: 449, icon: "▯", tint: "blue", express: false, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Temperature and seal check", "Coil and drain inspection", "Written service report"] },
  { id: "home-deepclean", title: "Full home deep clean · 2 BHK", category: "cleaning", rating: 4.89, reviews: 2860, duration: 240, price: 2899, mrp: 3699, icon: "✧", tint: "green", express: false, homeSizes: ["2 BHK", "3 BHK", "Villa"], included: ["Kitchen, bathrooms & bedrooms", "Doors, fans and reachable fixtures", "Plant-based cleaning supplies"] },
  { id: "kitchen-clean", title: "Kitchen deep clean", category: "cleaning", rating: 4.85, reviews: 1740, duration: 120, price: 999, mrp: 1399, icon: "♨", tint: "green", express: true, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Chimney exterior & cabinet fronts", "Tiles, sink and countertop", "Degreasing of high-touch surfaces"] },
  { id: "bathroom-clean", title: "Bathroom descaling & refresh", category: "cleaning", rating: 4.81, reviews: 1120, duration: 70, price: 499, mrp: 699, icon: "◉", tint: "green", express: true, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Hard-water stain treatment", "Sanitaryware & tile scrub", "Finishing disinfectant wipe"] },
  { id: "electrician", title: "Electrician visit & fixes", category: "repairs", rating: 4.78, reviews: 1960, duration: 45, price: 199, mrp: 299, icon: "ϟ", tint: "amber", express: true, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Switch and socket inspection", "Minor fixes included", "Parts quoted before replacement"] },
  { id: "plumber", title: "Plumbing check & quick fixes", category: "repairs", rating: 4.80, reviews: 1420, duration: 50, price: 199, mrp: 299, icon: "⌁", tint: "amber", express: true, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Leak and pressure diagnosis", "Minor plumbing fixes", "Clear quote for extra parts"] },
  { id: "sofa-clean", title: "Sofa shampoo & refresh", category: "cleaning", rating: 4.84, reviews: 860, duration: 100, price: 899, mrp: 1199, icon: "▰", tint: "green", express: false, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Vacuum and fabric assessment", "Low-moisture shampoo treatment", "Deodorize and quick-dry finish"] },
  { id: "carpentry", title: "Carpenter visit & small repairs", category: "repairs", rating: 4.76, reviews: 790, duration: 45, price: 199, mrp: 299, icon: "⌑", tint: "amber", express: false, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Door and cabinet inspection", "Minor alignment adjustments", "Hardware quoted separately"] }
  ,{ id: "wall-paint", title: "Accent wall painting", category: "painting", rating: 4.82, reviews: 410, duration: 180, price: 1499, mrp: 1999, icon: "▤", tint: "amber", express: false, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Color consultation", "Surface prep and masking", "Low-VOC paint application"] }
  ,{ id: "wall-drill", title: "Wall drilling & picture hanging", category: "painting", rating: 4.79, reviews: 335, duration: 40, price: 249, mrp: 349, icon: "⊙", tint: "amber", express: true, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Wall-type assessment", "Up to 3 standard drill points", "Dust-minimizing setup"] }
  ,{ id: "ro-service", title: "RO water purifier service", category: "water", rating: 4.83, reviews: 970, duration: 60, price: 299, mrp: 449, icon: "◉", tint: "blue", express: true, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Filter health check", "TDS and flow test", "Service report and quote"] }
  ,{ id: "ro-install", title: "Water purifier installation", category: "water", rating: 4.80, reviews: 284, duration: 75, price: 499, mrp: 699, icon: "♒", tint: "blue", express: false, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Mounting and plumbing setup", "Leak and TDS test", "Customer handover"] }
  ,{ id: "smart-lock", title: "Smart door lock installation", category: "smart-home", rating: 4.88, reviews: 193, duration: 90, price: 999, mrp: 1399, icon: "⌂", tint: "green", express: false, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Door compatibility check", "Lock fitting and setup", "PIN and app walkthrough"] }
  ,{ id: "cctv-install", title: "Wi-Fi camera setup", category: "smart-home", rating: 4.77, reviews: 162, duration: 75, price: 699, mrp: 999, icon: "◉", tint: "green", express: true, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Camera positioning consult", "Network and app pairing", "Privacy settings walkthrough"] }
  ,{ id: "pest-general", title: "General pest control · 2 BHK", category: "pest", rating: 4.81, reviews: 1040, duration: 90, price: 899, mrp: 1199, icon: "✳", tint: "green", express: true, homeSizes: ["2 BHK", "3 BHK", "Villa"], included: ["Targeted gel treatment", "Kitchen and bathroom focus", "Low-odor products"] }
  ,{ id: "pest-termite", title: "Termite inspection & treatment", category: "pest", rating: 4.78, reviews: 276, duration: 120, price: 1799, mrp: 2299, icon: "✳", tint: "amber", express: false, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Moisture and activity check", "Targeted treatment plan", "Follow-up guidance"] }
  ,{ id: "salon-hair", title: "Nourishing hair spa", category: "salon-women", rating: 4.87, reviews: 612, duration: 65, price: 699, mrp: 949, icon: "❋", tint: "rose", express: true, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Scalp and hair consultation", "Nourishing mask and massage", "Warm towel finish"] }
  ,{ id: "mens-facial", title: "Men's clean-up & face care", category: "mens-grooming", rating: 4.83, reviews: 483, duration: 50, price: 599, mrp: 799, icon: "◌", tint: "sand", express: true, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Cleanse and exfoliation", "Steam and blackhead care", "Soothing face mask"] }
  ,{ id: "washer-service", title: "Washing machine check-up", category: "appliance", rating: 4.80, reviews: 421, duration: 60, price: 249, mrp: 399, icon: "◉", tint: "blue", express: false, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Cycle and drainage check", "Hose and filter inspection", "Repair estimate if needed"] }
  ,{ id: "home-clean-1", title: "Full home deep clean · 1 BHK", category: "cleaning", rating: 4.89, reviews: 2860, duration: 180, price: 1999, mrp: 2699, icon: "✧", tint: "green", express: false, homeSizes: ["1 BHK"], included: ["Kitchen, bathrooms & bedroom", "Doors, fans and reachable fixtures", "Plant-based cleaning supplies"] }
  ,{ id: "home-clean-3", title: "Full home deep clean · 3 BHK", category: "cleaning", rating: 4.89, reviews: 2860, duration: 300, price: 3699, mrp: 4699, icon: "✧", tint: "green", express: false, homeSizes: ["3 BHK", "Villa"], included: ["Kitchen, bathrooms & bedrooms", "Doors, fans and reachable fixtures", "Plant-based cleaning supplies"] }
  ,{ id: "sofa-clean-5", title: "Sofa shampoo · 5-seater", category: "cleaning", rating: 4.84, reviews: 860, duration: 120, price: 1199, mrp: 1599, icon: "▰", tint: "green", express: false, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Vacuum and fabric assessment", "Low-moisture shampoo treatment", "Deodorize and quick-dry finish"] }
  ,{ id: "plumbing-drain", title: "Drain unclogging visit", category: "repairs", rating: 4.77, reviews: 609, duration: 40, price: 249, mrp: 349, icon: "⌁", tint: "blue", express: true, homeSizes: ["1 BHK", "2 BHK", "3 BHK", "Villa"], included: ["Blockage diagnosis", "Standard drain clearing", "Flow check and care tips"] }
];

const serviceAddons = {
  appliance: [
    { id: "gas-topup", title: "AC gas top-up", description: "Gas level check and top-up if needed", price: 799 },
    { id: "anti-rust", title: "Anti-rust coating", description: "Protective coat for the outdoor unit", price: 399 }
  ],
  cleaning: [
    { id: "stain-removal", title: "Deep stain removal", description: "Target stubborn spots on selected surfaces", price: 299 },
    { id: "fridge-clean", title: "Inside-fridge refresh", description: "Shelves and interior cleaned by hand", price: 249 }
  ],
  "salon-women": [
    { id: "head-massage", title: "Relaxing head massage", description: "An extra 15-minute unwind", price: 199 },
    { id: "hand-mask", title: "Nourishing hand mask", description: "Hydrating finish for hands", price: 149 }
  ],
  "mens-grooming": [
    { id: "head-massage", title: "Relaxing head massage", description: "An extra 15-minute unwind", price: 199 },
    { id: "face-mask", title: "Cooling face mask", description: "A soothing post-grooming finish", price: 149 }
  ],
  repairs: [
    { id: "safety-check", title: "Home safety check", description: "Quick check of nearby fittings", price: 149 },
    { id: "priority-parts", title: "Priority parts sourcing", description: "Sourcing assistance for common parts", price: 99 }
  ],
  painting: [{ id: "sample-pots", title: "Two paint sample pots", description: "Try your selected shades at home", price: 199 }],
  water: [{ id: "filter-sanitise", title: "Tank sanitisation", description: "Sanitise the purifier storage tank", price: 249 }],
  "smart-home": [{ id: "device-pairing", title: "Add one device pairing", description: "Connect another compatible device", price: 199 }],
  pest: [{ id: "followup-visit", title: "Follow-up visit", description: "One scheduled follow-up inspection", price: 299 }]
};

const categoryNames = {
  "salon-women": "Salon & Spa for Women", "mens-grooming": "Men's Grooming & Massage",
  appliance: "AC & Appliance Care", cleaning: "Deep Home & Kitchen Cleaning",
  repairs: "Electrician, Plumber & Carpentry", painting: "Painting & Wall Makeover",
  water: "RO & Water Purifier Care", "smart-home": "Smart Home & Security Locks", pest: "Pest Control & Disinfection"
};
const rupees = (amount) => `₹${amount.toLocaleString("en-IN")}`;
const serviceGrid = document.querySelector("#service-grid");
const trendingTrack = document.querySelector("#trending-track");
let activeCategory = "all";
let activeSearch = "";
let selectedHomeSize = "1 BHK";
const CART_KEY = "gharcare.cart";
const MEMBERSHIP_KEY = "gharcare.membership";
const COUPON_KEY = "gharcare.coupon";
function loadCart() {
  const saved = localStorage.getItem(CART_KEY);
  if (!saved) return new Map();
  try {
    const records = JSON.parse(saved);
    if (!Array.isArray(records)) throw new TypeError("Saved cart is not a list.");
    const restored = new Map();
    records.forEach(([id, line]) => {
      const service = services.find((item) => item.id === id);
      if (!service || !Number.isInteger(line?.quantity) || line.quantity < 1 || line.quantity > 99) return;
      const allowedAddons = new Set((serviceAddons[service.category] || []).map((addon) => addon.id));
      const addons = Object.fromEntries(Object.entries(line.addons || {}).filter(([addonId, enabled]) => allowedAddons.has(addonId) && enabled === true));
      restored.set(id, { quantity: line.quantity, addons });
    });
    return restored;
  } catch (error) {
    console.warn("GharCare could not restore the saved cart; starting with an empty bag.", error);
    return new Map();
  }
}
const cart = loadCart();
let membershipEnabled = localStorage.getItem(MEMBERSHIP_KEY) === "true";
document.querySelector("#membership-toggle").checked = membershipEnabled;
let couponCode = ["GHARCARE100", "WELCOME15"].includes(localStorage.getItem(COUPON_KEY)) ? localStorage.getItem(COUPON_KEY) : "";
let serviceSort = "recommended";
let expressOnly = false;

function renderServiceCard(service, compact = false) {
  return `<article class="service-card${compact ? " trending-card" : ""}" data-service-id="${service.id}">
    <div class="service-visual visual-${service.tint}"><span class="service-illustration" aria-hidden="true">${service.icon}</span><span class="visual-caption">${categoryNames[service.category]}</span>${service.express ? '<span class="express-badge">⚡ 90 min</span>' : ""}</div>
    <div class="service-card-body">
      <div class="rating-line"><span>★ ${service.rating}</span><small>(${service.reviews.toLocaleString("en-IN")} reviews)</small></div>
      <h4>${service.title}</h4>
      <p class="service-meta">${service.duration} min <span>·</span> At your home</p>
      <div class="price-row"><strong>${rupees(service.price)}</strong><del>${rupees(service.mrp)}</del><span class="save-badge">Save ${Math.round((1 - service.price / service.mrp) * 100)}%</span></div>
      <ul class="inclusions">${service.included.slice(0, 3).map((item) => `<li>${item}</li>`).join("")}</ul>
      <div class="card-actions"><button type="button" class="details-button" data-details="${service.id}">View Process & Details</button>${renderSelectControl(service.id)}</div>
    </div>
  </article>`;
}

function renderSelectControl(serviceId) {
  const quantity = cart.get(serviceId)?.quantity || 0;
  return quantity
    ? `<div class="quantity-control"><button type="button" aria-label="Remove one" data-quantity="${serviceId}" data-delta="-1">−</button><span>${quantity}</span><button type="button" aria-label="Add one" data-quantity="${serviceId}" data-delta="1">+</button></div>`
    : `<button type="button" class="select-button" data-select="${serviceId}">+ Select</button>`;
}

function renderInitialCatalog() {
  renderFilteredServices();
  trendingTrack.innerHTML = services.slice(0, 6).map((service) => renderServiceCard(service, true)).join("");
}
function renderFilteredServices() {
  const matching = services.filter((service) => {
    const categoryMatch = activeCategory === "all" || service.category === activeCategory;
    const searchText = `${service.title} ${categoryNames[service.category]} ${service.included.join(" ")}`.toLowerCase();
    return categoryMatch && searchText.includes(activeSearch.toLowerCase()) && service.homeSizes.includes(selectedHomeSize) && (!expressOnly || service.express);
  });
  const sorted = [...matching];
  if (serviceSort === "price-low") sorted.sort((a, b) => a.price - b.price);
  if (serviceSort === "price-high") sorted.sort((a, b) => b.price - a.price);
  if (serviceSort === "rating") sorted.sort((a, b) => b.rating - a.rating);
  serviceGrid.innerHTML = sorted.map((service) => renderServiceCard(service)).join("");
  document.querySelector("#results-count").textContent = `${matching.length} ${matching.length === 1 ? "service" : "services"}`;
  document.querySelector("#empty-state").hidden = matching.length > 0;
  serviceGrid.hidden = matching.length === 0;
}
renderInitialCatalog();
document.querySelector("#trend-prev").addEventListener("click", () => trendingTrack.scrollBy({ left: -250, behavior: "smooth" }));
document.querySelector("#trend-next").addEventListener("click", () => trendingTrack.scrollBy({ left: 250, behavior: "smooth" }));
document.addEventListener("gharcare:category", ({ detail }) => {
  activeCategory = detail;
  renderFilteredServices();
});
document.addEventListener("gharcare:search", ({ detail }) => {
  activeSearch = detail;
  renderFilteredServices();
});
document.addEventListener("gharcare:home-size", ({ detail }) => {
  selectedHomeSize = detail;
  renderFilteredServices();
});
document.querySelector("#sort-services").addEventListener("change", (event) => {
  serviceSort = event.target.value === "express" ? "recommended" : event.target.value;
  expressOnly = event.target.value === "express" || document.querySelector("#express-filter").getAttribute("aria-pressed") === "true";
  renderFilteredServices();
});
document.querySelector("#express-filter").addEventListener("click", (event) => {
  const button = event.currentTarget;
  const enabled = button.getAttribute("aria-pressed") !== "true";
  button.setAttribute("aria-pressed", String(enabled));
  if (!enabled && document.querySelector("#sort-services").value === "express") document.querySelector("#sort-services").value = "recommended";
  expressOnly = enabled || document.querySelector("#sort-services").value === "express";
  renderFilteredServices();
});
document.querySelector("#reset-filters").addEventListener("click", () => {
  activeCategory = "all";
  activeSearch = "";
  serviceSort = "recommended";
  expressOnly = false;
  searchInput.value = "";
  searchInput.dispatchEvent(new Event("input", { bubbles: true }));
  document.querySelector("#sort-services").value = "recommended";
  document.querySelector("#express-filter").setAttribute("aria-pressed", "false");
  document.querySelectorAll(".category-link, .category-pill").forEach((item) => item.classList.toggle("is-active", item.dataset.category === "all"));
  renderFilteredServices();
});
function updateBookingSummary() {
  const entries = [...cart.entries()];
  const count = entries.reduce((sum, [, line]) => sum + line.quantity, 0);
  const totals = calculateTotals();
  document.querySelector("#bag-count").textContent = count;
  document.querySelector("#summary-item-count").textContent = count ? `${count} service${count === 1 ? "" : "s"} selected` : "Nothing selected yet";
  document.querySelector("#summary-empty").hidden = count > 0;
  document.querySelector("#summary-items").innerHTML = entries.map(([id, line]) => {
    const service = services.find((item) => item.id === id);
    return `<div class="mini-line"><span>${service.title} <b>× ${line.quantity}</b></span><strong>${rupees(serviceLineTotal(id, line))}</strong></div>`;
  }).join("");
  document.querySelector("#summary-discounts").innerHTML = `${totals.memberSavings ? `<span><b>GharCare Plus savings</b><strong>−${rupees(totals.memberSavings)}</strong></span>` : ""}${totals.membershipFee ? `<span><b>Plus · 3 months</b><strong>${rupees(totals.membershipFee)}</strong></span>` : ""}`;
  document.querySelector("#mini-total").textContent = rupees(totals.grandTotal);
  document.querySelector("#summary-continue").disabled = count === 0;
  document.querySelector("#summary-bill-rows").innerHTML = `
    <div class="summary-bill-row"><span>Subtotal</span><strong>${rupees(totals.subtotal)}</strong></div>
    ${totals.packageSavings ? `<div class="summary-bill-row discount"><span>You saved on packages</span><strong>−${rupees(totals.packageSavings)}</strong></div>` : ""}
    ${totals.memberSavings ? `<div class="summary-bill-row discount"><span>GharCare Plus discount</span><strong>−${rupees(totals.memberSavings)}</strong></div>` : ""}
    <div class="summary-bill-row"><span>Safety & hygiene kit</span><strong>${rupees(totals.safetyFee)}</strong></div>
    <div class="summary-bill-row"><span>Visitation fee</span><strong>${totals.visitationFee ? rupees(totals.visitationFee) : "Free"}</strong></div>
    ${totals.couponDiscount ? `<div class="summary-bill-row discount"><span>Coupon discount</span><strong>−${rupees(totals.couponDiscount)}</strong></div>` : ""}`;
  localStorage.setItem(CART_KEY, JSON.stringify([...cart.entries()]));
  localStorage.setItem(MEMBERSHIP_KEY, String(membershipEnabled));
  localStorage.setItem(COUPON_KEY, couponCode);
  renderBagDrawer(entries, count, totals);
}
function calculateTotals() {
  const entries = [...cart.entries()];
  const subtotal = entries.reduce((sum, [id, line]) => sum + serviceLineTotal(id, line), 0);
  const serviceBase = entries.reduce((sum, [id, line]) => sum + services.find((service) => service.id === id).price * line.quantity, 0);
  const memberSavings = membershipEnabled ? Math.round(serviceBase * 0.15) : 0;
  const membershipFee = membershipEnabled ? 199 : 0;
  const visitationFee = subtotal === 0 || subtotal >= 699 || membershipEnabled ? 0 : 49;
  const safetyFee = subtotal > 0 ? 49 : 0;
  const couponDiscount = couponCode === "GHARCARE100" && subtotal >= 799 ? 100 : couponCode === "WELCOME15" ? Math.round(subtotal * 0.15) : 0;
  const packageSavings = entries.reduce((sum, [id, line]) => {
    const service = services.find((item) => item.id === id);
    return sum + (service.mrp - service.price) * line.quantity;
  }, 0);
  const grandTotal = Math.max(0, subtotal - memberSavings - couponDiscount + membershipFee + visitationFee + safetyFee);
  return { subtotal, memberSavings, membershipFee, visitationFee, safetyFee, couponDiscount, packageSavings, grandTotal };
}
function renderBagDrawer(entries, count, totals) {
  document.querySelector("#drawer-count").textContent = count;
  document.querySelector("#drawer-empty").hidden = count > 0;
  document.querySelector("#drawer-items").innerHTML = entries.map(([id, line]) => {
    const service = services.find((item) => item.id === id);
    const addons = serviceAddons[service.category] || [];
    return `<article class="drawer-item">
      <div class="drawer-item-top"><strong>${service.title}</strong><b>${rupees(serviceLineTotal(id, line))}</b></div>
      <p class="drawer-item-meta">${service.duration} min · ${categoryNames[service.category]}</p>
      ${addons.filter((addon) => line.addons?.[addon.id]).map((addon) => `<div class="drawer-addon"><span>+ ${addon.title}</span><span>${rupees(addon.price * line.quantity)}</span></div>`).join("")}
      <div class="drawer-item-bottom"><div class="quantity-control"><button type="button" aria-label="Remove one ${service.title}" data-quantity="${id}" data-delta="-1">−</button><span>${line.quantity}</span><button type="button" aria-label="Add one ${service.title}" data-quantity="${id}" data-delta="1">+</button></div><button type="button" data-remove="${id}">Remove</button></div>
    </article>`;
  }).join("");
  const visitationMessage = document.querySelector("#visitation-message");
  if (membershipEnabled) {
    visitationMessage.textContent = "GharCare Plus has waived your visitation fee";
    document.querySelector("#visitation-amount").textContent = "Waived";
  } else if (totals.visitationFee === 0 && count) {
    visitationMessage.textContent = "You've unlocked free visitation";
    document.querySelector("#visitation-amount").textContent = "Unlocked";
  } else {
    visitationMessage.textContent = "Add services worth ₹699 for free visitation";
    document.querySelector("#visitation-amount").textContent = `${rupees(Math.min(totals.subtotal, 699))} / ₹699`;
  }
  document.querySelector("#visitation-fill").style.width = `${membershipEnabled ? 100 : Math.min(100, (totals.subtotal / 699) * 100)}%`;
  document.querySelector("#drawer-bill-rows").innerHTML = `
    <div class="bill-row"><span>Subtotal</span><strong>${rupees(totals.subtotal)}</strong></div>
    ${totals.memberSavings ? `<div class="bill-row discount"><span>GharCare Plus discount</span><strong>−${rupees(totals.memberSavings)}</strong></div>` : ""}
    ${totals.membershipFee ? `<div class="bill-row"><span>GharCare Plus · 3 months</span><strong>${rupees(totals.membershipFee)}</strong></div>` : ""}
    <div class="bill-row"><span>Safety & hygiene kit</span><strong>${rupees(totals.safetyFee)}</strong></div>
    <div class="bill-row"><span>Visitation fee</span><strong>${totals.visitationFee ? rupees(totals.visitationFee) : "Free"}</strong></div>
    ${totals.couponDiscount ? `<div class="bill-row discount"><span>Coupon · ${couponCode}</span><strong>−${rupees(totals.couponDiscount)}</strong></div>` : ""}`;
  document.querySelector("#drawer-total").textContent = rupees(totals.grandTotal);
  document.querySelector("#checkout-button").disabled = count === 0;
}
function serviceLineTotal(serviceId, line) {
  const service = services.find((item) => item.id === serviceId);
  const addonTotal = (serviceAddons[service.category] || []).reduce((sum, addon) => sum + (line.addons?.[addon.id] ? addon.price : 0), 0);
  return (service.price + addonTotal) * line.quantity;
}
function setServiceQuantity(serviceId, delta = 1) {
  const quantity = (cart.get(serviceId)?.quantity || 0) + delta;
  if (quantity <= 0) cart.delete(serviceId);
  else cart.set(serviceId, { ...cart.get(serviceId), quantity, addons: cart.get(serviceId)?.addons || {} });
  renderFilteredServices();
  trendingTrack.innerHTML = services.slice(0, 6).map((service) => renderServiceCard(service, true)).join("");
  updateBookingSummary();
}
document.addEventListener("click", (event) => {
  const select = event.target.closest("[data-select]");
  const change = event.target.closest("[data-quantity]");
  const details = event.target.closest("[data-details]");
  const remove = event.target.closest("[data-remove]");
  if (select) setServiceQuantity(select.dataset.select, 1);
  if (change) setServiceQuantity(change.dataset.quantity, Number(change.dataset.delta));
  if (details) showServiceDetails(details.dataset.details);
  if (remove) setServiceQuantity(remove.dataset.remove, -(cart.get(remove.dataset.remove)?.quantity || 0));
});
let activeDetailService = null;
function showServiceDetails(serviceId) {
  const service = services.find((item) => item.id === serviceId);
  if (!service) return;
  activeDetailService = service;
  document.querySelector("#detail-category").textContent = categoryNames[service.category];
  document.querySelector("#detail-title").textContent = service.title;
  document.querySelector("#detail-rating").textContent = `★ ${service.rating} · ${service.reviews.toLocaleString("en-IN")} ratings · ${service.duration} minutes`;
  document.querySelector("#detail-intro").textContent = `A thoughtful, professional ${categoryNames[service.category].toLowerCase()} service, tailored to your home. Here's what to expect from your ${service.duration}-minute visit.`;
  document.querySelector("#detail-process").innerHTML = ["Your specialist arrives and confirms your service needs.", ...service.included, "A final quality check and care tips before they leave."].map((step) => `<li>${step}</li>`).join("");
  const equipment = service.category === "appliance" ? ["Electrical safety tester", "Manufacturer-grade tools", "Protective floor cover"]
    : service.category === "cleaning" ? ["HEPA-filter vacuum", "Plant-based cleaners", "Color-coded cloths"]
      : service.category.includes("salon") || service.category === "mens-grooming" ? ["Sanitized professional kit", "Fresh disposable linens", "Skin-safe products"]
        : ["Professional-grade toolkit", "Protective shoe covers", "Safety & hygiene kit"];
  document.querySelector("#detail-equipment").innerHTML = equipment.map((item) => `<span>${item}</span>`).join("");
  const line = cart.get(service.id);
  document.querySelector("#detail-addons").innerHTML = (serviceAddons[service.category] || []).map((addon) => `
    <label class="addon-option">
      <input type="checkbox" data-addon="${addon.id}" ${line?.addons?.[addon.id] ? "checked" : ""}>
      <span>${addon.title}<small>${addon.description}</small></span><strong>+${rupees(addon.price)}</strong>
    </label>`).join("") || '<p class="dialog-intro">No add-ons are available for this package.</p>';
  document.querySelector("#detail-review").textContent = `“The professional was on time, explained each step, and left everything feeling fresh. Would book again.”`;
  document.querySelector("#detail-price").textContent = rupees(serviceLineTotal(service.id, line || { quantity: 1, addons: {} }));
  openDialog(document.querySelector("#detail-dialog"));
}
document.querySelector("#detail-add").addEventListener("click", () => {
  if (!activeDetailService) return;
  setServiceQuantity(activeDetailService.id, 1);
  closeDialog(document.querySelector("#detail-dialog"));
});
document.querySelector("#detail-addons").addEventListener("change", (event) => {
  const checkbox = event.target.closest("[data-addon]");
  if (!checkbox || !activeDetailService) return;
  const existing = cart.get(activeDetailService.id) || { quantity: 1, addons: {} };
  existing.addons[checkbox.dataset.addon] = checkbox.checked;
  cart.set(activeDetailService.id, existing);
  setServiceQuantity(activeDetailService.id, 0);
  document.querySelector("#detail-price").textContent = rupees(serviceLineTotal(activeDetailService.id, cart.get(activeDetailService.id)));
});
document.querySelector("#membership-toggle").addEventListener("change", (event) => {
  membershipEnabled = event.target.checked;
  updateBookingSummary();
});
if (couponCode) {
  document.querySelector("#coupon-input").value = couponCode;
  document.querySelector("#coupon-message").textContent = `${couponCode} applied.`;
  document.querySelector("#coupon-message").classList.add("success-message");
}
const bagDrawer = document.querySelector("#bag-drawer");
function openBagDrawer() {
  bagDrawer.hidden = false;
  document.body.classList.add("dialog-open");
  document.querySelector(".drawer-close").focus();
}
function closeBagDrawer() {
  bagDrawer.hidden = true;
  document.body.classList.remove("dialog-open");
  document.querySelector("#bag-trigger").focus();
}
document.querySelector("#bag-trigger").addEventListener("click", openBagDrawer);
document.querySelector("#summary-continue").addEventListener("click", openBagDrawer);
document.querySelector(".drawer-close").addEventListener("click", closeBagDrawer);
bagDrawer.addEventListener("click", (event) => {
  if (event.target === bagDrawer) closeBagDrawer();
});
document.querySelector("#browse-services").addEventListener("click", () => {
  closeBagDrawer();
  document.querySelector("#services").scrollIntoView({ behavior: "smooth" });
});
document.querySelector("#apply-coupon").addEventListener("click", () => {
  const entered = document.querySelector("#coupon-input").value.trim().toUpperCase();
  const message = document.querySelector("#coupon-message");
  if (!entered) {
    message.textContent = "Enter a promo code first.";
    return;
  }
  if (entered !== "GHARCARE100" && entered !== "WELCOME15") {
    message.textContent = "That code isn't recognized. Check it and try again.";
    return;
  }
  const subtotal = calculateTotals().subtotal;
  if (entered === "GHARCARE100" && subtotal < 799) {
    message.textContent = `Add ${rupees(799 - subtotal)} more to use GHARCARE100.`;
    return;
  }
  if (subtotal === 0) {
    message.textContent = "Add a service before applying a code.";
    return;
  }
  couponCode = entered;
  document.querySelector("#coupon-input").value = entered;
  message.textContent = `${entered} applied — a little something off your total.`;
  message.classList.add("success-message");
  updateBookingSummary();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !bagDrawer.hidden) closeBagDrawer();
});
updateBookingSummary();

const checkoutDialog = document.querySelector("#checkout-dialog");
let selectedDate = "";
let selectedDateLabel = "";
let selectedSlot = "8:00 AM – 10:00 AM";
function renderAvailableDates() {
  const dateOptions = document.querySelector("#date-options");
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + index);
    const isoDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    return {
      date: isoDate,
      weekday: index === 0 ? "Today" : index === 1 ? "Tomorrow" : date.toLocaleDateString("en-IN", { weekday: "short" }),
      day: date.getDate(),
      month: date.toLocaleDateString("en-IN", { month: "short" })
    };
  });
  if (!selectedDate || !days.some((day) => day.date === selectedDate)) {
    selectedDate = days[0].date;
    selectedDateLabel = "Today";
  }
  dateOptions.innerHTML = days.map((day) => `<button type="button" class="date-option${day.date === selectedDate ? " is-selected" : ""}" data-date="${day.date}" data-date-label="${day.weekday}, ${day.day} ${day.month}"><span>${day.weekday}</span><strong>${day.day}</strong><span>${day.month}</span></button>`).join("");
}
function openCheckout() {
  if (!cart.size) return;
  document.querySelector("#checkout-form").hidden = false;
  document.querySelector("#checkout-success").hidden = true;
  document.querySelector("#checkout-error").textContent = "";
  document.querySelector("#booking-address").value = localStorage.getItem(LOCATION_KEY) || "";
  document.querySelector("#checkout-total").textContent = rupees(calculateTotals().grandTotal);
  renderAvailableDates();
  closeBagDrawer();
  openDialog(checkoutDialog);
}
document.querySelector("#checkout-button").addEventListener("click", openCheckout);
document.querySelector("#date-options").addEventListener("click", (event) => {
  const button = event.target.closest("[data-date]");
  if (!button) return;
  selectedDate = button.dataset.date;
  selectedDateLabel = button.dataset.dateLabel;
  document.querySelectorAll(".date-option").forEach((dateOption) => dateOption.classList.toggle("is-selected", dateOption === button));
});
document.querySelector("#slot-options").addEventListener("click", (event) => {
  const button = event.target.closest("[data-slot]");
  if (!button) return;
  selectedSlot = button.dataset.slot;
  document.querySelectorAll(".slot-option").forEach((slot) => slot.classList.toggle("is-selected", slot === button));
});
document.querySelector("#confirm-booking").addEventListener("click", () => {
  const address = document.querySelector("#booking-address").value.trim();
  const error = document.querySelector("#checkout-error");
  if (!selectedDate || !selectedSlot) {
    error.textContent = "Choose a date and arrival window.";
    return;
  }
  if (address.length < 6) {
    error.textContent = "Enter a complete service address.";
    document.querySelector("#booking-address").focus();
    return;
  }
  const total = calculateTotals();
  const booking = {
    id: `GC-${Date.now().toString().slice(-8)}`,
    createdAt: new Date().toISOString(),
    date: selectedDate,
    dateLabel: selectedDateLabel,
    slot: selectedSlot,
    address,
    landmark: document.querySelector("#booking-landmark").value.trim(),
    payment: document.querySelector('input[name="payment-method"]:checked').value,
    total: total.grandTotal,
    status: "Booking Confirmed",
    statusIndex: 0,
    arrivalOtp: String(Math.floor(1000 + Math.random() * 9000)),
    specialist: { name: "Aarav Mehta", role: "Verified home-care specialist", rating: 4.9, jobs: 860 },
    items: [...cart.entries()].map(([id, line]) => ({
      serviceId: id,
      title: services.find((service) => service.id === id).title,
      quantity: line.quantity,
      addons: Object.keys(line.addons || {}).filter((addonId) => line.addons[addonId])
    }))
  };
  const previousBookings = JSON.parse(localStorage.getItem("gharcare.bookings") || "[]");
  localStorage.setItem("gharcare.bookings", JSON.stringify([booking, ...previousBookings]));
  localStorage.setItem(LOCATION_KEY, address);
  locationOutput.textContent = address;
  document.querySelector("#saved-address-value").textContent = address;
  cart.clear();
  couponCode = "";
  localStorage.removeItem(COUPON_KEY);
  document.querySelector("#coupon-input").value = "";
  document.querySelector("#coupon-message").textContent = "";
  updateBookingSummary();
  renderBookings();
  document.querySelector("#checkout-form").hidden = true;
  document.querySelector("#checkout-success").hidden = false;
  document.querySelector("#booking-success-message").textContent = `Booking ${booking.id} is confirmed for ${booking.dateLabel} between ${booking.slot}. We'll see you at ${booking.address}.`;
  document.querySelector("#checkout-done").focus();
});
document.querySelector("#checkout-done").addEventListener("click", () => closeDialog(checkoutDialog));

const bookingStatuses = ["Booking Confirmed", "Specialist Assigned", "On the Way", "In Progress", "Completed"];
const bookingList = document.querySelector("#booking-list");
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}
function readBookings() {
  const saved = localStorage.getItem("gharcare.bookings");
  if (!saved) return [];
  try {
    const records = JSON.parse(saved);
    if (!Array.isArray(records)) throw new TypeError("Saved bookings are not a list.");
    return records.filter((booking) => booking && typeof booking.id === "string" && Array.isArray(booking.items));
  } catch (error) {
    console.warn("GharCare could not read saved bookings.", error);
    return [];
  }
}
function saveBookings(bookings) {
  localStorage.setItem("gharcare.bookings", JSON.stringify(bookings));
}
function getRescheduleDates() {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + index);
    const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const label = `${index === 0 ? "Today" : index === 1 ? "Tomorrow" : date.toLocaleDateString("en-IN", { weekday: "short" })}, ${date.getDate()} ${date.toLocaleDateString("en-IN", { month: "short" })}`;
    return { value, label };
  });
}
function renderBookings() {
  const bookings = readBookings();
  document.querySelector("#booking-count").textContent = `${bookings.length} ${bookings.length === 1 ? "booking" : "bookings"}`;
  document.querySelector("#bookings-empty").hidden = bookings.length > 0;
  bookingList.innerHTML = bookings.map((booking) => {
    const statusIndex = Number.isInteger(booking.statusIndex) ? Math.min(4, Math.max(0, booking.statusIndex)) : 0;
    const cancelled = booking.status === "Cancelled";
    const specialist = booking.specialist || { name: "Aarav Mehta", role: "Verified home-care specialist", rating: 4.9, jobs: 860 };
    const initials = specialist.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("");
    const items = booking.items.map((item) => `<li><span>${escapeHTML(item.title)} × ${item.quantity}</span><span>${(item.addons || []).length ? `${item.addons.length} add-on${item.addons.length === 1 ? "" : "s"}` : "Service"}</span></li>`).join("");
    const timeline = cancelled
      ? '<div class="booking-empty-timeline">This booking was cancelled. Choose another service whenever you are ready.</div>'
      : `<div class="timeline-wrap"><ol class="status-timeline">${bookingStatuses.map((status, index) => `<li class="timeline-step${index < statusIndex ? " is-done" : ""}${index === statusIndex ? " is-current" : ""}"><span class="timeline-dot">${index < statusIndex ? "✓" : index + 1}</span><span>${status}</span></li>`).join("")}</ol></div>`;
    const rescheduleDates = getRescheduleDates().map((date) => `<option value="${date.value}">${date.label}</option>`).join("");
    return `<article class="booking-card" data-booking-card="${escapeHTML(booking.id)}">
      <div class="booking-card-head"><div><h3>${items ? booking.items.map((item) => escapeHTML(item.title)).join(", ") : "Home service"}</h3><p class="booking-reference">Ref ${escapeHTML(booking.id)} · ${escapeHTML(booking.dateLabel || booking.date)}</p></div><span class="booking-status-pill${cancelled ? " cancelled" : ""}">${cancelled ? "Cancelled" : bookingStatuses[statusIndex]}</span></div>
      <div class="booking-detail-row"><span>◷ <b>${escapeHTML(booking.dateLabel || booking.date)} · ${escapeHTML(booking.slot)}</b></span><span>⌂ ${escapeHTML(booking.address)}</span><span>₹ <b>${rupees(Number(booking.total) || 0)}</b></span></div>
      <ul class="booking-item-list">${items}</ul>
      ${cancelled ? "" : `<div class="specialist-card"><span class="specialist-avatar">${escapeHTML(initials)}</span><span class="specialist-info"><strong>${escapeHTML(specialist.name)} <span class="verified-mark">✓</span></strong><small>${escapeHTML(specialist.role)} · ${specialist.jobs} visits</small><span class="specialist-rating">★ ${specialist.rating} · Verified</span></span><span class="security-code"><small>ARRIVAL SECURITY OTP</small><strong>${escapeHTML(booking.arrivalOtp || "— — — —")}</strong></span></div><p class="security-note">Share this code with your specialist only when they arrive.</p>`}
      ${timeline}
      <div class="booking-actions">
        ${cancelled ? "" : `<button type="button" class="booking-action primary" data-advance-booking="${escapeHTML(booking.id)}" ${statusIndex === 4 ? "disabled" : ""}>${statusIndex === 4 ? "Service completed" : "Update demo status →"}</button><button type="button" class="booking-action" data-toggle-reschedule="${escapeHTML(booking.id)}" ${statusIndex >= 3 ? "disabled" : ""}>Reschedule</button><button type="button" class="booking-action danger" data-cancel-booking="${escapeHTML(booking.id)}" ${statusIndex >= 3 ? "disabled" : ""}>Cancel booking</button>`}
      </div>
      ${cancelled ? "" : `<div class="reschedule-panel" data-reschedule-panel="${escapeHTML(booking.id)}" hidden><label>New day<select data-reschedule-date="${escapeHTML(booking.id)}">${rescheduleDates}</select></label><label>Arrival window<select data-reschedule-slot="${escapeHTML(booking.id)}"><option>8:00 AM – 10:00 AM</option><option>10:00 AM – 12:00 PM</option><option>12:00 PM – 2:00 PM</option><option>2:00 PM – 4:00 PM</option><option>4:00 PM – 6:00 PM</option></select></label><button type="button" class="booking-action primary" data-save-reschedule="${escapeHTML(booking.id)}">Save new time</button></div>`}
    </article>`;
  }).join("");
}
bookingList.addEventListener("click", (event) => {
  const advance = event.target.closest("[data-advance-booking]");
  const toggleReschedule = event.target.closest("[data-toggle-reschedule]");
  const saveReschedule = event.target.closest("[data-save-reschedule]");
  const cancelBooking = event.target.closest("[data-cancel-booking]");
  if (advance) {
    const bookings = readBookings();
    const booking = bookings.find((item) => item.id === advance.dataset.advanceBooking);
    if (booking) {
      booking.statusIndex = Math.min(4, (booking.statusIndex || 0) + 1);
      booking.status = bookingStatuses[booking.statusIndex];
      saveBookings(bookings);
      renderBookings();
    }
  }
  if (toggleReschedule) {
    const panel = bookingList.querySelector(`[data-reschedule-panel="${CSS.escape(toggleReschedule.dataset.toggleReschedule)}"]`);
    if (panel) panel.hidden = !panel.hidden;
  }
  if (saveReschedule) {
    const bookings = readBookings();
    const booking = bookings.find((item) => item.id === saveReschedule.dataset.saveReschedule);
    if (!booking) return;
    const card = saveReschedule.closest(".booking-card");
    const date = card.querySelector(`[data-reschedule-date="${CSS.escape(booking.id)}"]`);
    const slot = card.querySelector(`[data-reschedule-slot="${CSS.escape(booking.id)}"]`);
    const choice = getRescheduleDates().find((item) => item.value === date.value);
    booking.date = date.value;
    booking.dateLabel = choice ? choice.label : date.value;
    booking.slot = slot.value;
    booking.statusIndex = 0;
    booking.status = bookingStatuses[0];
    saveBookings(bookings);
    renderBookings();
  }
  if (cancelBooking) {
    const bookings = readBookings();
    const booking = bookings.find((item) => item.id === cancelBooking.dataset.cancelBooking);
    if (booking && window.confirm(`Cancel booking ${booking.id}?`)) {
      booking.status = "Cancelled";
      saveBookings(bookings);
      renderBookings();
    }
  }
});
renderBookings();
