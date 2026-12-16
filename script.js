const LOCATION_KEY = "gharcare.location";
const locationTrigger = document.querySelector("#location-trigger");
const locationDialog = document.querySelector("#location-dialog");
const locationOutput = document.querySelector("#header-location");
const citySelect = document.querySelector("#city-select");
const addressInput = document.querySelector("#address-input");
const locationError = document.querySelector("#location-error");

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
