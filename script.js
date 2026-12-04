"use strict";

const STUDENT_NAME = "Ansh Purohit";
const ROLL_NUMBER = "05";
const ROLL_NUMBER_VALUE = Number(ROLL_NUMBER);
const STORAGE_KEY = "pharmadesk-session-v1";
const STARTER_ITEM = {
  id: "personalized-starter",
  name: `${STUDENT_NAME}_${ROLL_NUMBER}`,
  price: ROLL_NUMBER_VALUE * 15 + 50,
  quantity: 1
};

const itemForm = document.querySelector("#item-form");
const itemNameInput = document.querySelector("#item-name");
const itemPriceInput = document.querySelector("#item-price");
const itemQuantityInput = document.querySelector("#item-quantity");
const itemSearchInput = document.querySelector("#item-search");
const itemList = document.querySelector("#item-list");
const emptyState = document.querySelector("#empty-state");
const formMessage = document.querySelector("#form-message");
const saveStatus = document.querySelector("#save-status");
const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2
});

let items = loadItems();
let selectedItemId = null;

document.querySelector("#today-date").textContent = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric"
}).format(new Date());

renderItems();

itemForm.addEventListener("submit", (event) => {
  event.preventDefault();
  clearFormErrors();

  const name = itemNameInput.value.trim();
  const price = Number(itemPriceInput.value);
  const quantity = Number(itemQuantityInput.value);
  let valid = true;

  if (!name) {
    showFieldError("name-error", "Enter a product name.");
    valid = false;
  } else if (name.length > 70) {
    showFieldError("name-error", "Use 70 characters or fewer.");
    valid = false;
  }
  if (itemPriceInput.value === "" || !Number.isFinite(price)) {
    showFieldError("price-error", "Enter a valid unit price.");
    valid = false;
  } else if (price < 0.01 || price > 1000000) {
    showFieldError("price-error", "Price must be from ₹0.01 to ₹10,00,000.");
    valid = false;
  }
  if (itemQuantityInput.value === "" || !Number.isInteger(quantity)) {
    showFieldError("quantity-error", "Enter a whole-number quantity.");
    valid = false;
  } else if (quantity < 1 || quantity > 999) {
    showFieldError("quantity-error", "Quantity must be between 1 and 999.");
    valid = false;
  }

  if (!valid) {
    formMessage.textContent = "Please correct the highlighted fields.";
    formMessage.classList.add("error");
    if (!name) {
      itemNameInput.focus();
    } else if (itemPriceInput.value === "" || !Number.isFinite(price) || price < 0.01 || price > 1000000) {
      itemPriceInput.focus();
    } else {
      itemQuantityInput.focus();
    }
    return;
  }

  items = [...items, {
    id: createId(),
    name,
    price: Math.round(price * 100) / 100,
    quantity
  }];
  itemForm.reset();
  itemQuantityInput.value = "1";
  formMessage.textContent = `${name} was added to your cart.`;
  formMessage.classList.remove("error");
  persistAndRender();
  itemNameInput.focus();
});

itemForm.addEventListener("input", (event) => {
  const errorId = `${event.target.name}-error`;
  const error = document.getElementById(errorId);
  if (error) error.textContent = "";
  formMessage.textContent = "";
  formMessage.classList.remove("error");
});

if (itemSearchInput) itemSearchInput.addEventListener("input", renderItems);

if (itemList) {
  itemList.addEventListener("click", (event) => {
    const removeButton = event.target.closest("[data-remove-id]");
    if (removeButton) {
      const removedId = removeButton.dataset.removeId;
      if (selectedItemId === removedId) selectedItemId = null;
      items = items.filter((item) => item.id !== removedId);
      if (formMessage) {
        formMessage.textContent = "Item removed from your cart.";
        formMessage.classList.remove("error");
      }
      persistAndRender();
      return;
    }

    const row = event.target.closest("[data-item-id]");
    if (!row) return;
    selectedItemId = row.dataset.itemId;
    persistAndRender();
  });

  itemList.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const row = event.target.closest("[data-item-id]");
    if (!row) return;
    event.preventDefault();
    selectedItemId = row.dataset.itemId;
    persistAndRender();
  });

  itemList.addEventListener("dblclick", (event) => {
    const name = event.target.closest("[data-edit-name-id]");
    if (!name) return;

    name.setAttribute("contenteditable", "true");
    name.setAttribute("spellcheck", "false");
    name.classList.add("editing-name");
    name.focus();

    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(name);
    range.collapse(false);
    selection.removeAllRanges();
    selection.addRange(range);
  });

  itemList.addEventListener("keydown", (event) => {
    const name = event.target.closest("[data-edit-name-id]");
    if (!name) return;

    if (event.key === "Enter") {
      event.preventDefault();
      name.blur();
    } else if (event.key === "Escape") {
      renderItems();
    }
  });

  itemList.addEventListener("focusout", (event) => {
    const name = event.target.closest("[data-edit-name-id]");
    if (!name || name.contentEditable !== "true") return;

    const updatedName = name.textContent.trim();
    if (!updatedName) {
      renderItems();
      return;
    }

    const item = items.find((entry) => entry.id === name.dataset.editNameId);
    if (item) item.name = updatedName.slice(0, 70);
    persistAndRender();
  });
}

const resetButton = document.querySelector("#reset-button");
if (resetButton) resetButton.addEventListener("click", () => {
  const confirmed = window.confirm("Reset the list to your personalized starter item?");
  if (!confirmed) return;
  items = [{ ...STARTER_ITEM }];
  selectedItemId = null;
  itemSearchInput.value = "";
  itemForm.reset();
  itemQuantityInput.value = "1";
  clearFormErrors();
  formMessage.textContent = "Your personalized starter item has been restored.";
  formMessage.classList.remove("error");
  persistAndRender();
  itemNameInput.focus();
});

function createId() {
  return globalThis.crypto?.randomUUID?.()
    ?? `item-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function loadItems() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved) && saved.every(isValidSavedItem)) return saved;
  } catch (error) {
    console.warn("Could not restore the saved pharmacy list.", error);
  }
  return [{ ...STARTER_ITEM }];
}

function isValidSavedItem(item) {
  return item
    && typeof item.id === "string"
    && typeof item.name === "string"
    && item.name.trim().length > 0
    && Number.isFinite(item.price)
    && item.price > 0
    && Number.isInteger(item.quantity)
    && item.quantity >= 1;
}

function saveItems() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    if (saveStatus) {
      saveStatus.innerHTML = '<span aria-hidden="true">●</span> Saved on this device';
    }
  } catch (error) {
    console.error("Could not save your pharmacy list to this device.", error);
    if (saveStatus) saveStatus.textContent = "Could not save changes";
  }
}

function persistAndRender() {
  saveItems();
  renderItems();
}

function renderItems() {
  const query = itemSearchInput?.value.trim().toLocaleLowerCase() ?? "";
  const visibleItems = items.filter((item) => item.name.toLocaleLowerCase().includes(query));

  if (itemList) {
    // map() creates a DOM row for each matching item; filter() powers the search above.
    const rows = visibleItems.map((item) => {
      const row = document.createElement("article");
      row.className = "item-row";
      row.dataset.itemId = item.id;
      row.tabIndex = 0;
      row.setAttribute("role", "button");
      row.setAttribute("aria-label", `Show details for ${item.name}`);
      row.classList.toggle("selected", item.id === selectedItemId);

      const info = document.createElement("div");
      info.className = "item-info";
      const icon = document.createElement("span");
      icon.className = "item-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = "✚";

      const nameBlock = document.createElement("span");
      nameBlock.style.minWidth = "0";
      const name = document.createElement("span");
      name.className = "item-name";
      name.dataset.editNameId = item.id;
      name.title = "Double-click to edit";
      name.textContent = item.name;
      const meta = document.createElement("small");
      meta.className = "item-meta";
      meta.textContent = `${item.quantity} unit${item.quantity === 1 ? "" : "s"} · `
        + `${currency.format(item.price)} each`;
      nameBlock.append(name, meta);
      info.append(icon, nameBlock);

      const lineTotal = document.createElement("span");
      lineTotal.className = "item-line-total";
      const amount = document.createElement("strong");
      amount.textContent = currency.format(item.price * item.quantity);
      const amountLabel = document.createElement("small");
      amountLabel.textContent = "line total";
      lineTotal.append(amount, amountLabel);

      const removeButton = document.createElement("button");
      removeButton.className = "remove-button";
      removeButton.type = "button";
      removeButton.dataset.removeId = item.id;
      removeButton.setAttribute("aria-label", `Remove ${item.name}`);
      removeButton.title = `Remove ${item.name}`;
      removeButton.textContent = "×";
      row.append(info, lineTotal, removeButton);
      return row;
    });
    itemList.replaceChildren(...rows);
  }

  // reduce() totals the bill and unit count from the complete list, not just search results.
  const totals = items.reduce((result, item) => ({
    units: result.units + item.quantity,
    bill: result.bill + item.price * item.quantity
  }), { units: 0, bill: 0 });

  document.querySelector("#item-count").textContent = items.length;
  const selectedItem = items.find((item) => item.id === selectedItemId);
  document.querySelector("#unit-count").textContent = selectedItem
    ? selectedItem.quantity
    : totals.units;
  document.querySelector("#bill-total").textContent = currency.format(
    selectedItem ? selectedItem.price * selectedItem.quantity : totals.bill
  );
  const footerTotal = document.querySelector("#footer-total");
  if (footerTotal) footerTotal.textContent = currency.format(totals.bill);
  const listCaption = document.querySelector("#list-caption");
  if (listCaption) listCaption.textContent = `${items.length} item${items.length === 1 ? "" : "s"}`;
  if (emptyState) {
    emptyState.textContent = items.length === 0
      ? "Your cart is empty. Add a pharmacy item to get started."
      : "No items match your search.";
    emptyState.classList.toggle("visible", visibleItems.length === 0);
  }
}

function showFieldError(id, message) {
  document.getElementById(id).textContent = message;
}

function clearFormErrors() {
  document.querySelectorAll(".field-error").forEach((element) => { element.textContent = ""; });
}

