// Products data
const products = [
    {
        id: 1,
        name: "Wireless Headphones",
        price: 89.99,
        image: "./assets/Wireless headphone.jpeg",
        category: "electronics"
    },
    {
        id: 2,
        name: "Smartphone",
        price: 699.99,
        image: "./assets/Smartphone.webp",
        category: "electronics"
    },
    {
        id: 3,
        name: "Smart Watch",
        price: 199.99,
        image: "./assets/Smartwatch.webp",
        category: "electronics"
    },
    {
        id: 4,
        name: "Men's Jacket",
        price: 24.99,
        image: "./assets/Mens Jacket.webp",
        category: "clothing"
    },
    {
        id: 5,
        name: "Plazzo",
        price: 49.99,
        image: "./assets/Plazzo.jpg",
        category: "clothing"
    },
    {
        id: 6,
        name: "Running Shoes",
        price: 79.99,
        image: "./assets/Running shoes.jpg",
        category: "clothing"
    },
    {
        id: 7,
        name: "Coffee Maker",
        price: 129.99,
        image: "./assets/coffie-maker.webp",
        category: "home"
    },
    {
        id: 8,
        name: "Bedding Set",
        price: 89.99,
        image: "./assets/Bedding Set.jpg",
        category: "home"
    },
    {
        id: 9,
        name: "Face Cream",
        price: 34.99,
        image: "./assets/Facecream.webp",
        category: "beauty"
    },
    {
        id: 10,
        name: "Perfume",
        price: 59.99,
        image: "./assets/Perfume.webp",
        category: "beauty"
    }
];

// Local Storage Functions
function saveCart(cart) {
    localStorage.setItem('shopEasyCart', JSON.stringify(cart));
}

function getCart() {
    const cart = localStorage.getItem('shopEasyCart');
    return cart ? JSON.parse(cart) : [];
}

// Cart Array
let cart = getCart();

// Common DOM Elements
const cartCountElement = document.querySelector('.cart-count');

// Function to create product card
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    
    card.innerHTML = `
        <div class="product-image">
            <img src="${product.image}" alt="${product.name}">
        </div>
        <div class="product-info">
            <h3 class="product-title">${product.name}</h3>
            <p class="product-price">$${product.price.toFixed(2)}</p>
            <button class="btn add-to-cart" data-id="${product.id}">Add to Cart</button>
        </div>
    `;
    
    // Add event listener to Add to Cart button
    card.querySelector('.add-to-cart').addEventListener('click', function() {
        const productId = parseInt(this.getAttribute('data-id'));
        addToCart(productId);
    });
    
    return card;
}

// Function to add product to cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    
    // Check if product already in cart
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }
    
    // Save cart to local storage
    saveCart(cart);
    
    // Update cart count
    updateCartCount();
    
    // Show notification
    alert(`${product.name} added to cart!`);
}

// Function to update cart count
function updateCartCount() {
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    if (cartCountElement) {
        cartCountElement.textContent = totalItems;
    }
}

// Initialize the cart count on page load
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    
    // Initialize page-specific functionality
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    if (currentPage === 'index.html' || currentPage === '') {
        initHomePage();
    } else if (currentPage === 'shop.html') {
        initShopPage();
    } else if (currentPage === 'cart.html') {
        initCartPage();
    } else if (currentPage === 'thankyou.html') {
        initThankYouPage();
    }
});

// Home Page Initialization
function initHomePage() {
    const featuredProductsGrid = document.querySelector('.featured-products .product-grid');
    if (featuredProductsGrid) {
        // Display featured products (random selection of 4)
        const shuffled = [...products].sort(() => 0.5 - Math.random());
        const featured = shuffled.slice(0, 4);
        displayProducts(featuredProductsGrid, featured);
    }
}

// Function to display products
function displayProducts(productContainer, productList) {
    if (!productContainer) return;
    
    productContainer.innerHTML = '';
    
    productList.forEach(product => {
        const card = createProductCard(product);
        productContainer.appendChild(card);
    });
}

// Shop Page Initialization
function initShopPage() {
    const shopProductsGrid = document.getElementById('shop-products');
    const productCountElement = document.getElementById('product-count');
    
    if (shopProductsGrid) {
        // Display all products initially
        displayProducts(shopProductsGrid, products);
        
        if (productCountElement) {
            productCountElement.textContent = products.length;
        }
        
        // Add event listeners for filters
        document.querySelectorAll('input[name="category"]').forEach(checkbox => {
            checkbox.addEventListener('change', function() {
                if (this.value === 'all' && this.checked) {
                    // If "All" is checked, uncheck others
                    document.querySelectorAll('input[name="category"]').forEach(cb => {
                        if (cb.value !== 'all') {
                            cb.checked = false;
                        }
                    });
                } else if (this.checked) {
                    // If any other category is checked, uncheck "All"
                    document.querySelector('input[name="category"][value="all"]').checked = false;
                } else if (!Array.from(document.querySelectorAll('input[name="category"]:checked')).length) {
                    // If no category is checked, check "All"
                    document.querySelector('input[name="category"][value="all"]').checked = true;
                }
                
                filterProducts();
            });
        });
        
        // Add event listener for price filter
        const filterBtn = document.querySelector('.filter-section .btn');
        if (filterBtn) {
            filterBtn.addEventListener('click', filterProducts);
        }
        
        // Add event listener for sort select
        const sortSelect = document.getElementById('sort-select');
        if (sortSelect) {
            sortSelect.addEventListener('change', filterProducts);
        }
    }
}

// Function to filter products
function filterProducts() {
    const shopProductsGrid = document.getElementById('shop-products');
    const productCountElement = document.getElementById('product-count');
    
    if (!shopProductsGrid) return;
    
    const selectedCategories = Array.from(document.querySelectorAll('input[name="category"]:checked'))
        .map(checkbox => checkbox.value);
    
    const minPrice = parseFloat(document.getElementById('min-price').value) || 0;
    const maxPrice = parseFloat(document.getElementById('max-price').value) || Number.MAX_VALUE;
    
    let filteredProducts = products;
    
    // Filter by category
    if (!selectedCategories.includes('all')) {
        filteredProducts = filteredProducts.filter(product => selectedCategories.includes(product.category));
    }
    
    // Filter by price
    filteredProducts = filteredProducts.filter(product => product.price >= minPrice && product.price <= maxPrice);
    
    // Update product count
    if (productCountElement) {
        productCountElement.textContent = filteredProducts.length;
    }
    
    // Sort products
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
        const sortValue = sortSelect.value;
        
        switch (sortValue) {
            case 'price-low':
                filteredProducts.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                filteredProducts.sort((a, b) => b.price - a.price);
                break;
            case 'name':
                filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
                break;
            default:
                // Default sorting (by id)
                filteredProducts.sort((a, b) => a.id - b.id);
        }
    }
    
    // Display filtered products
    displayProducts(shopProductsGrid, filteredProducts);
}

// Cart Page Initialization
function initCartPage() {
    const cartTableBody = document.getElementById('cart-table-body');
    const emptyCartElement = document.getElementById('empty-cart');
    const cartItemsElement = document.getElementById('cart-items');
    const cartSubtotalElement = document.getElementById('cart-subtotal');
    const cartShippingElement = document.getElementById('cart-shipping');
    const cartTotalElement = document.getElementById('cart-total');
    const checkoutButton = document.getElementById('checkout-button');
    
    if (cartTableBody) {
        updateCartDisplay();
        
        // Add event listener for checkout button
        if (checkoutButton) {
            checkoutButton.addEventListener('click', function() {
                // Store order details in local storage for thank you page
                const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
                const shipping = subtotal > 0 ? 10 : 0;
                const total = subtotal + shipping;
                
                const orderDetails = {
                    orderNumber: generateOrderNumber(),
                    orderDate: new Date().toLocaleDateString(),
                    total: total.toFixed(2)
                };
                
                localStorage.setItem('shopEasyOrderDetails', JSON.stringify(orderDetails));
                
                // Clear the cart after checkout
                cart = [];
                saveCart(cart);
                
                // Redirect to thank you page
                window.location.href = 'thankyou.html';
            });
        }
    }
    
    function updateCartDisplay() {
        // Update cart count
        updateCartCount();
        
        // Show/hide empty cart message
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        
        if (emptyCartElement && cartItemsElement) {
            if (totalItems === 0) {
                emptyCartElement.style.display = 'block';
                cartItemsElement.style.display = 'none';
            } else {
                emptyCartElement.style.display = 'none';
                cartItemsElement.style.display = 'block';
            }
        }
        
        if (!cartTableBody) return;
        
        // Update cart items
        cartTableBody.innerHTML = '';
        
        cart.forEach(item => {
            const row = document.createElement('tr');
            
            row.innerHTML = `
                <td>
                    <div class="cart-product">
                        <div class="cart-product-image">
                            <img src="${item.image}" alt="${item.name}">
                        </div>
                        <div>
                            <h4>${item.name}</h4>
                        </div>
                    </div>
                </td>
                <td>$${item.price.toFixed(2)}</td>
                <td>
                    <div class="quantity-controls">
                        <button class="quantity-btn decrease" data-id="${item.id}">-</button>
                        <input type="text" class="quantity-input" value="${item.quantity}" readonly>
                        <button class="quantity-btn increase" data-id="${item.id}">+</button>
                    </div>
                </td>
                <td>$${(item.price * item.quantity).toFixed(2)}</td>
                <td>
                    <button class="remove-btn" data-id="${item.id}">Remove</button>
                </td>
            `;
            
            cartTableBody.appendChild(row);
        });
        
        // Add event listeners to quantity buttons
        document.querySelectorAll('.quantity-btn.decrease').forEach(btn => {
            btn.addEventListener('click', function() {
                const productId = parseInt(this.getAttribute('data-id'));
                decreaseQuantity(productId);
            });
        });
        
        document.querySelectorAll('.quantity-btn.increase').forEach(btn => {
            btn.addEventListener('click', function() {
                const productId = parseInt(this.getAttribute('data-id'));
                increaseQuantity(productId);
            });
        });
        
        // Add event listeners to remove buttons
        document.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const productId = parseInt(this.getAttribute('data-id'));
                removeFromCart(productId);
            });
        });
        
        // Update cart summary
        updateCartSummary();
    }
    
    // Function to increase item quantity
    function increaseQuantity(productId) {
        const item = cart.find(item => item.id === productId);
        if (item) {
            item.quantity += 1;
            saveCart(cart);
            updateCartDisplay();
        }
    }
    
    // Function to decrease item quantity
    function decreaseQuantity(productId) {
        const item = cart.find(item => item.id === productId);
        if (item) {
            item.quantity -= 1;
            if (item.quantity <= 0) {
                removeFromCart(productId);
            } else {
                saveCart(cart);
                updateCartDisplay();
            }
        }
    }
    
    // Function to remove item from cart
    function removeFromCart(productId) {
        cart = cart.filter(item => item.id !== productId);
        saveCart(cart);
        updateCartDisplay();
    }
    
    // Function to update cart summary
    function updateCartSummary() {
        if (!cartSubtotalElement || !cartShippingElement || !cartTotalElement) return;
        
        const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        const shipping = subtotal > 0 ? 10 : 0;
        const total = subtotal + shipping;
        
        cartSubtotalElement.textContent = `$${subtotal.toFixed(2)}`;
        cartShippingElement.textContent = `$${shipping.toFixed(2)}`;
        cartTotalElement.textContent = `$${total.toFixed(2)}`;
    }
}

// Generate random order number
function generateOrderNumber() {
    return 'ORD-' + Math.floor(100000 + Math.random() * 900000);
}

// Thank You Page Initialization
function initThankYouPage() {
    const orderNumberElement = document.getElementById('order-number');
    const orderDateElement = document.getElementById('order-date');
    const orderTotalElement = document.getElementById('order-total');
    
    if (orderNumberElement && orderDateElement && orderTotalElement) {
        // Get order details from local storage
        const orderDetailsString = localStorage.getItem('shopEasyOrderDetails');
        
        if (orderDetailsString) {
            const orderDetails = JSON.parse(orderDetailsString);
            
            orderNumberElement.textContent = orderDetails.orderNumber;
            orderDateElement.textContent = orderDetails.orderDate;
            orderTotalElement.textContent = `$${orderDetails.total}`;
            
            // Clear order details from local storage after displaying them
            // Uncomment this if you want to clear it after viewing
            // localStorage.removeItem('shopEasyOrderDetails');
        } else {
            // If no order details found, user might have accessed the page directly
            // You can handle this case if needed (e.g., redirect to home)
            console.log('No order details found in localStorage');
        }
    }
}