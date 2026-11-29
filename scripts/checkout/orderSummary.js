import { cart } from "../../data/cart.js";
import { getProduct } from "../../data/products.js";
import formatCurrency from "../utils/money.js";
import { deliveryOptions, getDeliveryOption, calculateDeliveryDate } from "../../data/deliveryOptions.js";
import { renderPaymentSummary } from "./paymentSummary.js";
import renderCheckoutHeader from "./checkoutHeader.js";
const MIN_QUANTITY = 0;
const MAX_QUANTITY_EXCLUSIVE = 1000;
const QUANTITY_ERROR_MESSAGE = 'Quantity must be at least 0 and less than 1000';
export function isValidQuantity(quantity) {
  return !(quantity < MIN_QUANTITY || quantity >= MAX_QUANTITY_EXCLUSIVE);
}
export function deliveryOptionsHTML(matchingProduct, cartItem) {
  let html = '';
  deliveryOptions.forEach((deliveryOption) => {
    const dateString = calculateDeliveryDate(deliveryOption);
    const priceString = deliveryOption.priceCents === 0
      ? 'FREE'
      : `$${formatCurrency(deliveryOption.priceCents)} -`;
    const isChecked = deliveryOption.id === cartItem.deliveryOptionId;
    html += `
      <div class="delivery-option js-delivery-option js-delivery-option-${matchingProduct.id}-${deliveryOption.id}" data-product-id="${matchingProduct.id}" data-delivery-option-id="${deliveryOption.id}">
        <input type="radio"
          ${isChecked ? 'checked' : ''}
          class="delivery-option-input js-delivery-option-input-${matchingProduct.id}-${deliveryOption.id}"
          name="delivery-option-${matchingProduct.id}">
        <div>
          <div class="delivery-option-date">
            ${dateString}
          </div>
          <div class="delivery-option-price">
            ${priceString} - Shipping
          </div>
        </div>
      </div>`;});
  return html;
}
export function cartItemHTML(cartItem) {
  const matchingProduct = getProduct(cartItem.productId);
  const deliveryOption = getDeliveryOption(cartItem.deliveryOptionId);
  const dateString = calculateDeliveryDate(deliveryOption);
  return `
    <div class="cart-item-container js-cart-item-container js-cart-item-container-${matchingProduct.id}">
      <div class="delivery-date">
        Delivery date: ${dateString}
      </div>
      <div class="cart-item-details-grid">
        <img class="product-image"
          src="${matchingProduct.image}">
        <div class="cart-item-details">
          <div class="product-name js-product-name-${matchingProduct.id}">
            ${matchingProduct.name}
          </div>
          <div class="product-price js-product-price-${matchingProduct.id}">
            ${matchingProduct.getPrice()}
          </div>
          <div class="product-quantity js-product-quantity-${matchingProduct.id}">
            <span>
              Quantity: <span class="quantity-label js-quantity-label-${matchingProduct.id}">${cartItem.quantity}</span>
            </span>
            <span class="update-quantity-link js-update-link js-update-link-${matchingProduct.id} link-primary" data-product-id="${matchingProduct.id}">
              Update
            </span>
            <input class="quantity-input js-quantity-input-${matchingProduct.id}" type="number">
            <span class="save-quantity-link js-save-link js-save-quantity-${matchingProduct.id} link-primary" data-product-id="${matchingProduct.id}">Save</span>
            <span class="delete-quantity-link js-delete-link-${matchingProduct.id} link-primary js-delete-link" data-product-id="${matchingProduct.id}">
              Delete
            </span>
          </div>
        </div>
        <div class="delivery-options">
          <div class="delivery-options-title">
            Choose a delivery option:
          </div>
          ${deliveryOptionsHTML(matchingProduct, cartItem)}
        </div>
      </div>
    </div>`;}
function emptyCartHTML() {
  return `
    <div class="empty-cart" data-testid="empty-cart-message">
      Your cart is empty.
    </div>
    <div>
      <a class="button-primary view-products-link" href="amazon.html">
        View products
      </a>
    </div>`;}
function refreshCheckout() {
  renderOrderSummary(); // also re-renders the checkout header
  renderPaymentSummary();
}
function handleDelete(productId) {
  cart.removeFromCart(productId);
  refreshCheckout();
}
function handleStartEditing(productId) {
  const container = document.querySelector(`.js-cart-item-container-${productId}`);
  const quantityInput = document.querySelector(`.js-quantity-input-${productId}`);
  const quantityLabel = document.querySelector(`.js-quantity-label-${productId}`);
  container.classList.add('is-editing-quantity');
  quantityInput.value = quantityLabel.innerHTML;
}
function handleSaveQuantity(productId) {
  const container = document.querySelector(`.js-cart-item-container-${productId}`);
  container.classList.remove('is-editing-quantity');
  const quantityInput = document.querySelector(`.js-quantity-input-${productId}`);
  const newQuantity = Number(quantityInput.value);
  if (!isValidQuantity(newQuantity)) {
    alert(QUANTITY_ERROR_MESSAGE);
    return;
  }
  if (!newQuantity) {
    cart.removeFromCart(productId);
  } else {
    cart.updateQuantity(productId, newQuantity);
  }
  refreshCheckout();
}
function handleDeliveryOptionChange(productId, deliveryOptionId) {
  cart.updateDeliveryOption(productId, deliveryOptionId);
  refreshCheckout();
}
function setupDeleteHandlers() {
  document.querySelectorAll('.js-delete-link').forEach((link) => {
    link.addEventListener('click', () => handleDelete(link.dataset.productId));
  });
}
function setupUpdateHandlers() {
  document.querySelectorAll('.js-update-link').forEach((link) => {
    link.addEventListener('click', () => handleStartEditing(link.dataset.productId));
  });
}
function setupSaveHandlers() {
  document.querySelectorAll('.js-save-link').forEach((link) => {
    const { productId } = link.dataset;
    link.addEventListener('click', () => handleSaveQuantity(productId));
    document.querySelector(`.js-quantity-input-${productId}`)
      .addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          handleSaveQuantity(productId);
        }
      });
  });
}
function setupDeliveryOptionHandlers() {
  document.querySelectorAll('.js-delivery-option').forEach((element) => {
    const { productId, deliveryOptionId } = element.dataset;
    element.addEventListener('click', () => handleDeliveryOptionChange(productId, deliveryOptionId));
  });
}
export function renderOrderSummary() {
  const cartSummaryHTML = cart.cartItems.map(cartItemHTML).join('');
  document.querySelector('.js-order-summary').innerHTML =
    cartSummaryHTML || emptyCartHTML();
  renderCheckoutHeader();
  setupDeleteHandlers();
  setupUpdateHandlers();
  setupSaveHandlers();
  setupDeliveryOptionHandlers();
}
