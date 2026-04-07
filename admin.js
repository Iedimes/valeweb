const Admin = {
    isLoggedIn: false,
    data: { products: [], config: {}, orders: [] },

    async init() {
        if (!sessionStorage.getItem('admin_logged')) {
            window.location.href = 'login.html';
            return;
        }

        try {
            await this.loadFromAPI();
        } catch (e) {
            console.error('Error cargando datos:', e);
            alert('Error de conexión con la base de datos');
        }
        this.renderProducts();
    },

    async loadFromAPI() {
        console.log('Cargando datos...');
        try {
            const productsRes = await fetch('api.php?action=get_products');
            const configRes = await fetch('api.php?action=get_config');
            const ordersRes = await fetch('api.php?action=get_orders');
            
            const productsData = await productsRes.json();
            const configData = await configRes.json();
            const ordersData = await ordersRes.json();
            
            console.log('Products response:', productsData);
            console.log('Config response:', configData);
            console.log('Orders response:', ordersData);
            
            // Verificar si es un array o tiene error
            this.data.products = Array.isArray(productsData) ? productsData : [];
            this.data.config = configData || {};
            this.data.orders = Array.isArray(ordersData) ? ordersData : [];
            
            console.log('Orders cargados:', this.data.orders.length);
        } catch (e) {
            console.error('Error:', e);
            this.data.orders = [];
        }
    },

    renderProducts() {
        const tbody = document.getElementById('admin-products-list');
        if (!tbody) return;

        if (this.data.products.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No hay productos. Agrega uno nuevo.</td></tr>';
            return;
        }

        tbody.innerHTML = this.data.products.map(p => `
            <tr>
                <td>
                    ${p.image ? `<img src="${p.image}" alt="${p.name}">` : '<div style="width:60px;height:60px;background:#f8f4f0;display:flex;align-items:center;justify-content:center;border-radius:4px;">📷</div>'}
                </td>
                <td>${p.name}</td>
                <td style="text-transform:capitalize;">${p.category}</td>
                <td>${parseInt(p.price).toLocaleString()} Gs.</td>
                <td><span class="status ${p.status}">${p.status === 'disponible' ? '✓ Disponible' : '✗ ' + p.status}</span></td>
                <td class="table-actions">
                    <button onclick="editProduct(${p.id})">✏️ Editar</button>
                    <button onclick="deleteProduct(${p.id})" style="border-color:#c62828;color:#c62828;">🗑️</button>
                </td>
            </tr>
        `).join('');
    },

    async addProduct(product) {
        const res = await fetch('api.php?action=add_product', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(product)
        });
        const result = await res.json();
        await this.loadFromAPI();
        this.renderProducts();
        closeProductForm();
        showToast('Producto guardado');
    },

    async updateProduct(id, product) {
        product.id = id;
        const res = await fetch('api.php?action=update_product', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(product)
        });
        await res.json();
        await this.loadFromAPI();
        this.renderProducts();
        closeProductForm();
        showToast('Producto actualizado');
    },

    async deleteProduct(id) {
        if (!confirm('¿Eliminar este producto?')) return;
        await fetch(`api.php?action=delete_product&id=${id}`);
        await this.loadFromAPI();
        this.renderProducts();
        showToast('Producto eliminado');
    },

    showForm(product = null) {
        document.getElementById('product-modal').classList.add('show');
        document.getElementById('form-title').textContent = product ? 'Editar Producto' : 'Nuevo Producto';
        
        if (product) {
            document.getElementById('product-id').value = product.id;
            document.getElementById('product-name').value = product.name;
            document.getElementById('product-category').value = product.category;
            document.getElementById('product-price').value = product.price;
            document.getElementById('product-image').value = product.image || '';
            document.getElementById('product-image-url').value = product.image || '';
            document.getElementById('product-description').value = product.description || '';
            document.querySelector(`input[name="product-status"][value="${product.status}"]`).checked = true;
            this.updateImagePreview(product.image);
        } else {
            document.getElementById('product-form').reset();
            document.getElementById('product-id').value = '';
            this.updateImagePreview(null);
        }
    },

    updateImagePreview(src) {
        const preview = document.getElementById('image-preview');
        if (src) {
            preview.innerHTML = `<img src="${src}" alt="Vista previa">`;
            preview.classList.add('has-image');
        } else {
            preview.innerHTML = '<span class="placeholder">Sin imagen</span>';
            preview.classList.remove('has-image');
        }
    },

    async saveConfig() {
        const shopName = document.getElementById('config-shop-name').value;
        const phone = document.getElementById('config-phone').value.replace(/\s/g, '');
        const password = document.getElementById('config-password').value;
        const bankName = document.getElementById('config-bank-name').value;
        const bankAlias = document.getElementById('config-bank-alias').value;
        const bankType = document.getElementById('config-bank-type').value;
        const bankAccount = document.getElementById('config-bank-account').value;
        const bankHolder = document.getElementById('config-bank-holder').value;

        const config = {
            shop_name: shopName,
            phone: phone,
            admin_password: password || this.data.config.admin_password,
            bank_name: bankName,
            bank_alias: bankAlias,
            bank_type: bankType,
            bank_account: bankAccount,
            bank_holder: bankHolder
        };

        await fetch('api.php?action=save_config', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(config)
        });

        await this.loadFromAPI();
        closeConfigForm();
        showToast('Configuración guardada');
    }
};

function showProductForm(product = null) {
    Admin.showForm(product);
}

function editProduct(id) {
    const product = Admin.data.products.find(p => p.id == id);
    if (product) Admin.showForm(product);
}

async function deleteProduct(id) {
    await Admin.deleteProduct(id);
}

async function saveProduct(e) {
    e.preventDefault();
    
    const id = document.getElementById('product-id').value;
    const product = {
        name: document.getElementById('product-name').value,
        category: document.getElementById('product-category').value,
        price: parseFloat(document.getElementById('product-price').value),
        image: document.getElementById('product-image').value,
        description: document.getElementById('product-description').value,
        status: document.querySelector('input[name="product-status"]:checked').value
    };

    if (id) {
        await Admin.updateProduct(parseInt(id), product);
    } else {
        await Admin.addProduct(product);
    }
}

function showConfigForm() {
    document.getElementById('config-section').style.display = 'block';
    document.getElementById('config-shop-name').value = Admin.data.config.shop_name || 'Valentina';
    document.getElementById('config-phone').value = Admin.data.config.phone || '';
    document.getElementById('config-bank-name').value = Admin.data.config.bank_name || '';
    document.getElementById('config-bank-alias').value = Admin.data.config.bank_alias || '';
    document.getElementById('config-bank-type').value = Admin.data.config.bank_type || '';
    document.getElementById('config-bank-account').value = Admin.data.config.bank_account || '';
    document.getElementById('config-bank-holder').value = Admin.data.config.bank_holder || '';
}

function closeConfigForm() {
    document.getElementById('config-section').style.display = 'none';
}

function saveConfig() {
    Admin.saveConfig();
}

function closeProductForm() {
    document.getElementById('product-modal').classList.remove('show');
}

async function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
        const res = await fetch('api.php?action=upload_image', {
            method: 'POST',
            body: formData
        });
        const data = await res.json();
        
        if (data.success) {
            document.getElementById('product-image').value = data.url;
            document.getElementById('product-image-url').value = '';
            Admin.updateImagePreview(data.url);
            showToast('Imagen subida');
        } else {
            showToast(data.error || 'Error al subir imagen');
        }
    } catch (e) {
        showToast('Error al subir imagen');
    }
}

function handleImageUrlChange(event) {
    const url = event.target.value;
    document.getElementById('product-image').value = url;
    if (url) {
        Admin.updateImagePreview(url);
    } else {
        Admin.updateImagePreview(null);
    }
}

function clearImage() {
    document.getElementById('product-image').value = '';
    document.getElementById('product-image-url').value = '';
    document.getElementById('product-image-file').value = '';
    Admin.updateImagePreview(null);
}

function logoutAdmin() {
    sessionStorage.removeItem('admin_logged');
    sessionStorage.removeItem('admin_user');
    window.location.href = 'index.html';
}

async function exportData() {
    const [products, config] = await Promise.all([
        fetch('api.php?action=get_products').then(r => r.json()),
        fetch('api.php?action=get_config').then(r => r.json())
    ]);
    
    const data = { products, config };
    const dataStr = JSON.stringify(data, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'valeweb_backup.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Datos exportados');
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#333;color:#fff;padding:12px 24px;border-radius:8px;z-index:2000';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function showTab(tabName) {
    document.getElementById('tab-products').style.display = tabName === 'products' ? 'block' : 'none';
    document.getElementById('tab-orders').style.display = tabName === 'orders' ? 'block' : 'none';
    
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    if (tabName === 'orders') {
        Admin.renderOrders();
    }
}

function filterOrders(status) {
    Admin.renderOrders(status);
}

Admin.renderOrders = function(filterStatus = 'all') {
    console.log('renderOrders llamado', 'orders:', this.data.orders);
    
    const container = document.getElementById('orders-list');
    if (!container) {
        console.log('Contenedor no encontrado');
        return;
    }
    
    document.querySelectorAll('.orders-filters .filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.status === filterStatus);
    });

    const orders = filterStatus === 'all' 
        ? this.data.orders 
        : this.data.orders.filter(o => o.status === filterStatus);

    console.log('Pedidos a mostrar:', orders.length);

    if (orders.length === 0) {
        container.innerHTML = '<p style="text-align:center;color:#7a7a7a;padding:2rem;">No hay pedidos</p>';
        return;
    }

    const statusLabels = {
        nuevo: 'Nuevo',
        confirmado: 'Confirmado',
        enviado: 'Enviado',
        entregado: 'Entregado',
        cancelado: 'Cancelado'
    };

    console.log('Orders para mostrar:', orders);
    console.log('Primer pedido items:', orders[0]?.items);

    container.innerHTML = orders.map(order => {
        let items;
        try {
            items = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
            if (!Array.isArray(items)) items = [];
        } catch (e) {
            console.error('Error parseando items:', e);
            items = [];
        }
        
        console.log('Items del pedido:', items);
        
        const itemsHtml = items.map(item => `
            <div class="order-item">
                <span>${item.name || 'Sin nombre'} x${item.quantity || 1}</span>
                <span>${parseInt((item.price || 0) * (item.quantity || 1)).toLocaleString()} Gs.</span>
            </div>
        `).join('');

        const date = new Date(order.created_at);
        const dateStr = date.toLocaleDateString('es-PY', { 
            day: '2-digit', month: 'short', year: 'numeric', 
            hour: '2-digit', minute: '2-digit' 
        });

        return `
            <div class="order-card">
                <div class="order-header">
                    <span class="order-id">Pedido #${order.id}</span>
                    <span class="order-status ${order.status}">${statusLabels[order.status] || order.status}</span>
                </div>
                <div class="order-client">
                    <p><strong>👤 ${order.client_name}</strong></p>
                    <p>📞 ${order.client_phone}</p>
                    <p>📍 ${order.address}${order.location ? ' (' + order.location + ')' : ''}</p>
                    <p class="order-date">🕐 ${dateStr}</p>
                </div>
                <div class="order-items">
                    ${itemsHtml}
                </div>
                <div class="order-total">
                    Total: ${parseInt(order.total).toLocaleString()} Gs.
                </div>
                <div class="order-actions">
                    ${order.status === 'nuevo' ? `<button class="btn-primary" onclick="updateOrderStatus(${order.id}, 'confirmado')">✓ Confirmar</button>` : ''}
                    ${order.status === 'confirmado' ? `<button class="btn-primary" onclick="updateOrderStatus(${order.id}, 'enviado')">📦 Marcar enviado</button>` : ''}
                    ${order.status === 'enviado' ? `<button class="btn-primary" onclick="updateOrderStatus(${order.id}, 'entregado')">✓ Marcar entregado</button>` : ''}
                    ${order.status !== 'cancelado' && order.status !== 'entregado' ? `<button class="btn-danger" onclick="updateOrderStatus(${order.id}, 'cancelado')">✗ Cancelar</button>` : ''}
                </div>
            </div>
        `;
    }).join('');
};

async function updateOrderStatus(orderId, status) {
    if (status === 'cancelado' && !confirm('¿Cancelar este pedido?')) return;
    
    await fetch('api.php?action=update_order_status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: orderId, status: status })
    });
    
    await Admin.loadFromAPI();
    Admin.renderOrders(document.querySelector('.orders-filters .filter-btn.active')?.dataset.status || 'all');
    showToast('Estado actualizado');
}

document.addEventListener('DOMContentLoaded', () => Admin.init());
window.Admin = Admin;