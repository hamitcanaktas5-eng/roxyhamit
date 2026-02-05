// Admin Panel JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const loginContainer = document.getElementById('loginContainer');
    const adminContainer = document.getElementById('adminContainer');
    const loginForm = document.getElementById('loginForm');
    const logoutBtn = document.getElementById('logoutBtn');
    const navLinks = document.querySelectorAll('.nav-link');
    const adminSections = document.querySelectorAll('.admin-section');
    const actionBtns = document.querySelectorAll('.action-btn');
    const editModal = document.getElementById('editModal');
    const closeModal = document.getElementById('closeModal');
    const cancelEdit = document.getElementById('cancelEdit');
    const editForm = document.getElementById('editForm');
    const replyModal = document.getElementById('replyModal');
    const closeReplyModal = document.getElementById('closeReplyModal');
    const cancelReply = document.getElementById('cancelReply');
    const replyForm = document.getElementById('replyForm');
    const clearAnnouncementForm = document.getElementById('clearAnnouncementForm');
    const clearProductForm = document.getElementById('clearProductForm');
    const announcementForm = document.getElementById('announcementForm');
    const productForm = document.getElementById('productForm');
    const categoryFilter = document.getElementById('categoryFilter');
    const reviewSearch = document.getElementById('reviewSearch');
    const filterBtns = document.querySelectorAll('.filter-btn');

    // Admin credentials
    const ADMIN_EMAIL = 'hamitcanaktas5@gmail.com';
    const ADMIN_PASSWORD = 'hamitcan3124';

    // Current date
    document.getElementById('currentDate').textContent = new Date().toLocaleDateString('tr-TR', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    // Check if already logged in
    if (localStorage.getItem('adminLoggedIn') === 'true') {
        showAdminPanel();
        loadData();
    }

    // Login form submission
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('rememberMe').checked;
        
        if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
            // Save login state
            if (rememberMe) {
                localStorage.setItem('adminLoggedIn', 'true');
                localStorage.setItem('adminEmail', email);
            } else {
                sessionStorage.setItem('adminLoggedIn', 'true');
                sessionStorage.setItem('adminEmail', email);
            }
            
            showAdminPanel();
            loadData();
            showNotification('Başarılı giriş!', 'success');
        } else {
            showNotification('Hatalı e-posta veya şifre!', 'error');
        }
    });

    // Logout button
    logoutBtn.addEventListener('click', function() {
        localStorage.removeItem('adminLoggedIn');
        sessionStorage.removeItem('adminLoggedIn');
        showLoginPanel();
        showNotification('Başarıyla çıkış yapıldı', 'info');
    });

    // Navigation
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionId = this.getAttribute('data-section');
            
            // Update active nav link
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            
            // Show selected section
            adminSections.forEach(section => section.classList.remove('active'));
            document.getElementById(sectionId + 'Section').classList.add('active');
        });
    });

    // Quick action buttons
    actionBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const sectionId = this.getAttribute('data-section');
            if (sectionId) {
                navLinks.forEach(l => l.classList.remove('active'));
                document.querySelector(`[data-section="${sectionId}"]`).classList.add('active');
                
                adminSections.forEach(section => section.classList.remove('active'));
                document.getElementById(sectionId + 'Section').classList.add('active');
            }
        });
    });

    // Clear forms
    if (clearAnnouncementForm) {
        clearAnnouncementForm.addEventListener('click', function() {
            document.getElementById('announcementTitle').value = '';
            document.getElementById('announcementContent').value = '';
        });
    }

    if (clearProductForm) {
        clearProductForm.addEventListener('click', function() {
            document.getElementById('productName').value = '';
            document.getElementById('productPrice').value = '';
            document.getElementById('productDescription').value = '';
            document.getElementById('productFeatures').value = '';
        });
    }

    // Add announcement
    announcementForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const announcement = {
            id: Date.now(),
            title: document.getElementById('announcementTitle').value,
            content: document.getElementById('announcementContent').value,
            type: document.getElementById('announcementType').value,
            active: document.getElementById('announcementActive').checked,
            date: new Date().toLocaleDateString('tr-TR'),
            createdAt: new Date().toISOString()
        };
        
        saveAnnouncement(announcement);
        announcementForm.reset();
        loadAnnouncements();
        updateStats();
        logActivity('Yeni duyuru eklendi: ' + announcement.title);
        showNotification('Duyuru başarıyla eklendi!', 'success');
    });

    // Add product
    productForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const product = {
            id: Date.now(),
            name: document.getElementById('productName').value,
            category: document.getElementById('productCategory').value,
            price: parseInt(document.getElementById('productPrice').value),
            status: document.getElementById('productStatus').value,
            description: document.getElementById('productDescription').value,
            features: document.getElementById('productFeatures').value.split('\n').filter(f => f.trim()),
            createdAt: new Date().toISOString()
        };
        
        saveProduct(product);
        productForm.reset();
        loadProducts();
        updateStats();
        logActivity('Yeni ilan eklendi: ' + product.name);
        showNotification('İlan başarıyla eklendi!', 'success');
    });

    // Filter products by category
    if (categoryFilter) {
        categoryFilter.addEventListener('change', loadProducts);
    }

    // Search reviews
    if (reviewSearch) {
        reviewSearch.addEventListener('input', loadReviews);
    }

    // Filter reviews
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            loadReviews();
        });
    });

    // Modal close buttons
    closeModal.addEventListener('click', closeEditModal);
    if (cancelEdit) cancelEdit.addEventListener('click', closeEditModal);
    closeReplyModal.addEventListener('click', closeReplyModal);
    if (cancelReply) cancelReply.addEventListener('click', closeReplyModal);

    // Close modals on overlay click
    [editModal, replyModal].forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                if (this === editModal) closeEditModal();
                if (this === replyModal) closeReplyModal();
            }
        });
    });

    // Edit form submission
    editForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const id = parseInt(document.getElementById('editId').value);
        const type = document.getElementById('editType').value;
        
        if (type === 'product') {
            const product = {
                id: id,
                name: document.getElementById('editName').value,
                price: parseInt(document.getElementById('editPrice').value),
                status: document.getElementById('editStatus').value
            };
            updateProduct(product);
        }
        
        closeEditModal();
        showNotification('Başarıyla güncellendi!', 'success');
    });

    // Reply form submission
    replyForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const reviewId = parseInt(document.getElementById('replyReviewId').value);
        const replyContent = document.getElementById('replyContent').value;
        
        replyToReview(reviewId, replyContent);
        closeReplyModal();
        showNotification('Yanıt başarıyla gönderildi!', 'success');
    });

    // Functions
    function showLoginPanel() {
        loginContainer.style.display = 'flex';
        adminContainer.style.display = 'none';
    }

    function showAdminPanel() {
        loginContainer.style.display = 'none';
        adminContainer.style.display = 'flex';
    }

    function showNotification(message, type = 'info') {
        // Remove existing notification
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) existingNotification.remove();
        
        // Create notification
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close"><i class="fas fa-times"></i></button>
        `;
        
        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background-color: ${type === 'success' ? '#d4edda' : type === 'error' ? '#f8d7da' : '#d1ecf1'};
            color: ${type === 'success' ? '#155724' : type === 'error' ? '#721c24' : '#0c5460'};
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 15px;
            z-index: 3000;
            min-width: 300px;
            animation: slideIn 0.3s ease;
        `;
        
        const notificationContent = notification.querySelector('.notification-content');
        notificationContent.style.cssText = 'display: flex; align-items: center; gap: 10px;';
        
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.style.cssText = 'background: none; border: none; cursor: pointer; color: inherit;';
        
        // Add close functionality
        closeBtn.addEventListener('click', () => notification.remove());
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) notification.remove();
        }, 5000);
        
        document.body.appendChild(notification);
        
        // Add animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
    }

    function loadData() {
        loadAnnouncements();
        loadProducts();
        loadReviews();
        updateStats();
        loadRecentActivity();
        updateSyncTime();
    }

    function loadAnnouncements() {
        const announcements = getAnnouncements();
        const tableBody = document.getElementById('announcementsTable');
        
        if (!tableBody) return;
        
        tableBody.innerHTML = '';
        
        if (announcements.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; padding: 30px;">
                        Henüz duyuru eklenmemiş.
                    </td>
                </tr>
            `;
            return;
        }
        
        announcements.forEach(announcement => {
            const row = document.createElement('tr');
            
            let statusBadge = '';
            if (announcement.active) {
                statusBadge = '<span class="badge badge-success">Aktif</span>';
            } else {
                statusBadge = '<span class="badge badge-warning">Pasif</span>';
            }
            
            let typeBadge = '';
            switch(announcement.type) {
                case 'info':
                    typeBadge = '<span class="badge badge-info">Bilgi</span>';
                    break;
                case 'warning':
                    typeBadge = '<span class="badge badge-warning">Uyarı</span>';
                    break;
                case 'success':
                    typeBadge = '<span class="badge badge-success">Kampanya</span>';
                    break;
                case 'danger':
                    typeBadge = '<span class="badge badge-danger">Önemli</span>';
                    break;
            }
            
            row.innerHTML = `
                <td>${statusBadge}</td>
                <td><strong>${announcement.title}</strong></td>
                <td>${typeBadge}</td>
                <td>${announcement.date}</td>
                <td>
                    <button class="btn-action btn-edit" onclick="editAnnouncement(${announcement.id})">
                        <i class="fas fa-edit"></i> Düzenle
                    </button>
                    <button class="btn-action btn-delete" onclick="deleteAnnouncement(${announcement.id})">
                        <i class="fas fa-trash"></i> Sil
                    </button>
                </td>
            `;
            
            tableBody.appendChild(row);
        });
    }

    function loadProducts() {
        const products = getProducts();
        const tableBody = document.getElementById('productsTable');
        const selectedCategory = categoryFilter ? categoryFilter.value : '';
        
        if (!tableBody) return;
        
        tableBody.innerHTML = '';
        
        let filteredProducts = products;
        if (selectedCategory) {
            filteredProducts = products.filter(p => p.category === selectedCategory);
        }
        
        if (filteredProducts.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; padding: 30px;">
                        Henüz ilan eklenmemiş.
                    </td>
                </tr>
            `;
            return;
        }
        
        filteredProducts.forEach(product => {
            const row = document.createElement('tr');
            
            let categoryText = '';
            switch(product.category) {
                case 'virtual-numbers':
                    categoryText = 'Sanal Numaralar';
                    break;
                case 'social-media':
                    categoryText = 'Sosyal Medya';
                    break;
                case 'other':
                    categoryText = 'Diğer';
                    break;
            }
            
            let statusBadge = '';
            switch(product.status) {
                case 'active':
                    statusBadge = '<span class="badge badge-success">Aktif</span>';
                    break;
                case 'inactive':
                    statusBadge = '<span class="badge badge-warning">Pasif</span>';
                    break;
                case 'out-of-stock':
                    statusBadge = '<span class="badge badge-danger">Stokta Yok</span>';
                    break;
            }
            
            row.innerHTML = `
                <td>${categoryText}</td>
                <td><strong>${product.name}</strong></td>
                <td>${product.price}₺</td>
                <td>${statusBadge}</td>
                <td>
                    <button class="btn-action btn-edit" onclick="editProduct(${product.id})">
                        <i class="fas fa-edit"></i> Düzenle
                    </button>
                    <button class="btn-action btn-delete" onclick="deleteProduct(${product.id})">
                        <i class="fas fa-trash"></i> Sil
                    </button>
                </td>
            `;
            
            tableBody.appendChild(row);
        });
    }

    function loadReviews() {
        const reviews = getReviews();
        const reviewsList = document.getElementById('reviewsList');
        const searchTerm = reviewSearch ? reviewSearch.value.toLowerCase() : '';
        const activeFilter = document.querySelector('.filter-btn.active')?.dataset.filter || 'all';
        
        if (!reviewsList) return;
        
        reviewsList.innerHTML = '';
        
        let filteredReviews = reviews;
        
        // Apply search filter
        if (searchTerm) {
            filteredReviews = filteredReviews.filter(review => 
                review.name.toLowerCase().includes(searchTerm) || 
                review.content.toLowerCase().includes(searchTerm)
            );
        }
        
        // Apply status filter
        if (activeFilter === 'pending') {
            filteredReviews = filteredReviews.filter(review => !review.reply);
        } else if (activeFilter === 'replied') {
            filteredReviews = filteredReviews.filter(review => review.reply);
        }
        
        if (filteredReviews.length === 0) {
            reviewsList.innerHTML = `
                <div style="text-align: center; padding: 40px; color: var(--gray-color);">
                    <i class="fas fa-comments" style="font-size: 3rem; margin-bottom: 15px; opacity: 0.5;"></i>
                    <p>Henüz değerlendirme bulunmamaktadır.</p>
                </div>
            `;
            return;
        }
        
        filteredReviews.forEach(review => {
            const reviewItem = document.createElement('div');
            reviewItem.className = `review-item ${review.reply ? 'replied' : 'pending'}`;
            
            let replySection = '';
            if (review.reply) {
                replySection = `
                    <div class="review-reply">
                        <div class="review-reply-header">
                            <i class="fas fa-reply"></i>
                            <span>Admin Yanıtı</span>
                        </div>
                        <div>${review.reply}</div>
                    </div>
                `;
            }
            
            reviewItem.innerHTML = `
                <div class="review-header">
                    <div class="reviewer-info">
                        <h4>${review.name}</h4>
                        <div class="email">${review.email}</div>
                    </div>
                    <div class="review-date">${review.date}</div>
                </div>
                <div class="review-content">${review.content}</div>
                ${replySection}
                <div class="review-actions">
                    ${!review.reply ? `
                        <button class="btn-action btn-re