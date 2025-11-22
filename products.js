import './style.css'
import { supabase } from './supabase-client.js'
import { cartManager } from './cart-manager.js'

let allProducts = []
let currentFilter = 'all'

async function loadProducts() {
  const grid = document.getElementById('products-grid')

  try {
    const { data: products, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error

    allProducts = products
    displayProducts(allProducts)
  } catch (error) {
    console.error('Error loading products:', error)
    grid.innerHTML = '<p class="error-message">Error loading products</p>'
  }
}

function displayProducts(products) {
  const grid = document.getElementById('products-grid')

  if (products.length === 0) {
    grid.innerHTML = '<p class="empty-cart">No products available</p>'
    return
  }

  grid.innerHTML = products.map(product => `
    <div class="product-card">
      <img src="${product.image_url}" alt="${product.name}" class="product-image" />
      <div class="product-info">
        <h3 class="product-name">${product.name}</h3>
        <p class="product-description">${product.description}</p>
        <div class="product-footer">
          <span class="product-price">Rs${parseFloat(product.price).toFixed(2)}</span>
          <button class="add-to-cart-btn" data-product='${JSON.stringify(product)}'>Add to Cart</button>
        </div>
      </div>
    </div>
  `).join('')

  document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const product = JSON.parse(e.target.dataset.product)
      cartManager.addItem(product)
      alert('Product added to cart!')
    })
  })
}

function setupFilters() {
  const filterButtons = document.querySelectorAll('.filter-btn')

  filterButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      filterButtons.forEach(b => b.classList.remove('active'))
      e.target.classList.add('active')

      currentFilter = e.target.dataset.filter

      if (currentFilter === 'all') {
        displayProducts(allProducts)
      } else {
        const filtered = allProducts.filter(p => p.category === currentFilter)
        displayProducts(filtered)
      }
    })
  })
}

function setupCartModal() {
  const cartBtn = document.getElementById('cart-btn')
  const cartModal = document.getElementById('cart-modal')
  const closeBtn = cartModal.querySelector('.close-btn')
  const checkoutBtn = document.getElementById('checkout-btn')

  cartBtn.addEventListener('click', () => {
    updateCartDisplay()
    cartModal.classList.add('show')
  })

  closeBtn.addEventListener('click', () => {
    cartModal.classList.remove('show')
  })

  cartModal.addEventListener('click', (e) => {
    if (e.target === cartModal) {
      cartModal.classList.remove('show')
    }
  })

  checkoutBtn.addEventListener('click', () => {
    if (cartManager.getCart().length === 0) {
      alert('Your cart is empty')
      return
    }
    window.location.href = '/checkout.html'
  })
}

function updateCartDisplay() {
  const cartItemsContainer = document.getElementById('cart-items')
  const cartTotalElement = document.getElementById('cart-total')
  const cart = cartManager.getCart()

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty</p>'
    cartTotalElement.textContent = '0.00'
    return
  }

  cartItemsContainer.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.image_url}" alt="${item.name}" class="cart-item-image" />
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">Rs${parseFloat(item.price).toFixed(2)}</div>
        <div class="cart-item-controls">
          <button class="qty-btn" data-action="decrease" data-id="${item.id}">-</button>
          <span class="cart-item-quantity">${item.quantity}</span>
          <button class="qty-btn" data-action="increase" data-id="${item.id}">+</button>
        </div>
      </div>
      <button class="remove-btn" data-id="${item.id}">Remove</button>
    </div>
  `).join('')

  cartTotalElement.textContent = cartManager.getTotal().toFixed(2)

  cartItemsContainer.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const productId = e.target.dataset.id
      const action = e.target.dataset.action
      const item = cart.find(i => i.id === productId)

      if (action === 'increase') {
        cartManager.updateQuantity(productId, item.quantity + 1)
      } else {
        cartManager.updateQuantity(productId, item.quantity - 1)
      }

      updateCartDisplay()
    })
  })

  cartItemsContainer.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const productId = e.target.dataset.id
      cartManager.removeItem(productId)
      updateCartDisplay()
    })
  })
}

cartManager.updateCartCount()
loadProducts()
setupFilters()
setupCartModal()
