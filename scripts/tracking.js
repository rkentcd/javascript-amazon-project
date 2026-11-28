import {getOrder} from '../data/orders.js';
import {getProduct, loadProductsFetch} from '../data/products.js';
import { trackingPageHTML } from './utils/trackingStatus.js';
import renderCartQuantity from './amazon/cartQuantity.js';
import productSearch from './amazon/productSearch.js';

async function loadPage() {
  await loadProductsFetch();

  renderCartQuantity();

  const url = new URL(window.location.href);
  const orderId = url.searchParams.get('orderId');
  const productId = url.searchParams.get('productId');

  const order = getOrder(orderId);
  const product = getProduct(productId);

  document.querySelector('.js-order-tracking').innerHTML =
    trackingPageHTML(order, product);

  productSearch();
}

loadPage();