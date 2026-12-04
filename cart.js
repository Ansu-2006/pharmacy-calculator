"use strict";

const STORAGE_KEY = "pharmadesk-session-v1";
const STARTER_ITEM = {
  id: "personalized-starter",
  name: "Ansh Purohit_05",
  price: 125,
  quantity: 1
};
const cartSearch = document.querySelector("#cart-search");
const cartItemList = document.querySelector("#cart-item-list");
const printBillItems = document.querySelector("#print-bill-items");
const printBillTotal = document.querySelector("#print-bill-total");
const emptyState = document.querySelector("#cart-empty-state");
const saveStatus = document.querySelector("#cart-save-status");
const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2
});
const cartDate = document.querySelector("#cart-date");
const printDate = document.querySelector("#print-date");
const cartDateFormatter = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric"
});
const printDateFormatter = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short"
});

let items = loadItems();

updateTimestamps();

cartSearch.addEventListener("input", renderCart);
cartItemList.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove-id]");
  if (!removeButton) return;
  items = items.filter((item) => item.id !== removeButton.dataset.removeId);
  saveItems();
  renderCart();
});

cartItemList.addEventListener("dblclick", (event) => {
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

cartItemList.addEventListener("keydown", (event) => {
  const name = event.target.closest("[data-edit-name-id]");
  if (!name) return;

  if (event.key === "Enter") {
    event.preventDefault();
    name.blur();
  } else if (event.key === "Escape") {
    renderCart();
  }
});

cartItemList.addEventListener("focusout", (event) => {
  const name = event.target.closest("[data-edit-name-id]");
  if (!name || name.contentEditable !== "true") return;

  const updatedName = name.textContent.trim();
  if (!updatedName) {
    renderCart();
    return;
  }

  const item = items.find((entry) => entry.id === name.dataset.editNameId);
  if (item) item.name = updatedName.slice(0, 70);
  saveItems();
  renderCart();
});

document.querySelector("#cart-reset").addEventListener("click", () => {
  const confirmed = window.confirm("Reset the cart to your personalized starter item?");
  if (!confirmed) return;
  items = [{ ...STARTER_ITEM }];
  cartSearch.value = "";
  saveItems();
  renderCart();
});

document.querySelector("#print-bill").addEventListener("click", () => {
  updateTimestamps();
  window.print();
});

function updateTimestamps() {
  const now = new Date();
  const isoTimestamp = now.toISOString();
  cartDate.dateTime = isoTimestamp;
  cartDate.textContent = cartDateFormatter.format(now);
  printDate.dateTime = isoTimestamp;
  printDate.textContent = printDateFormatter.format(now);
}

function loadItems() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved) && saved.every(isValidItem)) return saved;
  } catch (error) {
    console.warn("Could not restore the saved pharmacy cart.", error);
  }
  return [{ ...STARTER_ITEM }];
}

function isValidItem(item) {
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
    saveStatus.innerHTML = '<span aria-hidden="true">●</span> Saved on this device';
  } catch (error) {
    console.error("Could not save your pharmacy cart to this device.", error);
    saveStatus.textContent = "Could not save changes";
  }
}

function renderCart() {
  const query = cartSearch.value.trim().toLocaleLowerCase();
  const visibleItems = items.filter((item) => item.name.toLocaleLowerCase().includes(query));
  const rows = visibleItems.map((item) => {
    const row = document.createElement("article");
    row.className = "item-row";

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
    const details = document.createElement("small");
    details.className = "item-meta";
    details.textContent = `${item.quantity} unit${item.quantity === 1 ? "" : "s"} · `
      + `${currency.format(item.price)} each`;
    nameBlock.append(name, details);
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
  cartItemList.replaceChildren(...rows);

  const printRows = items.map((item) => {
    const row = document.createElement("tr");
    const product = document.createElement("th");
    product.scope = "row";
    product.textContent = item.name;
    const quantity = document.createElement("td");
    quantity.textContent = item.quantity;
    const unitPrice = document.createElement("td");
    unitPrice.textContent = currency.format(item.price);
    const amount = document.createElement("td");
    amount.textContent = currency.format(item.price * item.quantity);
    row.append(product, quantity, unitPrice, amount);
    return row;
  });
  printBillItems.replaceChildren(...printRows);

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  printBillTotal.textContent = currency.format(total);
  document.querySelector("#cart-count").textContent =
    `${items.length} item${items.length === 1 ? "" : "s"}`;
  document.querySelector("#cart-total").textContent = currency.format(total);
  emptyState.textContent = items.length === 0
    ? "Your cart is empty. Add a pharmacy item from the dashboard."
    : "No cart items match your search.";
  emptyState.classList.toggle("visible", visibleItems.length === 0);
}

renderCart();
