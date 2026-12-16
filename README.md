# GharCare

GharCare is a responsive home-services booking experience for Indian households. It brings trusted local professionals, transparent service packages, scheduling, and booking management into one calm, editorial interface.

## Project files

- `index.html` — accessible page structure, dialogs, menu, service browsing, and booking surfaces.
- `styles.css` — custom responsive design system and component styling; no CSS framework.
- `script.js` — service catalog, interactive UI, cart calculations, persistence, scheduling, and bookings.

## Run locally

Open `index.html` in a modern browser. No build step, package installation, or server is required. Location permission is requested only when the visitor chooses **Use current location**. GharCare stores local demo state in the browser's `localStorage`; no account, payment, or booking data is sent to a server.

## Experience

- Browse home services by category, search, service features, and price/rating sort.
- Compare package inclusions and details, then customize add-ons and quantities.
- Choose a home size, service speed, location, and appointment slot.
- Review discounts, visitation charges, safety-kit fee, and promo codes in the booking bag.
- Complete a demo checkout and follow bookings through a service-status timeline.
- Use the interface on mobile, tablet, and desktop.

## Demo behavior and safety

This is a front-end demonstration, not a live marketplace. OTP, payment, current location, and booking tracking are represented locally and do not contact a service provider or payment processor. Never enter real payment credentials. Browser storage can be cleared to reset the demo.

## Accessibility

The interface uses semantic landmarks, labeled form controls, keyboard-operable buttons, visible focus states, and responsive layouts. Dialogs can be closed with Escape, and interactive controls expose accessible names.

## Branding & Logo Assets

- `assets/images/gharcare-logo.png` is the full GharCare wordmark, used in the sign-in dialog and footer.
- `assets/images/gharcare-icon.png` is the square emblem used in the header and as the favicon and touch icon.
- Keep the logo images on a white surface and use `object-fit: contain` with their natural proportions when adding them to new views.
