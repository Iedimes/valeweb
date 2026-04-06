const App = {
    data: {
        products: [],
        cart: [],
        config: {
            shopName: 'Valentía',
            phone: '',
            adminPassword: 'admin123'
        }
    },

    init() {
        this.loadData();
        this.renderCategories();
        this.renderFeatured();
        this.renderShop();
        this.updateCartCount();
    },

    loadData() {
        const saved = localStorage.getItem('valentia_shop');
        if (saved) {
            const parsed = JSON.parse(saved);
            this.data.products = parsed.products || [];
            this.data.config = { ...this.data.config, ...parsed.config };
        } else {
            this.data.products = this.getDefaultProducts();
            this.saveData();
        }
    },

    saveData() {
        localStorage.setItem('valentia_shop', JSON.stringify({
            products: this.data.products,
            config: this.data.config
        }));
    },

    getDefaultProducts() {
        return [
            { id: 1, name: 'Pulseras multicolores', category: 'pulseras', price: 150, description: 'Set de pulseras artesanales', image: '', status: 'disponible' },
            { id: 2, name: 'Collar/coronel淡水', category: 'collares', price: 350, description: 'Collar con colgante artesanal', image: '', status: 'disponible' },
            { id: 3, name: 'Aretes dorados', category: 'aretes', price: 180, description: 'Aretes tipo argolla', image: '', status: 'disponible' },
            { id: 4, name: 'Dijes personalizados', category: 'dijes', price: 80, description: 'Dijes en diversos diseños', image: '', status: 'disponible' },
            { id: 5, name: 'Conjunto pulseira + aretes', category: 'conjuntos', price: 450, description: 'Conjunto completo', image: '', status: 'disponible' },
            { id: 6, name: 'Pulseras doradas', category: 'pulseras', price: 200, description: 'Pulseras doradas artesanales', image: '', status: 'disponible' }
        ];
    },

    renderCategories() {
        const categories = [
            { id: 'pulseras', name: 'Pulseras', icon: '💫' },
            { id: 'collares', name: 'Collares', icon: '📿' },
            { id: 'aretes', name: 'Aretes', icon: '✨' },
            { id: 'dijes', name: 'Dijes', icon: '🔮' },
            { id: 'conjuntos', name: 'Conjuntos', icon: '💎' }
        ];
        const grid = document.getElementById('category-grid');
        if (!grid) return;
        grid.innerHTML = categories.map(cat => `
            <div class="category-card" onclick="filterCategory('${cat.id}')">
                <div class="icon">${cat.icon}</div>
                <h3>${cat.name}</h3>
            </div>
        `).join('');
    },

    renderFeatured() {
        const container = document.getElementById('featured-products');
        if (!container) return;
        const featured = this.data.products.slice(0, 4);
        container.innerHTML = featured.map(p => this.renderProductCard(p)).join('');
    },

    renderShop() {
        const container = document.getElementById('shop-products');
        if (!container) return;
        container.innerHTML = this.data.products.map(p => this.renderProductCard(p)).join('');
    },

    renderProductCard(product) {
        const statusClass = product.status !== 'disponible' ? 'sold-out' : '';
        const statusLabel = product.status === 'disponible' ? 'disponible' : product.status;
        const disabled = product.status !== 'disponible' ? 'disabled' : '';
        const btnText = product.status !== 'disponible' ? 'No disponible' : 'Agregar al carrito';
        
        return `
            <div class="product-card ${statusClass}">
                <div class="product-image">
                    ${product.image ? `<img src="${product.image}" alt="${product.name}">` : this.getCategoryEmoji(product.category)}
                </div>
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <span class="category-tag">${product.category}</span>
                    <div class="price">${product.price.toLocaleString()} Gs.</div>
                    <span class="status ${statusLabel}">${statusLabel === 'disponible' ? '✓ Disponible' : '✗ ' + statusLabel}</span>
                    <button class="add-to-cart-btn" ${disabled} onclick="addToCart(${product.id})">${btnText}</button>
                </div>
            </div>
        `;
    },

    getCategoryEmoji(category) {
        const emojis = {
            pulseras: '💫', collares: '📿', aretes: '✨', dijes: '🔮', conjuntos: '💎'
        };
        return emojis[category] || '💍';
    },

    addToCart(productId) {
        const product = this.data.products.find(p => p.id === productId);
        if (!product || product.status !== 'disponible') return;
        
        const existing = this.data.cart.find(item => item.id === productId);
        if (existing) {
            existing.quantity++;
        } else {
            this.data.cart.push({ ...product, quantity: 1 });
        }
        this.updateCartCount();
        this.renderCart();
        showToast('Producto agregado al carrito');
    },

    removeFromCart(productId) {
        this.data.cart = this.data.cart.filter(item => item.id !== productId);
        this.updateCartCount();
        this.renderCart();
    },

    updateCartCount() {
        const count = this.data.cart.reduce((sum, item) => sum + item.quantity, 0);
        document.getElementById('cart-count').textContent = count;
    },

    renderCart() {
        const container = document.getElementById('cart-items');
        const totalEl = document.getElementById('cart-total');
        
        if (this.data.cart.length === 0) {
            container.innerHTML = '<p style="text-align:center;color:#7a7a7a;">El carrito está vacío</p>';
            totalEl.textContent = '0';
            return;
        }

        container.innerHTML = this.data.cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <span class="price">${item.price.toLocaleString()} Gs. x ${item.quantity}</span>
                </div>
                <div class="cart-item-actions">
                    <button onclick="changeQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="changeQuantity(${item.id}, 1)">+</button>
                    <button class="remove-item" onclick="removeFromCart(${item.id})">×</button>
                </div>
            </div>
        `).join('');

        const total = this.data.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        totalEl.textContent = total.toLocaleString();
    },

    checkoutWhatsApp() {
        if (this.data.cart.length === 0) {
            showToast('El carrito está vacío');
            return;
        }
        
        if (!this.data.config.phone) {
            showToast('Configure el número de WhatsApp en Admin');
            return;
        }

        let message = `Hola! Quiero hacer el siguiente pedido:\n\n`;
        this.data.cart.forEach(item => {
            message += `- ${item.name} x${item.quantity} = ${item.price.toLocaleString()} Gs.\n`;
        });
        const total = this.data.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        message += `\n*Total: ${total.toLocaleString()} Gs.*\n\n📍 Dirección de entrega:`;

        const phone = this.data.config.phone.replace(/[^0-9]/g, '');
        const waUrl = `https://web.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
        
        window.open(waUrl, '_blank');
        
        this.data.cart = [];
        this.updateCartCount();
        this.renderCart();
        closeModal('cart-modal');
    },

    filterCategory(category) {
        const container = document.getElementById('shop-products');
        if (!container) {
            window.location.href = `shop.html?category=${category}`;
            return;
        }
        
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.category === category);
        });

        const filtered = category === 'all' 
            ? this.data.products 
            : this.data.products.filter(p => p.category === category);
        
        container.innerHTML = filtered.map(p => this.renderProductCard(p)).join('');
    },

    showAdminLogin() {
        document.getElementById('admin-login-modal').classList.add('show');
    },

    loginAdmin() {
        const password = document.getElementById('admin-password').value;
        if (password === this.data.config.adminPassword) {
            window.location.href = 'admin.html';
        } else {
            showToast('Contraseña incorrecta');
        }
    },

    showProductDetail(productId) {
        const product = this.data.products.find(p => p.id === productId);
        if (!product) return;
        
        const container = document.getElementById('product-detail-content');
        container.innerHTML = `
            <div class="product-detail-image">
                ${product.image ? `<img src="${product.image}" alt="${product.name}">` : App.getCategoryEmoji(product.category)}
            </div>
            <div class="product-detail-info">
                <h2>${product.name}</h2>
                <span class="category-tag">${product.category}</span>
                <div class="price">${product.price.toLocaleString()} Gs.</div>
                <p class="description">${product.description || 'Sin descripción'}</p>
                <span class="status ${product.status}">${product.status === 'disponible' ? '✓ Disponible' : '✗ ' + product.status}</span>
                ${product.status === 'disponible' ? `<button class="add-to-cart-btn" onclick="addToCart(${product.id})">Agregar al carrito</button>` : ''}
            </div>
        `;
        document.getElementById('product-modal').classList.add('show');
    }
};

function toggleCart() {
    App.renderCart();
    document.getElementById('cart-modal').classList.toggle('show');
}

function addToCart(id) {
    App.addToCart(id);
}

function removeFromCart(id) {
    App.removeFromCart(id);
}

function changeQuantity(id, delta) {
    const item = App.data.cart.find(i => i.id === id);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            App.removeFromCart(id);
        } else {
            App.updateCartCount();
            App.renderCart();
        }
    }
}

function checkoutWhatsApp() {
    App.checkoutWhatsApp();
}

function filterCategory(cat) {
    if (document.getElementById('shop-products')) {
        App.filterCategory(cat);
    }
}

function showAdminLogin() {
    App.showAdminLogin();
}

function loginAdmin() {
    App.loginAdmin();
}

function showProductDetail(id) {
    App.showProductDetail(id);
}

function closeModal(id) {
    document.getElementById(id).classList.remove('show');
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#333;color:#fff;padding:12px 24px;border-radius:8px;z-index:2000;animation:fadeIn 0.3s';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

document.addEventListener('DOMContentLoaded', () => App.init());
window.App = App;