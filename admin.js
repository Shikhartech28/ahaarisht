import './style.css'
import { supabase } from './supabase-client.js'

let currentUser = null

async function checkAuth() {
  const { data: { session } } = await supabase.auth.getSession()

  if (session) {
    currentUser = session.user
    showAdminPanel()
  } else {
    showLoginForm()
  }
}

function showLoginForm() {
  document.getElementById('login-form-container').style.display = 'block'
  document.getElementById('admin-panel').style.display = 'none'
  document.getElementById('logout-btn').style.display = 'none'
}

function showAdminPanel() {
  document.getElementById('login-form-container').style.display = 'none'
  document.getElementById('admin-panel').style.display = 'block'
  document.getElementById('logout-btn').style.display = 'block'
  loadProducts()
}

function setupLoginForm() {
  const form = document.getElementById('login-form')

  form.addEventListener('submit', async (e) => {
    e.preventDefault()

    const email = document.getElementById('email').value
    const password = document.getElementById('password').value

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) throw error

      currentUser = data.user
      showAdminPanel()
    } catch (error) {
      alert('Login failed: ' + error.message)
    }
  })
}

function setupLogout() {
  const logoutBtn = document.getElementById('logout-btn')

  logoutBtn.addEventListener('click', async () => {
    try {
      await supabase.auth.signOut()
      currentUser = null
      showLoginForm()
    } catch (error) {
      alert('Logout failed: ' + error.message)
    }
  })
}

async function loadProducts() {
  const productsList = document.getElementById('products-list')

  try {
    const { data: products, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error

    if (products.length === 0) {
      productsList.innerHTML = '<p class="empty-cart">No products yet</p>'
      return
    }

    productsList.innerHTML = products.map(product => `
      <div class="product-list-item">
        <img src="${product.image_url}" alt="${product.name}" class="product-list-image" />
        <div class="product-list-info">
          <div class="product-list-name">${product.name}</div>
          <div class="product-list-details">
            $${parseFloat(product.price).toFixed(2)} |
            ${product.category} |
            Stock: ${product.stock} |
            ${product.featured ? 'Featured' : 'Not Featured'}
          </div>
        </div>
        <div class="product-list-actions">
          <button class="edit-btn" data-id="${product.id}">Edit</button>
          <button class="delete-btn" data-id="${product.id}">Delete</button>
        </div>
      </div>
    `).join('')

    document.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const productId = e.target.dataset.id
        const product = products.find(p => p.id === productId)
        editProduct(product)
      })
    })

    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const productId = e.target.dataset.id
        if (confirm('Are you sure you want to delete this product?')) {
          await deleteProduct(productId)
        }
      })
    })
  } catch (error) {
    console.error('Error loading products:', error)
    productsList.innerHTML = '<p class="error-message">Error loading products</p>'
  }
}

function setupProductForm() {
  const addBtn = document.getElementById('add-product-btn')
  const formContainer = document.getElementById('product-form-container')
  const form = document.getElementById('product-form')
  const cancelBtn = document.getElementById('cancel-form-btn')

  addBtn.addEventListener('click', () => {
    document.getElementById('form-title').textContent = 'Add Product'
    form.reset()
    document.getElementById('product-id').value = ''
    formContainer.style.display = 'block'
  })

  cancelBtn.addEventListener('click', () => {
    formContainer.style.display = 'none'
  })

  form.addEventListener('submit', async (e) => {
    e.preventDefault()

    const productId = document.getElementById('product-id').value
    const productData = {
      name: document.getElementById('product-name').value,
      description: document.getElementById('product-description').value,
      price: parseFloat(document.getElementById('product-price').value),
      stock: parseInt(document.getElementById('product-stock').value),
      category: document.getElementById('product-category').value,
      image_url: document.getElementById('product-image').value,
      featured: document.getElementById('product-featured').checked
    }

    try {
      if (productId) {
        const { error } = await supabase
          .from('products')
          .update(productData)
          .eq('id', productId)

        if (error) throw error
        alert('Product updated successfully')
      } else {
        const { error } = await supabase
          .from('products')
          .insert([productData])

        if (error) throw error
        alert('Product added successfully')
      }

      formContainer.style.display = 'none'
      loadProducts()
    } catch (error) {
      alert('Error saving product: ' + error.message)
    }
  })
}

function editProduct(product) {
  document.getElementById('form-title').textContent = 'Edit Product'
  document.getElementById('product-id').value = product.id
  document.getElementById('product-name').value = product.name
  document.getElementById('product-description').value = product.description
  document.getElementById('product-price').value = product.price
  document.getElementById('product-stock').value = product.stock
  document.getElementById('product-category').value = product.category
  document.getElementById('product-image').value = product.image_url
  document.getElementById('product-featured').checked = product.featured
  document.getElementById('product-form-container').style.display = 'block'
}

async function deleteProduct(productId) {
  try {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', productId)

    if (error) throw error

    alert('Product deleted successfully')
    loadProducts()
  } catch (error) {
    alert('Error deleting product: ' + error.message)
  }
}

checkAuth()
setupLoginForm()
setupLogout()
setupProductForm()
