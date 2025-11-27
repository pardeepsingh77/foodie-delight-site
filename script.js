// Food data
const foodData = [
    {
        id: 1,
        name: "Margherita Pizza",
        price: 1078.17,
        category: "pizza",
        image: "img/food/p1.jpg",
        description: "Classic pizza with tomato sauce, mozzarella, and basil"
    },
    {
        id: 2,
        name: "Pepperoni Pizza",
        price: 1244.17,
        category: "pizza",
        image: "img/category/pizza.jpg",
        description: "Pizza topped with pepperoni and mozzarella cheese"
    },
    {
        id: 3,
        name: "Cheeseburger",
        price: 829.17,
        category: "burger",
        image: "img/food/b1.jpg",
        description: "Juicy beef burger with cheese, lettuce, and tomato"
    },
    {
        id: 4,
        name: "Chicken Burger",
        price: 912.17,
        category: "burger",
        image: "img/category/burger.jpg",
        description: "Grilled chicken breast with special sauce"
    },
    {
        id: 5,
        name: "Club Sandwich",
        price: 746.17,
        category: "sandwich",
        image: "img/food/s1.jpg",
        description: "Triple-decker sandwich with turkey, bacon, and vegetables"
    },
    {
        id: 6,
        name: "Veggie Sandwich",
        price: 663.17,
        category: "sandwich",
        image: "img/category/sandwich.jpg",
        description: "Fresh vegetables with hummus and sprouts"
    }
];

// Cart array
let cart = [];

// DOM Elements
const cartLink = document.getElementById('cartLink');
const cartModal = document.getElementById('cartModal');
const closeCart = document.getElementById('closeCart');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const cartCount = document.querySelector('.cart-count');
const featuredFoods = document.getElementById('featuredFoods');
const checkoutBtn = document.getElementById('checkoutBtn');

// Toaster Notification System
function showToaster(message, type = 'success', duration = 3000) {
    // Create toaster container if it doesn't exist
    let toasterContainer = document.getElementById('toasterContainer');
    if (!toasterContainer) {
        toasterContainer = document.createElement('div');
        toasterContainer.id = 'toasterContainer';
        document.body.appendChild(toasterContainer);
    }
    
    // Create toaster element
    const toaster = document.createElement('div');
    toaster.className = `toaster toaster-${type}`;
    
    // Add icon based on type
    let icon = '';
    switch(type) {
        case 'success':
            icon = '<i class="fas fa-check-circle"></i>';
            break;
        case 'error':
            icon = '<i class="fas fa-exclamation-circle"></i>';
            break;
        case 'info':
            icon = '<i class="fas fa-info-circle"></i>';
            break;
        case 'warning':
            icon = '<i class="fas fa-exclamation-triangle"></i>';
            break;
    }
    
    toaster.innerHTML = `
        <div class="toaster-content">
            <span class="toaster-icon">${icon}</span>
            <span class="toaster-message">${message}</span>
            <button class="toaster-close" onclick="this.parentElement.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    // Add to container
    toasterContainer.appendChild(toaster);
    
    // Trigger animation
    setTimeout(() => {
        toaster.classList.add('show');
    }, 10);
    
    // Auto remove after duration
    setTimeout(() => {
        toaster.classList.remove('show');
        setTimeout(() => {
            if (toaster.parentElement) {
                toaster.remove();
            }
        }, 300);
    }, duration);
}

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    loadCartFromLocalStorage();
    displayFeaturedFoods();
    
    // Initially hide cart link if empty
    const cartLinkElement = document.getElementById('cartLink');
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    if (cartLinkElement && totalItems === 0) {
        cartLinkElement.classList.add('cart-hidden');
    }
    
    updateCartUI();
    
    // Event Listeners
    if (cartLink) {
        cartLink.addEventListener('click', function(e) {
            e.preventDefault();
            openCart();
        });
    }
    closeCart.addEventListener('click', closeCartModal);
    checkoutBtn.addEventListener('click', checkout);
    
    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target === cartModal) {
            closeCartModal();
        }
    });
    
    // Category card click handlers
    document.querySelectorAll('.category-card').forEach(card => {
        card.addEventListener('click', function() {
            const category = this.getAttribute('data-category');
            if (category) {
                window.location.href = `menu.html?category=${category}`;
            }
        });
    });
});

// Display featured foods
function displayFeaturedFoods() {
    featuredFoods.innerHTML = '';
    
    // Get first 3 items as featured
    const featuredItems = foodData.slice(0, 3);
    
    featuredItems.forEach(food => {
        const foodCard = document.createElement('div');
        foodCard.className = 'food-card';
        foodCard.innerHTML = `
            <img src="${food.image}" alt="${food.name}">
            <div class="food-info">
                <h3>${food.name}</h3>
                <p>${food.description}</p>
                <span class="price">₹${food.price.toFixed(2)}</span>
                <button class="add-to-cart" data-id="${food.id}">Add to Cart</button>
            </div>
        `;
        featuredFoods.appendChild(foodCard);
    });
    
    // Add event listeners to add to cart buttons
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', function() {
            const foodId = parseInt(this.getAttribute('data-id'));
            addToCart(foodId);
        });
    });
}

// Add item to cart
function addToCart(foodId) {
    const food = foodData.find(item => item.id === foodId);
    
    if (food) {
        // Check if item already in cart
        const existingItem = cart.find(item => item.id === foodId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                id: food.id,
                name: food.name,
                price: food.price,
                image: food.image,
                quantity: 1
            });
        }
        
        saveCartToLocalStorage();
        updateCartUI();
        
        // Show confirmation
        showToaster(`${food.name} added to cart!`, 'success');
    }
}

// Remove item from cart
function removeFromCart(foodId) {
    cart = cart.filter(item => item.id !== foodId);
    saveCartToLocalStorage();
    updateCartUI();
}

// Update item quantity
function updateQuantity(foodId, change) {
    const item = cart.find(item => item.id === foodId);
    
    if (item) {
        item.quantity += change;
        
        if (item.quantity <= 0) {
            removeFromCart(foodId);
        } else {
            saveCartToLocalStorage();
            updateCartUI();
        }
    }
}

// Update cart UI
function updateCartUI() {
    // Update cart count
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        cartCount.textContent = totalItems;
    }
    
    // Show/hide cart link with animation
    const cartLinkElement = document.getElementById('cartLink');
    if (cartLinkElement) {
        if (totalItems === 0) {
            // Hide cart link when empty
            cartLinkElement.classList.remove('cart-visible');
            cartLinkElement.classList.add('cart-hidden');
        } else {
            // Show cart link with animation when items are added
            const wasHidden = cartLinkElement.classList.contains('cart-hidden');
            cartLinkElement.classList.remove('cart-hidden');
            cartLinkElement.classList.add('cart-visible');
            
            // Add popup animation if it was hidden before
            if (wasHidden) {
                cartLinkElement.classList.add('cart-popup');
                setTimeout(() => {
                    cartLinkElement.classList.remove('cart-popup');
                }, 600);
            }
        }
    }
    
    // Update cart modal
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    if (cart.length === 0) {
        if (cartItems) {
            cartItems.innerHTML = '<p class="empty-cart-message">Your cart is empty</p>';
        }
        if (cartTotal) {
            cartTotal.textContent = '0.00';
        }
        return;
    }
    
    if (cartItems) {
        cartItems.innerHTML = '';
    }
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="item-image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="item-info">
                <h4>${item.name}</h4>
                <p class="item-price">₹${item.price.toFixed(2)} each</p>
            </div>
            <div class="item-quantity">
                <button class="quantity-btn minus" data-id="${item.id}">-</button>
                <span class="quantity">${item.quantity}</span>
                <button class="quantity-btn plus" data-id="${item.id}">+</button>
            </div>
            <p class="item-total">₹${itemTotal.toFixed(2)}</p>
            <button class="remove-item" data-id="${item.id}"><i class="fas fa-trash"></i></button>
        `;
        
        if (cartItems) {
            cartItems.appendChild(cartItem);
        }
    });
    
    if (cartTotal) {
        cartTotal.textContent = total.toFixed(2);
    }
    
    // Add event listeners to cart buttons
    document.querySelectorAll('.quantity-btn.minus').forEach(button => {
        button.addEventListener('click', function() {
            const foodId = parseInt(this.getAttribute('data-id'));
            updateQuantity(foodId, -1);
        });
    });
    
    document.querySelectorAll('.quantity-btn.plus').forEach(button => {
        button.addEventListener('click', function() {
            const foodId = parseInt(this.getAttribute('data-id'));
            updateQuantity(foodId, 1);
        });
    });
    
    document.querySelectorAll('.remove-item').forEach(button => {
        button.addEventListener('click', function() {
            const foodId = parseInt(this.getAttribute('data-id'));
            removeFromCart(foodId);
        });
    });
}

// Open cart modal
function openCart() {
    const cartModal = document.getElementById('cartModal');
    if (cartModal) {
        cartModal.style.display = 'flex';
    }
}

// Close cart modal
function closeCartModal() {
    const cartModal = document.getElementById('cartModal');
    if (cartModal) {
        cartModal.style.display = 'none';
    }
}

// Checkout function
function checkout() {
    if (cart.length === 0) {
        showToaster('Your cart is empty!', 'warning');
        return;
    }
    
    // Show payment modal
    showPaymentModal();
}

// Show payment modal
function showPaymentModal() {
    // Create modal if it doesn't exist
    let paymentModal = document.getElementById('paymentModal');
    if (!paymentModal) {
        paymentModal = document.createElement('div');
        paymentModal.id = 'paymentModal';
        paymentModal.className = 'cart-modal';
        paymentModal.innerHTML = `
            <div class="cart-content payment-modal-content">
                <div class="cart-header">
                    <h2>Payment</h2>
                    <span class="close-btn" id="closePayment">&times;</span>
                </div>
                <div class="cart-body">
                    <div class="payment-info">
                        <div class="order-summary">
                            <h3>Order Summary</h3>
                            <div class="summary-items" id="paymentSummaryItems"></div>
                            <div class="summary-total">
                                <strong>Total: ₹<span id="paymentTotal">0.00</span></strong>
                            </div>
                        </div>
                        <div class="payment-methods">
                            <h3>Select Payment Method</h3>
                            <div class="card-options">
                                <div class="card-option" data-card="visa">
                                    <i class="fab fa-cc-visa"></i>
                                    <span>Visa</span>
                                </div>
                                <div class="card-option" data-card="mastercard">
                                    <i class="fab fa-cc-mastercard"></i>
                                    <span>Mastercard</span>
                                </div>
                                <div class="card-option" data-card="amex">
                                    <i class="fab fa-cc-amex"></i>
                                    <span>American Express</span>
                                </div>
                                <div class="card-option" data-card="paypal">
                                    <i class="fab fa-cc-paypal"></i>
                                    <span>PayPal</span>
                                </div>
                            </div>
                            <div class="selected-card" id="selectedCard">
                                <p>Please select a payment method</p>
                            </div>
                        </div>
                    </div>
                    <div class="payment-footer">
                        <button class="btn-secondary" id="abortPayment">Abort</button>
                        <button class="btn-primary" id="payBtn" disabled>Pay</button>
                    </div>
                    <div class="payment-animation-overlay" id="paymentAnimation">
                        <div class="payment-animation-content">
                            <div class="payment-loader"></div>
                            <p class="payment-status-text">Processing payment...</p>
                        </div>
                    </div>
                    <div class="payment-animation-overlay" id="cancelAnimation">
                        <div class="payment-animation-content">
                            <div class="cancel-loader"></div>
                            <p class="payment-status-text">Cancelling payment...</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(paymentModal);
        
        // Add event listeners
        document.getElementById('closePayment').addEventListener('click', closePaymentModal);
        document.getElementById('abortPayment').addEventListener('click', abortPayment);
        document.getElementById('payBtn').addEventListener('click', processPayment);
        
        // Card selection
        document.querySelectorAll('.card-option').forEach(option => {
            option.addEventListener('click', function() {
                document.querySelectorAll('.card-option').forEach(opt => opt.classList.remove('active'));
                this.classList.add('active');
                const cardType = this.getAttribute('data-card');
                const cardNames = {
                    'visa': 'Visa',
                    'mastercard': 'Mastercard',
                    'amex': 'American Express',
                    'paypal': 'PayPal'
                };
                document.getElementById('selectedCard').innerHTML = `
                    <p><i class="fab fa-cc-${cardType}"></i> ${cardNames[cardType]} selected</p>
                `;
                document.getElementById('payBtn').disabled = false;
            });
        });
        
        // Close modal when clicking outside
        window.addEventListener('click', function(event) {
            if (event.target === paymentModal) {
                closePaymentModal();
            }
        });
    }
    
    // Update payment summary
    updatePaymentSummary();
    
    // Reset card selection
    document.querySelectorAll('.card-option').forEach(opt => opt.classList.remove('active'));
    document.getElementById('selectedCard').innerHTML = '<p>Please select a payment method</p>';
    document.getElementById('payBtn').disabled = true;
    
    // Show modal
    paymentModal.style.display = 'flex';
}

// Update payment summary
function updatePaymentSummary() {
    const summaryItems = document.getElementById('paymentSummaryItems');
    const paymentTotal = document.getElementById('paymentTotal');
    
    summaryItems.innerHTML = '';
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const summaryItem = document.createElement('div');
        summaryItem.className = 'summary-item';
        summaryItem.innerHTML = `
            <span>${item.name} x ${item.quantity}</span>
            <span>₹${itemTotal.toFixed(2)}</span>
        `;
        summaryItems.appendChild(summaryItem);
    });
    
    paymentTotal.textContent = total.toFixed(2);
}

// Close payment modal
function closePaymentModal() {
    const paymentModal = document.getElementById('paymentModal');
    if (paymentModal) {
        paymentModal.style.display = 'none';
    }
}

// Abort payment with animation
function abortPayment() {
    const cancelAnimation = document.getElementById('cancelAnimation');
    const paymentStatusText = cancelAnimation.querySelector('.payment-status-text');
    const cancelLoader = cancelAnimation.querySelector('.cancel-loader');
    const paymentModal = document.getElementById('paymentModal');
    
    // Scroll to top of modal
    const cartBody = paymentModal?.querySelector('.cart-body');
    if (cartBody) {
        cartBody.scrollTo({ top: 0, behavior: 'smooth' });
    }
    
    // Disable buttons during cancellation
    document.getElementById('payBtn').disabled = true;
    document.getElementById('abortPayment').disabled = true;
    document.getElementById('closePayment').style.pointerEvents = 'none';
    
    // Show cancellation animation overlay
    cancelAnimation.classList.add('active');
    
    // Simulate cancellation process with animation stages
    setTimeout(() => {
        paymentStatusText.textContent = 'Cancelling transaction...';
    }, 500);
    
    setTimeout(() => {
        // Change loader to cancel icon
        cancelLoader.classList.remove('cancel-loader');
        cancelLoader.classList.add('cancel-success');
        cancelLoader.innerHTML = '<i class="fas fa-times"></i>';
        paymentStatusText.textContent = 'Payment cancelled!';
    }, 1500);
    
    // Close modal and show notification after animation
    setTimeout(() => {
        // Close payment modal
        closePaymentModal();
        
        // Close cart modal as well
        closeCartModal();
        
        // Show cancellation toaster
        showToaster('Payment cancelled successfully', 'info', 3000);
        
        // Reset animation for next time
        setTimeout(() => {
            cancelAnimation.classList.remove('active');
            cancelLoader.classList.remove('cancel-success');
            cancelLoader.classList.add('cancel-loader');
            cancelLoader.innerHTML = '';
            paymentStatusText.textContent = 'Cancelling payment...';
            
            // Re-enable close button
            const closeBtn = document.getElementById('closePayment');
            if (closeBtn) {
                closeBtn.style.pointerEvents = 'auto';
            }
        }, 100);
    }, 2200);
}

// Process payment
function processPayment() {
    const paymentAnimation = document.getElementById('paymentAnimation');
    const paymentStatusText = paymentAnimation.querySelector('.payment-status-text');
    const paymentLoader = paymentAnimation.querySelector('.payment-loader');
    const paymentModal = document.getElementById('paymentModal');
    
    // Scroll to top of modal
    const cartBody = paymentModal?.querySelector('.cart-body');
    if (cartBody) {
        cartBody.scrollTo({ top: 0, behavior: 'smooth' });
    }
    
    // Disable buttons during payment
    document.getElementById('payBtn').disabled = true;
    document.getElementById('abortPayment').disabled = true;
    
    // Show animation overlay
    paymentAnimation.classList.add('active');
    
    // Simulate payment processing with animation stages
    setTimeout(() => {
        paymentStatusText.textContent = 'Verifying payment details...';
    }, 600);
    
    setTimeout(() => {
        paymentStatusText.textContent = 'Processing transaction...';
    }, 1400);
    
    setTimeout(() => {
        paymentStatusText.textContent = 'Confirming payment...';
    }, 2200);
    
    setTimeout(() => {
        // Change loader to success checkmark
        paymentLoader.classList.remove('payment-loader');
        paymentLoader.classList.add('payment-success');
        paymentLoader.innerHTML = '<i class="fas fa-check"></i>';
        paymentStatusText.textContent = 'Payment successful!';
    }, 3000);
    
    // Complete payment after animation
    setTimeout(() => {
        // Save order to localStorage
        const cartTotal = document.getElementById('cartTotal');
        const totalAmount = cartTotal ? parseFloat(cartTotal.textContent) : cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const order = {
            items: [...cart],
            total: totalAmount,
            timestamp: new Date().toISOString()
        };
        
        // Get existing orders or initialize empty array
        const orders = JSON.parse(localStorage.getItem('orders')) || [];
        orders.push(order);
        localStorage.setItem('orders', JSON.stringify(orders));
        
        // Close payment modal
        closePaymentModal();
        
        // Show success toaster
        showToaster('Payment successful! Order placed.', 'success', 4000);
        
        // Generate bill preview
        generateBillPreview(order);
        
        // Clear cart
        cart = [];
        saveCartToLocalStorage();
        updateCartUI();
        closeCartModal();
        
        // Reset animation for next time
        setTimeout(() => {
            paymentAnimation.classList.remove('active');
            paymentLoader.classList.remove('payment-success');
            paymentLoader.classList.add('payment-loader');
            paymentLoader.innerHTML = '';
            paymentStatusText.textContent = 'Processing payment...';
        }, 100);
    }, 3800);
}

// Generate bill preview
function generateBillPreview(order) {
    // Create bill content
    let billContent = `
=====================================
          FOODIE DELIGHT
      ORDER RECEIPT & BILL
=====================================

Date: ${new Date(order.timestamp).toLocaleString()}

Items:
-------------------------------------
`;
    
    order.items.forEach(item => {
        const itemTotal = (item.price * item.quantity).toFixed(2);
        billContent += `${item.name}
  Price: ₹${item.price.toFixed(2)} x ${item.quantity} = ₹${itemTotal}
-------------------------------------
`;
    });
    
    billContent += `
Total Amount: ₹${order.total.toFixed(2)}

=====================================
    Thank you for your order!
  Visit us again at Foodie Delight
=====================================
`;
    
    // Show bill preview modal
    showBillPreview(billContent, order);
}

// Show bill preview modal
function showBillPreview(billContent, order) {
    // Create modal if it doesn't exist
    let billModal = document.getElementById('billModal');
    if (!billModal) {
        billModal = document.createElement('div');
        billModal.id = 'billModal';
        billModal.className = 'cart-modal';
        billModal.innerHTML = `
            <div class="cart-content" style="width: 90%; max-width: 700px;">
                <div class="cart-header">
                    <h2>Order Bill Preview</h2>
                    <span class="close-btn" id="closeBill">&times;</span>
                </div>
                <div class="cart-body" style="padding: 20px;">
                    <div id="billPreview" style="white-space: pre-wrap; font-family: monospace; background: #f8f9fa; padding: 20px; border-radius: 5px; margin-bottom: 20px; max-height: 400px; overflow-y: auto;">
                        <!-- Bill content will be inserted here -->
                    </div>
                    <div class="cart-footer" style="display: flex; gap: 10px; justify-content: center;">
                        <button class="btn-primary" id="downloadTxt" style="background: #28a745;">Download as TXT</button>
                        <button class="btn-primary" id="downloadPdf" style="background: #dc3545;">Download as PDF</button>
                        <button class="btn-primary" id="closeBillBtn">Close</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(billModal);
        
        // Add event listeners
        document.getElementById('closeBill').addEventListener('click', () => {
            billModal.style.display = 'none';
        });
        
        document.getElementById('closeBillBtn').addEventListener('click', () => {
            billModal.style.display = 'none';
        });
        
        document.getElementById('downloadTxt').addEventListener('click', () => {
            downloadBillAsTxt(billContent, order);
        });
        
        document.getElementById('downloadPdf').addEventListener('click', () => {
            downloadBillAsPdf(billContent, order);
        });
        
        // Close modal when clicking outside
        window.addEventListener('click', function(event) {
            if (event.target === billModal) {
                billModal.style.display = 'none';
            }
        });
    }
    
    // Update bill content
    document.getElementById('billPreview').textContent = billContent;
    
    // Show modal
    billModal.style.display = 'flex';
}

// Download bill as TXT
function downloadBillAsTxt(billContent, order) {
    const blob = new Blob([billContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `foodie-delight-bill-${new Date(order.timestamp).getTime()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Download bill as PDF
function downloadBillAsPdf(billContent, order) {
    // For simplicity, we'll create a print-friendly version and trigger print
    // In a real application, you might use a library like jsPDF
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
        <head>
            <title>Foodie Delight Bill</title>
            <style>
                body { font-family: monospace; margin: 20px; }
                pre { white-space: pre-wrap; }
            </style>
        </head>
        <body>
            <pre>${billContent}</pre>
            <script>
                window.onload = function() {
                    window.print();
                }
            </script>
        </body>
        </html>
    `);
    printWindow.document.close();
}

// Save cart to localStorage
function saveCartToLocalStorage() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Load cart from localStorage
function loadCartFromLocalStorage() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
}

// Menu page functions
function displayMenuFoods(category = 'all') {
    const menuFoods = document.getElementById('menuFoods');
    if (!menuFoods) return;
    
    menuFoods.innerHTML = '';
    
    const filteredFoods = category === 'all' 
        ? foodData 
        : foodData.filter(food => food.category === category);
    
    filteredFoods.forEach(food => {
        const foodCard = document.createElement('div');
        foodCard.className = 'food-card';
        foodCard.innerHTML = `
            <img src="${food.image}" alt="${food.name}">
            <div class="food-info">
                <h3>${food.name}</h3>
                <p>${food.description}</p>
                <span class="price">₹${food.price.toFixed(2)}</span>
                <button class="add-to-cart" data-id="${food.id}">Add to Cart</button>
            </div>
        `;
        menuFoods.appendChild(foodCard);
    });
    
    // Add event listeners to add to cart buttons
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', function() {
            const foodId = parseInt(this.getAttribute('data-id'));
            addToCart(foodId);
        });
    });
}

// Filter functionality for menu page
function setupFilterButtons() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Get category and display foods
            const category = this.getAttribute('data-category');
            displayMenuFoods(category);
        });
    });
}

// Initialize menu page if on menu page
if (document.querySelector('.menu-page')) {
    document.addEventListener('DOMContentLoaded', function() {
        loadCartFromLocalStorage();
        
        // Initially hide cart link if empty
        const cartLinkElement = document.getElementById('cartLink');
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        if (cartLinkElement && totalItems === 0) {
            cartLinkElement.classList.add('cart-hidden');
        }
        
        updateCartUI();
        
        // Get category from URL parameter
        const urlParams = new URLSearchParams(window.location.search);
        const categoryParam = urlParams.get('category');
        
        // Display menu foods with category filter if provided
        if (categoryParam) {
            displayMenuFoods(categoryParam);
            // Activate the corresponding filter button
            const filterButton = document.querySelector(`.filter-btn[data-category="${categoryParam}"]`);
            if (filterButton) {
                document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
                filterButton.classList.add('active');
            }
        } else {
            displayMenuFoods();
        }
        
        setupFilterButtons();
        
        // Event Listeners
        const cartLink = document.getElementById('cartLink');
        const cartModal = document.getElementById('cartModal');
        const closeCart = document.getElementById('closeCart');
        const checkoutBtn = document.getElementById('checkoutBtn');
        
        if (cartLink) {
            cartLink.addEventListener('click', function(e) {
                e.preventDefault();
                openCart();
            });
        }
        
        if (closeCart) {
            closeCart.addEventListener('click', closeCartModal);
        }
        
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', checkout);
        }
        
        // Close modal when clicking outside
        if (cartModal) {
            window.addEventListener('click', function(event) {
                if (event.target === cartModal) {
                    closeCartModal();
                }
            });
        }
    });
}

// Initialize about page if on about page
if (document.querySelector('.about-page')) {
    document.addEventListener('DOMContentLoaded', function() {
        loadCartFromLocalStorage();
        
        // Initially hide cart link if empty
        const cartLinkElement = document.getElementById('cartLink');
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        if (cartLinkElement && totalItems === 0) {
            cartLinkElement.classList.add('cart-hidden');
        }
        
        updateCartUI();
        
        // Event Listeners
        const cartLink = document.getElementById('cartLink');
        const cartModal = document.getElementById('cartModal');
        const closeCart = document.getElementById('closeCart');
        const checkoutBtn = document.getElementById('checkoutBtn');
        
        if (cartLink) {
            cartLink.addEventListener('click', function(e) {
                e.preventDefault();
                openCart();
            });
        }
        
        if (closeCart) {
            closeCart.addEventListener('click', closeCartModal);
        }
        
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', checkout);
        }
        
        // Close modal when clicking outside
        if (cartModal) {
            window.addEventListener('click', function(event) {
                if (event.target === cartModal) {
                    closeCartModal();
                }
            });
        }
    });
}

// Initialize contact page if on contact page
if (document.querySelector('.contact-page')) {
    document.addEventListener('DOMContentLoaded', function() {
        loadCartFromLocalStorage();
        
        // Initially hide cart link if empty
        const cartLinkElement = document.getElementById('cartLink');
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        if (cartLinkElement && totalItems === 0) {
            cartLinkElement.classList.add('cart-hidden');
        }
        
        updateCartUI();
        
        // Event Listeners
        const cartLink = document.getElementById('cartLink');
        const cartModal = document.getElementById('cartModal');
        const closeCart = document.getElementById('closeCart');
        const checkoutBtn = document.getElementById('checkoutBtn');
        
        if (cartLink) {
            cartLink.addEventListener('click', function(e) {
                e.preventDefault();
                openCart();
            });
        }
        
        if (closeCart) {
            closeCart.addEventListener('click', closeCartModal);
        }
        
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', checkout);
        }
        
        // Close modal when clicking outside
        if (cartModal) {
            window.addEventListener('click', function(event) {
                if (event.target === cartModal) {
                    closeCartModal();
                }
            });
        }
        
        // Form submission with Web3Forms
        const contactForm = document.getElementById('contactForm');
        const submitBtn = document.getElementById('submitBtn');
        const btnText = submitBtn?.querySelector('.btn-text');
        const btnLoader = submitBtn?.querySelector('.btn-loader');
        const formStatus = document.getElementById('form-status');
        
        if (contactForm) {
            contactForm.addEventListener('submit', async function(e) {
                e.preventDefault();
                
                // Check honeypot field (should be empty for humans)
                const botcheck = document.getElementById('botcheck');
                if (botcheck && botcheck.checked) {
                    // Bot detected
                    if (formStatus) {
                        formStatus.textContent = 'Spam detected. Please try again.';
                        formStatus.className = 'form-status error';
                    }
                    return;
                }
                
                // Validate form fields
                const name = document.getElementById('name').value.trim();
                const email = document.getElementById('email').value.trim();
                const message = document.getElementById('message').value.trim();
                
                if (name.length < 2) {
                    if (formStatus) {
                        formStatus.textContent = 'Please enter a valid name (at least 2 characters).';
                        formStatus.className = 'form-status error';
                    }
                    return;
                }
                
                if (message.length < 10) {
                    if (formStatus) {
                        formStatus.textContent = 'Please enter a message (at least 10 characters).';
                        formStatus.className = 'form-status error';
                    }
                    return;
                }
                
                // Disable submit button and show loading
                if (submitBtn) {
                    submitBtn.disabled = true;
                    if (btnText) btnText.style.display = 'none';
                    if (btnLoader) btnLoader.style.display = 'inline-block';
                }
                
                // Clear previous status
                if (formStatus) {
                    formStatus.textContent = '';
                    formStatus.className = 'form-status';
                }
                
                // Get form data
                const formData = new FormData(contactForm);
                
                // Add timestamp to help with spam detection
                formData.append('_timestamp', Date.now().toString());
                
                try {
                    // Submit to Web3Forms
                    const response = await fetch('https://api.web3forms.com/submit', {
                        method: 'POST',
                        headers: {
                            'Accept': 'application/json'
                        },
                        body: formData
                    });
                    
                    const result = await response.json();
                    
                    if (result.success) {
                        // Show success message
                        if (formStatus) {
                            formStatus.textContent = 'Message sent successfully! We will get back to you soon.';
                            formStatus.className = 'form-status success';
                        }
                        
                        // Show toaster notification
                        showToaster('Thank you for your message! We will get back to you soon.', 'success', 4000);
                        
                        // Reset form
                        contactForm.reset();
                    } else {
                        // Handle specific error messages
                        let errorMsg = 'Failed to send message. Please try again.';
                        if (result.message) {
                            if (result.message.includes('spam')) {
                                errorMsg = 'Message flagged as spam. Please ensure your message is meaningful and try again.';
                            } else {
                                errorMsg = result.message;
                            }
                        }
                        throw new Error(errorMsg);
                    }
                } catch (error) {
                    // Show error message
                    if (formStatus) {
                        formStatus.textContent = error.message || 'Failed to send message. Please try again or contact us directly.';
                        formStatus.className = 'form-status error';
                    }
                    
                    showToaster(error.message || 'Failed to send message. Please try again.', 'error', 4000);
                    console.error('Form submission error:', error);
                } finally {
                    // Re-enable submit button
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        if (btnText) btnText.style.display = 'inline-block';
                        if (btnLoader) btnLoader.style.display = 'none';
                    }
                }
            });
        }
    });
}