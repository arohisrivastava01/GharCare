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
