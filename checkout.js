import './style.css'
import { cartManager } from './cart-manager.js'

function displayOrderSummary() {
  const orderItemsContainer = document.getElementById('order-items')
  const subtotalElement = document.getElementById('subtotal')
  const shippingElement = document.getElementById('shipping')
  const finalTotalElement = document.getElementById('final-total')

  const cart = cartManager.getCart()

  if (cart.length === 0) {
    window.location.href = '/products.html'
    return
  }

  orderItemsContainer.innerHTML = cart.map(item => `
    <div class="order-item">
      <span>${item.name} (x${item.quantity})</span>
      <span>Rs${(parseFloat(item.price) * item.quantity).toFixed(2)}</span>
    </div>
  `).join('')

  const subtotal = cartManager.getTotal()
  const shipping = 5.00
  const total = subtotal + shipping

  subtotalElement.textContent = subtotal.toFixed(2)
  shippingElement.textContent = shipping.toFixed(2)
  finalTotalElement.textContent = total.toFixed(2)
}

function setupCheckoutForm() {
  const form = document.getElementById('checkout-form')

  form.addEventListener('submit', (e) => {
    e.preventDefault()

    const formData = new FormData(form)
    const orderData = {
      name: formData.get('name'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      address: formData.get('address'),
      city: formData.get('city'),
      zip: formData.get('zip'),
      items: cartManager.getCart(),
      total: cartManager.getTotal() + 5.00
    }

    console.log('Order placed:', orderData)

    alert('Thank you for your order! Waiting for FSSAI approval for the site')
    cartManager.clearCart()
    window.location.href = '/'
  })
}

displayOrderSummary()
setupCheckoutForm()
