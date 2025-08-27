// Initialize the data layer if it doesn't exist
window.dataLayer = window.dataLayer || [];

// Data Layer Helper Functions
const DataLayerHelper = {
    // Push event to data layer
    pushEvent: function(eventName, eventData = {}) {
        window.dataLayer.push({
            event: eventName,
            ...eventData,
            timestamp: new Date().toISOString()
        });
        console.log(`Event pushed to dataLayer: ${eventName}`, eventData);
    },
    
    // Check if data layer exists
    exists: function() {
        return typeof window.dataLayer !== 'undefined';
    },
    
    // Clear data layer
    clear: function() {
        window.dataLayer = [];
    },
    
    // Get current data layer state
    getState: function() {
        return [...window.dataLayer];
    }
};

// E-commerce specific events
const ShopEasyTracking = {
    // Track product view
    viewProduct: function(product) {
        DataLayerHelper.pushEvent('view_item', {
            item: {
                id: product.id,
                name: product.name,
                price: product.price,
                category: product.category
            }
        });
    },
    
    // Track add to cart
    addToCart: function(product, quantity) {
        DataLayerHelper.pushEvent('add_to_cart', {
            item: {
                id: product.id,
                name: product.name,
                price: product.price,
                category: product.category,
                quantity: quantity
            }
        });
    },
    
    // Track remove from cart
    removeFromCart: function(productId, quantity) {
        const product = products.find(p => p.id === productId);
        if (product) {
            DataLayerHelper.pushEvent('remove_from_cart', {
                item: {
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    category: product.category,
                    quantity: quantity
                }
            });
        }
    },
    
    // Track checkout
    beginCheckout: function(cart) {
        const items = cart.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price,
            category: item.category,
            quantity: item.quantity
        }));
        
        const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        const shipping = subtotal > 0 ? 10 : 0;
        const total = subtotal + shipping;
        
        DataLayerHelper.pushEvent('begin_checkout', {
            items: items,
            value: total,
            currency: 'USD'
        });
    },
    
    // Track purchase
    purchase: function(orderDetails, cart) {
        const items = cart.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price,
            category: item.category,
            quantity: item.quantity
        }));
        
        DataLayerHelper.pushEvent('purchase', {
            transaction_id: orderDetails.orderNumber,
            value: parseFloat(orderDetails.total),
            shipping: 10.00,
            currency: 'USD',
            items: items
        });
    },
    
    // Track page view
    pageView: function(pageTitle, pageType) {
        DataLayerHelper.pushEvent('page_view', {
            page_title: pageTitle,
            page_type: pageType,
            page_path: window.location.pathname
        });
    },
    
    // Track filter use
    useFilter: function(filterType, filterValue) {
        DataLayerHelper.pushEvent('use_filter', {
            filter_type: filterType,
            filter_value: filterValue
        });
    }
};

// Initialize tracking on page load
document.addEventListener('DOMContentLoaded', function() {
    // Track page view on load
    const pageTitle = document.title;
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    let pageType = 'other';
    if (currentPage === 'index.html' || currentPage === '') {
        pageType = 'home';
    } else if (currentPage === 'shop.html') {
        pageType = 'category';
    } else if (currentPage === 'cart.html') {
        pageType = 'cart';
    } else if (currentPage === 'thankyou.html') {
        pageType = 'purchase_confirmation';
    }
    
    ShopEasyTracking.pageView(pageTitle, pageType);
    
    // Add listeners based on page
    if (currentPage === 'shop.html') {
        // Listen for filter changes
        document.querySelectorAll('input[name="category"]').forEach(checkbox => {
            checkbox.addEventListener('change', function() {
                if (this.checked) {
                    ShopEasyTracking.useFilter('category', this.value);
                }
            });
        });
        
        // Listen for price filter changes
        const filterBtn = document.querySelector('.filter-section .btn');
        if (filterBtn) {
            filterBtn.addEventListener('click', function() {
                const minPrice = document.getElementById('min-price').value || 0;
                const maxPrice = document.getElementById('max-price').value || 'max';
                ShopEasyTracking.useFilter('price', `${minPrice}-${maxPrice}`);
            });
        }
        
        // Listen for sort changes
        const sortSelect = document.getElementById('sort-select');
        if (sortSelect) {
            sortSelect.addEventListener('change', function() {
                ShopEasyTracking.useFilter('sort', this.value);
            });
        }
    }
    
    if (currentPage === 'thankyou.html') {
        // Track purchase completion
        const orderDetailsString = localStorage.getItem('shopEasyOrderDetails');
        const cartString = localStorage.getItem('shopEasyCart');
        
        if (orderDetailsString && cartString) {
            const orderDetails = JSON.parse(orderDetailsString);
            const cart = JSON.parse(cartString);
            
            ShopEasyTracking.purchase(orderDetails, cart);
        }
    }
});

// Modified addToCart function to include tracking
function addToCartWithTracking(productId) {
    const product = products.find(p => p.id === productId);
    
    // Check if product already in cart
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
        ShopEasyTracking.addToCart(product, 1);
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
        ShopEasyTracking.addToCart(product, 1);
    }
    
    // Save cart to local storage
    saveCart(cart);
    
    // Update cart count
    updateCartCount();
    
    // Show notification
    alert(`${product.name} added to cart!`);
}

// Export the helper for global use
window.DataLayerHelper = DataLayerHelper;
window.ShopEasyTracking = ShopEasyTracking;

// Check if data layer exists and log to console
console.log('Data Layer exists:', DataLayerHelper.exists());