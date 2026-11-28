import dayjs from 'https://unpkg.com/dayjs@1.11.10/esm/index.js';
export const STATUS_LABELS = ['Preparing', 'Shipped', 'Delivered'];
export function findProductDetails(order, productId) {
  return order.products.find((details) => details.productId === productId);
}
export function calculateProgress(orderTime, deliveryTime, now) {
  const total = Number(deliveryTime) - Number(orderTime);
  if (total <= 0) {
    return 100;
  }
  const percent = ((Number(now) - Number(orderTime)) / total) * 100;
  return Math.min(100, Math.max(0, percent));
}
export function getStatusIndex(percent) {
  if (percent >= 100) {
    return 2;
  }
  if (percent >= 50) {
    return 1;
  }
  return 0;
}
export function getDeliveryMessage(now, deliveryTime) {
  return Number(now) < Number(deliveryTime) ? 'Arriving on' : 'Delivered on';
}
export function statusLabelsHTML(percent) {
  const currentIndex = getStatusIndex(percent);
  return STATUS_LABELS.map((label, index) => `
      <div class="progress-label ${
        index === currentIndex ? 'current-status' : ''
      }">
        ${label}
      </div>
    `).join('');
}
export function buildTrackingHTML({ order, product, productDetails, now = dayjs() }) {
  const orderTime = dayjs(order.orderTime);
  const deliveryTime = dayjs(productDetails.estimatedDeliveryTime);
  const percentProgress = calculateProgress(orderTime, deliveryTime, now);
  const deliveredMessage = getDeliveryMessage(now, deliveryTime);
  return `
    <a class="back-to-orders-link link-primary" href="orders.html">
      View all orders
    </a>
    <div class="delivery-date">
    ${deliveredMessage} ${
        deliveryTime.format('dddd, MMMM D')
      }
    </div>
    <div class="product-info">
      ${product.name}
    </div>
    <div class="product-info">
      Quantity: ${productDetails.quantity}
    </div>
    <img class="product-image" src="${product.image}">
    <div class="progress-labels-container">
      ${statusLabelsHTML(percentProgress)}
    </div>
    <div class="progress-bar-container">
      <div class="progress-bar" style="width: ${percentProgress}%;"></div>
    </div>
  `;
}
export const NOT_FOUND_MESSAGE = 'Tracking information not found.';
export function trackingPageHTML(order, product, now = dayjs()) {
  const productDetails = (order && product)
    ? findProductDetails(order, product.id)
    : undefined;
  if (!productDetails) {
    return NOT_FOUND_MESSAGE;
  }
  return buildTrackingHTML({ order, product, productDetails, now });
}