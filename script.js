"use strict";

const storageKey = "north-star-bakery-favorites";
const products = {
  loaf: "Signature Loaf",
  croissant: "Butter croissant",
  cake: "Birthday cake"
};

function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]");

    return Array.isArray(saved)
      ? [...new Set(saved.filter((id) => Object.hasOwn(products, id)))]
      : [];
  } catch {
    return [];
  }
}

function saveFavorites(favorites) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(favorites));
    return true;
  } catch {
    return false;
  }
}

function updateFavoriteDisplay(buttons, list, favorites) {
  list.replaceChildren();

  for (const id of favorites) {
    const item = document.createElement("li");
    item.textContent = products[id];
    list.append(item);
  }

  if (favorites.length === 0) {
    const item = document.createElement("li");
    item.textContent = "No favorites saved yet.";
    list.append(item);
  }

  for (const button of buttons) {
    const isSaved = favorites.includes(button.dataset.favorite);
    button.setAttribute("aria-pressed", String(isSaved));
  }
}

function setupFavorites() {
  const list = document.querySelector("#favorites-list");
  if (!list) return;

  const buttons = document.querySelectorAll("[data-favorite]");
  const status = document.querySelector("#favorites-status");
  const favorites = loadFavorites();

  updateFavoriteDisplay(buttons, list, favorites);

  for (const button of buttons) {
    button.hidden = false;
    button.addEventListener("click", () => {
      const id = button.dataset.favorite;
      const position = favorites.indexOf(id);
      const removed = position !== -1;

      if (removed) {
        favorites.splice(position, 1);
      } else {
        favorites.push(id);
      }

      const saved = saveFavorites(favorites);
      updateFavoriteDisplay(buttons, list, favorites);

      status.textContent = saved
        ? `${products[id]} ${removed ? "removed from" : "added to"} favorites.`
        : "Favorites updated on this page. Browser storage is unavailable.";
    });
  }
}

function prefillItemDetails(field) {
  const favorites = loadFavorites();

  if (!field.value.trim() && favorites.length > 0) {
    const names = favorites.map((id) => products[id]);
    field.value = `I'm interested in: ${names.join(", ")}.`;
  }
}

function setFieldError(field, message) {
  document.getElementById(`${field.id}-error`).textContent = message;

  if (message) {
    field.setAttribute("aria-invalid", "true");
  } else {
    field.removeAttribute("aria-invalid");
  }
}

function setupContactForm() {
  const form = document.querySelector("#bakery-request-form");
  if (!form) return;

  const details = form.elements.namedItem("details");
  const requestType = form.elements.namedItem("request");
  const status = document.querySelector("#form-status");

  const rules = {
    name: (field) => field.value.trim() ? "" : "Enter your name.",
    email: (field) => {
      if (!field.value.trim()) return "Enter your email address.";
      return field.validity.typeMismatch
        ? "Enter an email address like name@example.com."
        : "";
    },
    request: (field) => field.value ? "" : "Choose a request type.",
    pickup: (field) =>
      requestType.value === "preorder" && !field.value
        ? "Choose a pickup date for your preorder."
        : "",
    details: (field) => field.value.trim() ? "" : "Enter item details or a question."
  };

  prefillItemDetails(details);

  // JavaScript displays field-specific feedback when the script is active.
  form.noValidate = true;

  form.addEventListener("input", () => {
    status.textContent = "";
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let firstInvalidField = null;

    for (const [name, validate] of Object.entries(rules)) {
      const field = form.elements.namedItem(name);
      const message = validate(field);
      setFieldError(field, message);

      if (message && !firstInvalidField) {
        firstInvalidField = field;
      }
    }

    if (firstInvalidField) {
      status.textContent = "Please correct the highlighted fields.";
      firstInvalidField.focus();
      return;
    }

    status.textContent = "Your request passed validation. This demo does not send it.";
  });
}

setupFavorites();
setupContactForm();