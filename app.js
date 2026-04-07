const App = {
    data: {
        products: [],
        cart: [],
        config: {
            shop_name: 'Valentina',
            phone: '',
            admin_password: 'admin123',
            bank_name: '',
            bank_alias: '',
            bank_type: '',
            bank_account: '',
            bank_holder: ''
        }
    },

    async init() {
        await this.loadData();
        this.renderCategories();
        this.renderFeatured();
        this.renderShop();
        this.updateCartCount();
    },

    async loadData() {
        try {
            const productsRes = await fetch('api.php?action=get_products');
            const configRes = await fetch('api.php?action=get_config');
            
            if (!productsRes.ok || !configRes.ok) {
                throw new Error('Error de respuesta');
            }
            
            this.data.products = await productsRes.json();
            const config = await configRes.json();
            
            console.log('Config del servidor:', config);
            
            // Merge config con los datos del banco
            this.data.config = {
                ...this.data.config,
                shop_name: config.shop_name,
                phone: config.phone,
                admin_password: config.admin_password,
                bank_name: config.bank_name || '',
                bank_alias: config.bank_alias || '',
                bank_type: config.bank_type || '',
                bank_account: config.bank_account || '',
                bank_holder: config.bank_holder || ''
            };
            
            console.log('Config mergeado:', this.data.config);
        } catch (e) {
            console.error('Error cargando datos:', e);
            this.data.products = this.getDefaultProducts();
        }
    },

    getDefaultProducts() {
        return [
            { id: 1, name: 'Pulseras multicolores', category: 'pulseras', price: 150, description: 'Set de pulseras artesanales', image: '', status: 'disponible' },
            { id: 2, name: 'Collar artesanal', category: 'collares', price: 350, description: 'Collar con colgante artesanal', image: '', status: 'disponible' },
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
        const available = this.data.products.filter(p => p.status === 'disponible');
        const featured = available.slice(0, 4);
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
                    <div class="price">${parseInt(product.price).toLocaleString()} Gs.</div>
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
        const product = this.data.products.find(p => p.id == productId);
        if (!product || product.status !== 'disponible') return;
        
        const existing = this.data.cart.find(item => item.id == productId);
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
        this.data.cart = this.data.cart.filter(item => item.id != productId);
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
                    <span class="price">${parseInt(item.price).toLocaleString()} Gs. x ${item.quantity}</span>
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

        // Mostrar datos bancarios en el modal
        document.getElementById('bank-name').textContent = this.data.config.bank_name || 'A confirmar';
        document.getElementById('bank-type').textContent = this.data.config.bank_type || '-';
        document.getElementById('bank-account').textContent = this.data.config.bank_account || 'A confirmar';
        document.getElementById('bank-alias').textContent = this.data.config.bank_alias || '-';
        document.getElementById('bank-holder').textContent = this.data.config.bank_holder || 'A confirmar';

        document.getElementById('checkout-modal').classList.add('show');
    },

    async confirmOrder() {
        const name = document.getElementById('checkout-name').value.trim();
        const phone = document.getElementById('checkout-phone').value.trim();
        const address = document.getElementById('checkout-address').value.trim();
        const location = document.getElementById('checkout-location').value.trim();

        if (!name || !phone || !address) {
            showToast('Completá nombre, teléfono y dirección');
            return;
        }

        const total = this.data.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        try {
            await fetch('api.php?action=save_order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    client_name: name,
                    client_phone: phone,
                    address: address,
                    location: location,
                    items: this.data.cart,
                    total: total
                })
            });
        } catch (e) {
            console.error('Error guardando pedido:', e);
        }

        let message = `*Nuevo pedido de ${name}*\n\n`;
        message += `📞 Tel: ${phone}\n`;
        message += `📍 Dir: ${address}${location ? ' (' + location + ')' : ''}\n\n`;
        message += `*Productos:*\n`;
        this.data.cart.forEach(item => {
            message += `• ${item.name} x${item.quantity} = ${parseInt(item.price).toLocaleString()} Gs.\n`;
        });
        message += `\n*Total: ${total.toLocaleString()} Gs.*\n\n`;
        message += `📦 *El delivery está a cargo del cliente*\n\n`;
        
        if (this.data.config.bank_name) {
            message += `💳 *Datos de transferencia:*\n`;
            message += `Banco: ${this.data.config.bank_name}\n`;
            if (this.data.config.bank_type) message += `Tipo: ${this.data.config.bank_type}\n`;
            message += `Cuenta: ${this.data.config.bank_account}\n`;
            if (this.data.config.bank_alias) message += `Alias: ${this.data.config.bank_alias}\n`;
            message += `Titular: ${this.data.config.bank_holder}\n\n`;
        }
        
        message += `📄 *Por favor envíe el comprobante de transferencia*`;

        const phoneWA = this.data.config.phone.replace(/[^0-9]/g, '');
        const waUrl = `https://web.whatsapp.com/send?phone=${phoneWA}&text=${encodeURIComponent(message)}`;
        
        window.open(waUrl, '_blank');
        
        this.data.cart = [];
        this.updateCartCount();
        this.renderCart();
        closeModal('checkout-modal');
        closeModal('cart-modal');
        showToast('Pedido enviado!');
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
        window.location.href = 'login.html';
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
    const item = App.data.cart.find(i => i.id == id);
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

function filterCategory(cat) {
    if (document.getElementById('shop-products')) {
        App.filterCategory(cat);
    }
}

function showAdminLogin() {
    App.showAdminLogin();
}

function closeModal(id) {
    document.getElementById(id).classList.remove('show');
}

function checkoutWhatsApp() {
    App.checkoutWhatsApp();
}

function confirmOrder() {
    App.confirmOrder();
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#333;color:#fff;padding:12px 24px;border-radius:8px;z-index:2000';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

document.addEventListener('DOMContentLoaded', () => App.init());
window.App = App;