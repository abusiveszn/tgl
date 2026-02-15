// State Management
const state = {
    cart: JSON.parse(localStorage.getItem('toofly_cart')) || [],
    currency: '₦'
};


document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    updateCartUI();
    setupEventListeners();
}



// --- Cart Logic ---
function addToCart(product) {
    const existingItem = state.cart.find(item => item.id === product.title); // Using title as ID for now
    if (existingItem) {
        existingItem.quantity += product.quantity;
    } else {
        state.cart.push({
            id: product.title,
            title: product.title,
            price: product.price,
            image: product.image,
            quantity: product.quantity
        });
    }
    saveCart();
    updateCartUI();
    openCartDrawer();
}

function removeFromCart(index) {
    state.cart.splice(index, 1);
    saveCart();
    updateCartUI();
}

function updateQuantity(index, change) {
    state.cart[index].quantity += change;
    if (state.cart[index].quantity < 1) state.cart[index].quantity = 1;
    saveCart();
    updateCartUI();
}

function saveCart() {
    localStorage.setItem('toofly_cart', JSON.stringify(state.cart));
}

function updateCartUI() {
    const cartCountBubbles = document.querySelectorAll('.cart-count-bubble');
    const cartAmount = document.querySelector('.cart-amount');
    const cartItemsContainer = document.querySelector('.cart-items');
    const cartSubtotal = document.querySelector('.cart-subtotal-price');

    // Calculate totals
    let count = 0;
    let total = 0;

    state.cart.forEach(item => {
        count += item.quantity;
        // Parse price (remove currency symbol/commas if needed)
        const priceVal = parseFloat(item.price.replace(/[^0-9.]/g, '')) || 0;
        total += priceVal * item.quantity;
    });

    // Update Header
    cartCountBubbles.forEach(bubble => bubble.textContent = count);
    if (cartAmount) cartAmount.textContent = state.currency + total.toLocaleString();

    // Update Cart Drawer
    if (cartItemsContainer) {
        cartItemsContainer.innerHTML = '';
        if (state.cart.length === 0) {
            cartItemsContainer.innerHTML = `<p class="empty-cart-msg">Your cart is empty.</p>`;
        } else {
            state.cart.forEach((item, index) => {
                const li = document.createElement('div');
                li.className = 'cart-item';
                li.innerHTML = `
                    <div class="cart-item-img">
                        <img src="${item.image}" alt="${item.title}">
                    </div>
                    <div class="cart-item-details">
                        <h4>${item.title}</h4>
                        <p>${item.price}</p>
                        <div class="cart-qty-controls">
                            <button onclick="updateQuantity(${index}, -1)">-</button>
                            <span>${item.quantity}</span>
                            <button onclick="updateQuantity(${index}, 1)">+</button>
                        </div>
                    </div>
                    <button class="cart-remove-btn" onclick="removeFromCart(${index})">&times;</button>
                `;
                cartItemsContainer.appendChild(li);
            });
        }
    }

    if (cartSubtotal) {
        cartSubtotal.textContent = state.currency + total.toLocaleString();
    }
}

function openCartDrawer() {
    document.querySelector('.cart-drawer').classList.add('open');
    document.querySelector('.cart-overlay').classList.add('open');
}

function closeCartDrawer() {
    document.querySelector('.cart-drawer').classList.remove('open');
    document.querySelector('.cart-overlay').classList.remove('open');
}

// --- Event Listeners ---
function setupEventListeners() {


    // Mobile Menu
    const menuToggle = document.querySelector('.menu-toggle');
    const mobileNav = document.querySelector('.mobile-nav');
    if (menuToggle && mobileNav) {
        menuToggle.addEventListener('click', () => {
            mobileNav.classList.toggle('active');
            const icon = menuToggle.querySelector('i');
            if (mobileNav.classList.contains('active')) {
                icon.classList.replace('fa-bars', 'fa-times');
            } else {
                icon.classList.replace('fa-times', 'fa-bars');
            }
        });
    }

    // Cart Drawer Toggles
    document.querySelectorAll('.cart-link').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            openCartDrawer();
        });
    });

    const closeCartBtn = document.querySelector('.close-cart');
    if (closeCartBtn) closeCartBtn.addEventListener('click', closeCartDrawer);

    const cartOverlay = document.querySelector('.cart-overlay');
    if (cartOverlay) cartOverlay.addEventListener('click', closeCartDrawer);

    // Fetch and Render Products
    fetchProducts();
}

async function fetchProducts() {
    try {
        const productGrid = document.querySelector('.product-grid');
        if (!productGrid) return; // Only run on pages with product grid

        const res = await fetch('http://localhost:3000/api/products');
        const products = await res.json();

        productGrid.innerHTML = ''; // Clear existing static content

        if (products.length === 0) {
            productGrid.innerHTML = '<p>No products found.</p>';
            return;
        }

        products.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card';
            card.innerHTML = `
                <div class="product-img-box">
                    <img src="${product.image}" alt="${product.name}" class="prod-img">
                    <div class="out-of-stock-overlay" style="display: none;">
                        <span class="badge out-of-stock">Sold Out</span>
                    </div>
                </div>
                <h3 class="product-name">${product.name}</h3>
                <span class="product-price">${product.price}</span>
                <button class="add-to-cart-btn">Add to Cart</button>
            `;

            // Add Event Listener for this card
            card.addEventListener('click', (e) => {
                if (e.target.closest('.add-to-cart-btn')) {
                    e.preventDefault();
                    e.stopPropagation();
                    addToCart({ title: product.name, price: product.price, image: product.image, quantity: 1 });
                } else {
                    localStorage.setItem('selectedProduct', JSON.stringify({ image: product.image, title: product.name, price: product.price, description: product.description }));
                    window.location.href = 'product.html';
                }
            });

            productGrid.appendChild(card);
        });

    } catch (err) {
        console.error('Error fetching products:', err);
    }
}

// Product Details Page (Simplified for now, relies on localStorage passed from click)
if (window.location.pathname.includes('product.html')) {
    const productData = JSON.parse(localStorage.getItem('selectedProduct'));
    if (productData && document.getElementById('detail-title')) {
        document.getElementById('detail-img').src = productData.image;
        document.getElementById('detail-title').innerText = productData.title;
        document.getElementById('detail-price').innerText = productData.price;
        // Optionally set description if element exists
    }

    // Add to Cart on Detail Page
    const addBtn = document.querySelector('.btn-primary-add');
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            const title = document.getElementById('detail-title').innerText;
            const price = document.getElementById('detail-price').innerText;
            const img = document.getElementById('detail-img').src;
            const qtyInput = document.querySelector('.quantity-selector input');
            const quantity = qtyInput ? parseInt(qtyInput.value) : 1;

            addToCart({ title, price, image: img, quantity });
        });
    }

    // Quantity Selector
    const qtySelectors = document.querySelectorAll('.quantity-selector');
    qtySelectors.forEach(selector => {
        const input = selector.querySelector('input');
        const btns = selector.querySelectorAll('button');
        if (btns.length === 2 && input) {
            btns[0].addEventListener('click', () => {
                if (input.value > 1) input.value = parseInt(input.value) - 1;
            });
            btns[1].addEventListener('click', () => {
                input.value = parseInt(input.value) + 1;
            });
        }
    });
}
