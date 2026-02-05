// DOM Elements
const splashScreen = document.getElementById('splashScreen');
const mainHeader = document.getElementById('mainHeader');
const hamburgerMenu = document.getElementById('hamburgerMenu');
const sidebar = document.getElementById('sidebar');
const closeMenu = document.getElementById('closeMenu');
const pages = document.querySelectorAll('.page');
const navLinks = document.querySelectorAll('.sidebar-nav a, .logo');
const purchaseButtons = document.querySelectorAll('.btn-purchase');
const purchaseModal = document.getElementById('purchaseModal');
const closeModal = document.getElementById('closeModal');
const closeModalButton = document.getElementById('closeModalButton');
const modalServiceTitle = document.getElementById('modalServiceTitle');
const reviewForm = document.getElementById('reviewForm');
const loadUserReviewsBtn = document.getElementById('loadUserReviews');
const userReviewsList = document.getElementById('userReviewsList');
const allReviewsList = document.getElementById('allReviewsList');
const userEmailForReviews = document.getElementById('userEmailForReviews');

// Sample reviews data (in a real app, this would come from a database)
let reviews = [
    {
        id: 1,
        name: "Ahmet Yılmaz",
        email: "ahmet@example.com",
        content: "WhatsApp global numara satın aldım, çok hızlı ve sorunsuz bir şekilde aktive edildi. Teşekkürler ROXY STORE!",
        date: "2023-10-15",
        reply: "Değerli müşterimiz, geri bildiriminiz için teşekkür ederiz. Memnuniyetiniz bizim için önemli. Size daha iyi hizmet verebilmek için çalışmaya devam edeceğiz."
    },
    {
        id: 2,
        name: "Zeynep Kaya",
        email: "zeynep@example.com",
        content: "Instagram takipçi satın aldım, gerçekten kaliteli ve aktif takipçiler geldi. Fiyat performans açısından harika.",
        date: "2023-10-10",
        reply: "Zeynep Hanım, değerlendirmeniz için çok teşekkür ederiz. Kaliteli hizmet anlayışımızı sürdürmek için çalışıyoruz. Tekrar görüşmek dileğiyle!"
    },
    {
        id: 3,
        name: "Mehmet Demir",
        email: "mehmet@example.com",
        content: "Telegram numarası için iletişime geçtim, çok ilgili ve hızlı bir şekilde yardımcı oldular. Tavsiye ederim.",
        date: "2023-10-05",
        reply: "Mehmet Bey, memnuniyetiniz bizim için çok değerli. Destek taleplerinizde her zaman yanınızdayız. Teşekkür ederiz."
    }
];

// Sample products data
let products = [
    {
        id: 1,
        name: "WhatsApp Global Numara",
        category: "virtual-numbers",
        price: 250,
        status: "active",
        description: "Global WhatsApp numarası",
        features: ["Global kullanım", "7/24 aktif", "SMS alabilme"]
    },
    {
        id: 2,
        name: "Instagram 1.000 Takipçi",
        category: "social-media",
        price: 100,
        status: "active",
        description: "Gerçek ve aktif takipçiler",
        features: ["Gerçek kullanıcılar", "Yavaş artış", "Garantili"]
    }
];

// Sample announcements data
let announcements = [
    {
        id: 1,
        title: "Hoş Geldiniz!",
        content: "ROXY STORE'a hoş geldiniz. En kaliteli hizmetleri sunuyoruz.",
        type: "info",
        active: true,
        date: "2023-10-20"
    }
];

// Initialize the app
function initApp() {
    // Hide splash screen after 2 seconds and show header
    setTimeout(() => {
        splashScreen.classList.add('hidden');
        mainHeader.classList.add('visible');
        showPage('home');
        
        // Load all reviews
        displayAllReviews();
        
        // Check admin status
        checkAdminStatus();
    }, 2000);
    
    // Set up event listeners
    setupEventListeners();
    
    // Load data from localStorage
    loadDataFromLocalStorage();
}

// Set up all event listeners
function setupEventListeners() {
    // Hamburger menu toggle
    hamburgerMenu.addEventListener('click', () => {
        sidebar.classList.add('active');
    });
    
    // Close sidebar menu
    closeMenu.addEventListener('click', () => {
        sidebar.classList.remove('active');
    });
    
    // Navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const pageId = link.getAttribute('data-page');
            
            // Close sidebar if open
            sidebar.classList.remove('active');
            
            // Show selected page
            showPage(pageId);
            
            // Update active nav link
            updateActiveNavLink(link);
        });
    });
    
    // Purchase buttons
    purchaseButtons.forEach(button => {
        button.addEventListener('click', () => {
            const service = button.getAttribute('data-service');
            const price = button.getAttribute('data-price');
            
            modalServiceTitle.textContent = `${service} - ${price}₺`;
            purchaseModal.classList.add('active');
        });
    });
    
    // Close modal buttons
    closeModal.addEventListener('click', () => {
        purchaseModal.classList.remove('active');
    });
    
    closeModalButton.addEventListener('click', () => {
        purchaseModal.classList.remove('active');
    });
    
    // Close modal when clicking outside
    purchaseModal.addEventListener('click', (e) => {
        if (e.target === purchaseModal) {
            purchaseModal.classList.remove('active');
        }
    });
    
    // Review form submission
    if (reviewForm) {
        reviewForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const reviewerName = document.getElementById('reviewerName').value;
            const reviewerEmail = document.getElementById('reviewerEmail').value;
            const reviewContent = document.getElementById('reviewContent').value;
            
            // Create new review
            const newReview = {
                id: Date.now(),
                name: reviewerName,
                email: reviewerEmail,
                content: reviewContent,
                date: new Date().toLocaleDateString('tr-TR'),
                reply: ""
            };
            
            // Add to reviews array
            reviews.push(newReview);
            
            // Save to localStorage
            saveDataToLocalStorage();
            
            // Reset form
            reviewForm.reset();
            
            // Show success message
            showMessage('Değerlendirmeniz başarıyla gönderildi! Teşekkür ederiz.', 'success');
            
            // Show user's reviews if email matches
            if (userEmailForReviews && userEmailForReviews.value === reviewerEmail) {
                displayUserReviews(reviewerEmail);
            }
            
            // Update all reviews display
            displayAllReviews();
        });
    }
    
    // Load user reviews
    if (loadUserReviewsBtn) {
        loadUserReviewsBtn.addEventListener('click', () => {
            const email = userEmailForReviews.value;
            
            if (!email) {
                showMessage('Lütfen e-posta adresinizi girin.', 'warning');
                return;
            }
            
            displayUserReviews(email);
        });
    }
    
    // Load products on page load for product pages
    loadProductsForDisplay();
}

// Show a specific page
function showPage(pageId) {
    // Hide all pages
    pages.forEach(page => {
        page.classList.remove('active');
    });
    
    // Show selected page
    const activePage = document.getElementById(pageId);
    if (activePage) {
        activePage.classList.add('active');
        
        // Load specific content for each page
        if (pageId === 'home') {
            loadHomePageProducts();
        } else if (pageId === 'virtual-numbers') {
            loadVirtualNumbers();
        } else if (pageId === 'social-media') {
            loadSocialMediaProducts();
        } else if (pageId === 'all-reviews') {
            displayAllReviews();
        }
    }
}

// Update active navigation link
function updateActiveNavLink(clickedLink) {
    // Remove active class from all nav links
    navLinks.forEach(link => {
        link.classList.remove('active');
    });
    
    // Add active class to clicked link
    clickedLink.classList.add('active');
    
    // Also update the corresponding sidebar link
    const pageId = clickedLink.getAttribute('data-page');
    const sidebarLink = document.querySelector(`.sidebar-nav a[data-page="${pageId}"]`);
    if (sidebarLink) {
        sidebarLink.classList.add('active');
    }
}

// Format name for display (e.g., "Ahmet Yılmaz" -> "Ahmet Y.")
function formatNameForDisplay(fullName) {
    const parts = fullName.split(' ');
    if (parts.length >= 2) {
        return `${parts[0]} ${parts[1].charAt(0)}.`;
    }
    return fullName;
}

// Save data to localStorage
function saveDataToLocalStorage() {
    localStorage.setItem('roxyStoreReviews', JSON.stringify(reviews));
    localStorage.setItem('roxyStoreProducts', JSON.stringify(products));
    localStorage.setItem('roxyStoreAnnouncements', JSON.stringify(announcements));
}

// Load data from localStorage
function loadDataFromLocalStorage() {
    const storedReviews = localStorage.getItem('roxyStoreReviews');
    const storedProducts = localStorage.getItem('roxyStoreProducts');
    const storedAnnouncements = localStorage.getItem('roxyStoreAnnouncements');
    
    if (storedReviews) {
        reviews = JSON.parse(storedReviews);
    }
    
    if (storedProducts) {
        products = JSON.parse(storedProducts);
    }
    
    if (storedAnnouncements) {
        announcements = JSON.parse(storedAnnouncements);
    }
}

// Display all reviews
function displayAllReviews() {
    if (!allReviewsList) return;
    
    allReviewsList.innerHTML = '';
    
    if (reviews.length === 0) {
        allReviewsList.innerHTML = '<p style="text-align: center; grid-column: 1/-1;">Henüz değerlendirme bulunmamaktadır.</p>';
        return;
    }
    
    reviews.forEach(review => {
        const reviewElement = createReviewElement(review, true);
        allReviewsList.appendChild(reviewElement);
    });
}

// Display user reviews based on email
function displayUserReviews(email) {
    if (!userReviewsList) return;
    
    userReviewsList.innerHTML = '';
    
    const userReviews = reviews.filter(review => review.email === email);
    
    if (userReviews.length === 0) {
        userReviewsList.innerHTML = '<p style="text-align: center;">Bu e-posta adresi ile yapılmış değerlendirme bulunamadı.</p>';
        return;
    }
    
    userReviews.forEach(review => {
        const reviewElement = createReviewElement(review, false);
        userReviewsList.appendChild(reviewElement);
    });
}

// Create a review element
function createReviewElement(review, hideEmail = true) {
    const reviewCard = document.createElement('div');
    reviewCard.className = 'review-card';
    
    const formattedName = hideEmail ? formatNameForDisplay(review.name) : review.name;
    
    reviewCard.innerHTML = `
        <div class="review-header">
            <div class="reviewer-name">${formattedName}</div>
            <div class="review-date">${review.date}</div>
        </div>
        <div class="review-content">${review.content}</div>
    `;
    
    if (review.reply) {
        const replyElement = document.createElement('div');
        replyElement.className = 'admin-reply';
        replyElement.innerHTML = `
            <div class="admin-reply-header">
                <i class="fas fa-reply"></i>
                <span>ROXY STORE Yanıtı</span>
            </div>
            <div>${review.reply}</div>
        `;
        reviewCard.appendChild(replyElement);
    }
    
    return reviewCard;
}

// Load products for display on home page
function loadHomePageProducts() {
    // This function can be expanded to load specific products for home page
    // For now, we'll just ensure the page loads correctly
    console.log('Home page loaded');
}

// Load virtual numbers products
function loadVirtualNumbers() {
    const virtualNumbers = products.filter(product => product.category === 'virtual-numbers');
    
    // If there's a specific container for virtual numbers, populate it
    const container = document.querySelector('#virtual-numbers .services-grid');
    if (container) {
        // You can add code here to dynamically populate virtual numbers
    }
}

// Load social media products
function loadSocialMediaProducts() {
    const socialMediaProducts = products.filter(product => product.category === 'social-media');
    
    // If there's a specific container for social media, populate it
    const container = document.querySelector('#social-media .services-grid');
    if (container) {
        // You can add code here to dynamically populate social media products
    }
}

// Load all products for display
function loadProductsForDisplay() {
    // This function can be used to dynamically load products into pages
    // Currently, products are hardcoded in HTML, but this provides flexibility
}

// Show message/notification
function showMessage(message, type = 'info') {
    // Remove existing message
    const existingMessage = document.querySelector('.site-message');
    if (existingMessage) existingMessage.remove();
    
    // Create message element
    const messageElement = document.createElement('div');
    messageElement.className = `site-message site-message-${type}`;
    messageElement.textContent = message;
    
    // Add styles
    messageElement.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        animation: slideIn 0.3s ease;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
    `;
    
    // Set background color based on type
    if (type === 'success') {
        messageElement.style.backgroundColor = '#28a745';
    } else if (type === 'warning') {
        messageElement.style.backgroundColor = '#ffc107';
        messageElement.style.color = '#212529';
    } else if (type === 'error') {
        messageElement.style.backgroundColor = '#dc3545';
    } else {
        messageElement.style.backgroundColor = '#007bff';
    }
    
    document.body.appendChild(messageElement);
    
    // Remove after 5 seconds
    setTimeout(() => {
        if (messageElement.parentNode) {
            messageElement.remove();
        }
    }, 5000);
}

// Check admin status and show/hide admin menu item
function checkAdminStatus() {
    const adminLoggedIn = localStorage.getItem('adminLoggedIn') === 'true' || 
                         sessionStorage.getItem('adminLoggedIn') === 'true';
    
    const adminEmail = localStorage.getItem('adminEmail') || 
                      sessionStorage.getItem('adminEmail');
    
    // Check if admin email matches
    if (adminLoggedIn && adminEmail === 'hamitcanaktas5@gmail.com') {
        const adminMenuItem = document.getElementById('adminMenuItem');
        if (adminMenuItem) {
            adminMenuItem.style.display = 'block';
        }
    } else {
        const adminMenuItem = document.getElementById('adminMenuItem');
        if (adminMenuItem) {
            adminMenuItem.style.display = 'none';
        }
    }
}

// Show admin warning before redirecting
function showAdminWarning() {
    if (!confirm('Admin paneline yönlendiriliyorsunuz. Devam etmek istiyor musunuz?')) {
        return false;
    }
    return true;
}

// Admin logout function
function adminLogout() {
    localStorage.removeItem('adminLoggedIn');
    localStorage.removeItem('adminEmail');
    sessionStorage.removeItem('adminLoggedIn');
    sessionStorage.removeItem('adminEmail');
    
    const adminMenuItem = document.getElementById('adminMenuItem');
    if (adminMenuItem) {
        adminMenuItem.style.display = 'none';
    }
    
    showMessage('Admin çıkışı yapıldı.', 'info');
}

// Function to call when admin logs in successfully
function onAdminLoginSuccess() {
    checkAdminStatus();
    showMessage('Admin girişi başarılı!', 'success');
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);

// Also check admin status on page load
window.addEventListener('load', function() {
    checkAdminStatus();
    
    // Check admin status every 30 seconds
    setInterval(checkAdminStatus, 30000);
});