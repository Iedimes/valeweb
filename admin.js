const Admin = {
    isLoggedIn: false,
    data: { products: [], config: {} },

    init() {
        const saved = localStorage.getItem('valentia_shop');
        if (!saved) {
            window.location.href = 'index.html';
            return;
        }

        this.data = JSON.parse(saved);
        this.renderProducts();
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
                <td>${p.price.toLocaleString()} Gs.</td>
                <td><span class="status ${p.status}">${p.status === 'disponible' ? '✓ Disponible' : '✗ ' + p.status}</span></td>
                <td class="table-actions">
                    <button onclick="editProduct(${p.id})">✏️ Editar</button>
                    <button onclick="deleteProduct(${p.id})" style="border-color:#c62828;color:#c62828;">🗑️</button>
                </td>
            </tr>
        `).join('');
    },

    saveData() {
        localStorage.setItem('valentia_shop', JSON.stringify(this.data));
    },

    addProduct(product) {
        const id = Date.now();
        this.data.products.push({ ...product, id });
        this.saveData();
        this.renderProducts();
        closeProductForm();
        showToast('Producto guardado');
    },

    updateProduct(id, product) {
        const index = this.data.products.findIndex(p => p.id === id);
        if (index !== -1) {
            this.data.products[index] = { ...this.data.products[index], ...product };
            this.saveData();
            this.renderProducts();
            closeProductForm();
            showToast('Producto actualizado');
        }
    },

    deleteProduct(id) {
        if (!confirm('¿Eliminar este producto?')) return;
        this.data.products = this.data.products.filter(p => p.id !== id);
        this.saveData();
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

    saveConfig() {
        const shopName = document.getElementById('config-shop-name').value;
        const phone = document.getElementById('config-phone').value.replace(/\s/g, '');
        const password = document.getElementById('config-password').value;

        this.data.config.shopName = shopName;
        if (phone) this.data.config.phone = phone;
        if (password) this.data.config.adminPassword = password;

        this.saveData();
        closeConfigForm();
        showToast('Configuración guardada');
    }
};

function showProductForm(product = null) {
    Admin.showForm(product);
}

function editProduct(id) {
    const product = Admin.data.products.find(p => p.id === id);
    if (product) Admin.showForm(product);
}

function deleteProduct(id) {
    Admin.deleteProduct(id);
}

function saveProduct(e) {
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
        Admin.updateProduct(parseInt(id), product);
    } else {
        Admin.addProduct(product);
    }
}

function showConfigForm() {
    document.getElementById('config-section').style.display = 'block';
    document.getElementById('config-shop-name').value = Admin.data.config.shopName || 'Valentía';
    document.getElementById('config-phone').value = Admin.data.config.phone || '';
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

function handleImageUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('product-image').value = e.target.result;
            document.getElementById('product-image-url').value = '';
            Admin.updateImagePreview(e.target.result);
        };
        reader.readAsDataURL(file);
    }
}

function clearImage() {
    document.getElementById('product-image').value = '';
    document.getElementById('product-image-url').value = '';
    document.getElementById('product-image-file').value = '';
    Admin.updateImagePreview(null);
}

function logoutAdmin() {
    window.location.href = 'index.html';
}

function exportData() {
    const dataStr = JSON.stringify(Admin.data, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'valentia_backup.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Datos exportados');
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#333;color:#fff;padding:12px 24px;border-radius:8px;z-index:2000;animation:fadeIn 0.3s';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

document.addEventListener('DOMContentLoaded', () => Admin.init());
window.Admin = Admin;