export class CartManager {
  constructor() {
    this.cart = this.loadCart()
  }

  loadCart() {
    const saved = localStorage.getItem('cart')
    return saved ? JSON.parse(saved) : []
  }

  saveCart() {
    localStorage.setItem('cart', JSON.stringify(this.cart))
  }

  addItem(product) {
    const existingItem = this.cart.find(item => item.id === product.id)

    if (existingItem) {
      existingItem.quantity++
    } else {
      this.cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image_url: product.image_url,
        quantity: 1
      })
    }

    this.saveCart()
    this.updateCartCount()
  }

  updateQuantity(productId, quantity) {
    const item = this.cart.find(item => item.id === productId)
    if (item) {
      item.quantity = quantity
      if (item.quantity <= 0) {
        this.removeItem(productId)
      } else {
        this.saveCart()
      }
    }
  }

  removeItem(productId) {
    this.cart = this.cart.filter(item => item.id !== productId)
    this.saveCart()
    this.updateCartCount()
  }

  getCart() {
    return this.cart
  }

  getTotal() {
    return this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  }

  getItemCount() {
    return this.cart.reduce((sum, item) => sum + item.quantity, 0)
  }

  clearCart() {
    this.cart = []
    this.saveCart()
    this.updateCartCount()
  }

  updateCartCount() {
    const cartCountElement = document.getElementById('cart-count')
    if (cartCountElement) {
      cartCountElement.textContent = this.getItemCount()
    }
  }
}

export const cartManager = new CartManager()
