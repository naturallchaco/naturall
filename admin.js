// ============================================
//  NATURALL CHACO - ADMIN SCRIPT
// ============================================

// ===== VERIFICAR AUTENTICACIÓN Y ADMIN =====
function checkAdminAuth() {
    const user = JSON.parse(localStorage.getItem('naturall-user') || 'null');
    if (!user) {
        window.location.href = 'login.html';
        return false;
    }
    if (!user.isAdmin) {
        document.getElementById('adminContent').innerHTML = `
            <div class="admin-access-denied" style="text-align:center;padding:60px 20px;">
                <i class="fas fa-lock" style="font-size:64px;color:#e74c3c;margin-bottom:20px;"></i>
                <h2 style="color:var(--text);margin-bottom:12px;">Acceso Denegado</h2>
                <p style="color:var(--text-muted);">No tenés permisos para acceder a esta sección.</p>
                <br>
                <a href="index.html" style="color:var(--primary);font-weight:600;text-decoration:none;">
                    <i class="fas fa-arrow-left"></i> Volver a la tienda
                </a>
            </div>
        `;
        return false;
    }
    return true;
}

// ===== CERRAR SESIÓN =====
function logout() {
    localStorage.removeItem('naturall-user');
    window.location.href = 'login.html';
}

// ===== CARGAR PRODUCTOS =====
let products = JSON.parse(localStorage.getItem('naturall-products')) || [];
let editingId = null;
let imagePreviewData = null;

// ===== TOAST =====
function showToast(message, isError = false) {
    const el = document.getElementById('toastAdmin');
    el.textContent = message;
    el.className = 'toast-admin show' + (isError ? ' error' : '');
    setTimeout(() => el.classList.remove('show'), 3500);
}

// ===== DRAG & DROP =====
function initDragDrop() {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('imageFile');
    const preview = document.getElementById('dropPreview');
    const previewImg = document.getElementById('previewImg');
    const previewName = document.getElementById('previewName');
    const previewSize = document.getElementById('previewSize');

    dropZone.addEventListener('click', () => fileInput.click());

    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFile(files[0]);
        }
    });

    fileInput.addEventListener('change', function() {
        if (this.files.length > 0) {
            handleFile(this.files[0]);
        }
    });

    function handleFile(file) {
        if (!file.type.startsWith('image/')) {
            showToast('❌ El archivo debe ser una imagen', true);
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showToast('❌ La imagen no debe superar los 5MB', true);
            return;
        }

        const reader = new FileReader();
        reader.onload = function(e) {
            imagePreviewData = e.target.result;
            previewImg.src = imagePreviewData;
            previewName.textContent = file.name;
            previewSize.textContent = (file.size / 1024).toFixed(1) + ' KB';
            preview.style.display = 'flex';
            document.getElementById('imageUrl').value = imagePreviewData;
            showToast('✅ Imagen cargada correctamente');
        };
        reader.readAsDataURL(file);
    }
}

function removeImagePreview() {
    imagePreviewData = null;
    document.getElementById('dropPreview').style.display = 'none';
    document.getElementById('imageUrl').value = '';
    document.getElementById('imageFile').value = '';
    document.getElementById('dropZone').querySelector('p').textContent = 'Arrastrá una imagen o hacé clic para seleccionar';
}

// ===== PRICING =====
function addPricing(weight = '', price = '', stock = 10) {
    const container = document.getElementById('pricingContainer');
    const group = document.createElement('div');
    group.className = 'pricing-group';
    group.innerHTML = `
        <div class="pricing-row">
            <div class="form-group">
                <label>Peso</label>
                <input type="text" class="pricing-weight" placeholder="1kg" value="${weight}" />
            </div>
            <div class="form-group">
                <label>Precio $</label>
                <input type="number" class="pricing-price" placeholder="15700" value="${price}" />
            </div>
            <div class="form-group" style="grid-column:span 1;">
                <label>Stock</label>
                <input type="number" class="pricing-stock" value="${stock}" min="0" />
            </div>
            <button type="button" class="remove-pricing" onclick="removePricing(this)">✕</button>
        </div>
    `;
    container.appendChild(group);
}

function removePricing(btn) {
    const groups = document.querySelectorAll('.pricing-group');
    if (groups.length > 1) {
        btn.closest('.pricing-group').remove();
    } else {
        showToast('Debe haber al menos un peso', true);
    }
}

// ===== ESTADÍSTICAS =====
function renderStats() {
    const totalProducts = products.length;
    const totalStock = products.reduce((sum, p) => sum + (p.stock || 0), 0);
    const lowStock = products.filter(p => p.stock <= 3 && p.stock > 0).length;
    const users = JSON.parse(localStorage.getItem('naturall-users') || '[]');
    const allOrders = JSON.parse(localStorage.getItem('naturall-all-orders') || '[]');

    document.getElementById('statProducts').textContent = totalProducts;
    document.getElementById('statStock').textContent = totalStock;
    document.getElementById('statLowStock').textContent = lowStock;
    document.getElementById('statUsers').textContent = users.length;
    document.getElementById('statOrders').textContent = allOrders.length;

    document.getElementById('tabProductsCount').textContent = totalProducts;
    document.getElementById('tabUsersCount').textContent = users.length;
    document.getElementById('tabOrdersCount').textContent = allOrders.length;

    document.getElementById('productCountLabel').textContent = totalProducts + ' productos';
    document.getElementById('userCountLabel').textContent = users.length + ' usuarios';
    document.getElementById('orderCountLabel').textContent = allOrders.length + ' pedidos';
}

// ===== RENDER PRODUCTOS =====
function renderAdminProducts() {
    const container = document.getElementById('productListAdmin');
    if (products.length === 0) {
        container.innerHTML = `
            <div style="text-align:center;padding:40px 20px;color:var(--text-muted);">
                <i class="fas fa-box-open" style="font-size:40px;color:var(--border-strong);margin-bottom:12px;"></i>
                <p>No hay productos aún. ¡Agregá tu primero!</p>
            </div>
        `;
        return;
    }

    container.innerHTML = products.map((p, index) => {
        const isLowStock = p.stock <= 3 && p.stock > 0;
        const isOutOfStock = p.stock === 0;
        let stockClass = 'in-stock';
        let stockLabel = `✅ ${p.stock} unidades`;
        if (isOutOfStock) { stockClass = 'out-of-stock'; stockLabel = '🚫 Agotado'; }
        else if (isLowStock) { stockClass = 'low-stock'; stockLabel = `⚠️ ${p.stock} unidades`; }

        const weightList = p.presentations.map(w => `${w.weight} $${w.price.toLocaleString()}`).join(' | ');

        return `
            <div class="product-item-admin">
                <div class="info">
                    <img src="${p.image}" alt="${p.name}" 
                         onerror="this.src='https://via.placeholder.com/48/eee/3D5C42?text=📦'" />
                    <div>
                        <div class="name">${p.name}</div>
                        <div class="details">
                            ${p.category} ${p.brand ? '| ' + p.brand : ''}
                            <span class="stock-badge ${stockClass}">${stockLabel}</span>
                        </div>
                        <div class="details">${weightList}</div>
                    </div>
                </div>
                <div class="actions">
                    <button class="btn-edit" onclick="editProduct(${index})"><i class="fas fa-pen"></i> Editar</button>
                    <button class="btn-dup" onclick="duplicateProduct(${index})"><i class="fas fa-copy"></i></button>
                    <button class="btn-del" onclick="deleteProduct(${index})"><i class="fas fa-trash"></i></button>
                </div>
            </div>
        `;
    }).join('');
}

// ===== RENDER USUARIOS =====
function renderUsers() {
    const container = document.getElementById('userListAdmin');
    const users = JSON.parse(localStorage.getItem('naturall-users') || '[]');

    if (users.length === 0) {
        container.innerHTML = `
            <div style="text-align:center;padding:30px 20px;color:var(--text-muted);">
                <i class="fas fa-user-slash" style="font-size:32px;color:var(--border-strong);margin-bottom:8px;"></i>
                <p>No hay usuarios registrados aún.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = users.map(u => {
        const initial = u.name.charAt(0).toUpperCase();
        const isAdmin = u.email === 'naturallchaco@gmail.com';
        return `
            <div class="user-item-admin">
                <div class="user-info">
                    <div class="user-avatar">${initial}</div>
                    <div>
                        <div class="user-name">${u.name} ${isAdmin ? '👑' : ''}</div>
                        <div class="user-email">${u.email}</div>
                    </div>
                </div>
                <div>
                    ${isAdmin ? '<span class="user-badge admin">Administrador</span>' : '<span class="user-badge">Cliente</span>'}
                    <span class="user-date" style="margin-left:10px;">
                        ${u.createdAt ? '📅 ' + new Date(u.createdAt).toLocaleDateString('es-AR') : ''}
                    </span>
                </div>
            </div>
        `;
    }).join('');
}

// ===== RENDER PEDIDOS (TODOS LOS PEDIDOS DE TODOS LOS USUARIOS) =====
function renderOrders() {
    const container = document.getElementById('orderListAdmin');
    const allOrders = JSON.parse(localStorage.getItem('naturall-all-orders') || '[]');

    if (allOrders.length === 0) {
        container.innerHTML = `
            <div class="order-empty">
                <i class="fas fa-shopping-bag"></i>
                <p>No hay pedidos realizados aún.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = allOrders.slice().reverse().map(h => `
        <div class="order-item-admin">
            <div class="order-header">
                <span class="order-date">📅 ${new Date(h.date).toLocaleString('es-AR')}</span>
                <span class="order-total">$${h.total.toLocaleString()}</span>
            </div>
            <div class="order-products">
                ${h.items.map(i => `${i.name} (${i.weight || '1kg'}) x${i.quantity}`).join(', ')}
            </div>
            <div class="order-user">👤 ${h.user || 'Cliente'} · 📧 ${h.email || 'No registrado'}</div>
            ${h.notes ? `<div class="order-notes">📝 ${h.notes}</div>` : ''}
            <div style="font-size:11px;color:var(--text-muted);margin-top:4px;">🆔 Pedido #${h.id}</div>
        </div>
    `).join('');
}

// ===== CRUD PRODUCTOS =====
function deleteProduct(index) {
    if (confirm(`¿Eliminar "${products[index].name}"?`)) {
        products.splice(index, 1);
        localStorage.setItem('naturall-products', JSON.stringify(products));
        renderAdminProducts();
        renderStats();
        showToast('🗑️ Producto eliminado');
    }
}

function duplicateProduct(index) {
    const original = products[index];
    const copy = JSON.parse(JSON.stringify(original));
    copy.id = Date.now();
    copy.name = `${original.name} (copia)`;
    products.push(copy);
    localStorage.setItem('naturall-products', JSON.stringify(products));
    renderAdminProducts();
    renderStats();
    showToast('📋 Producto duplicado');
}

function editProduct(index) {
    const product = products[index];
    if (!product) return;

    editingId = index;
    document.getElementById('editProductId').value = index;
    document.getElementById('productName').value = product.name;
    document.getElementById('productCategory').value = product.category;
    document.getElementById('productBrand').value = product.brand || '';
    document.getElementById('productBadge').value = product.badge || '';
    document.getElementById('productDescription').value = product.description || '';
    document.getElementById('productStock').value = product.stock || 10;
    document.getElementById('imageUrl').value = product.image || '';

    // Cargar pricing
    const container = document.getElementById('pricingContainer');
    container.innerHTML = '';
    product.presentations.forEach(p => {
        addPricing(p.weight, p.price, p.stock || product.stock);
    });

    // Cargar imagen preview
    if (product.image && product.image.startsWith('data:image')) {
        imagePreviewData = product.image;
        document.getElementById('previewImg').src = product.image;
        document.getElementById('previewName').textContent = 'Imagen actual';
        document.getElementById('previewSize').textContent = '—';
        document.getElementById('dropPreview').style.display = 'flex';
    }

    // Cambiar modo
    document.getElementById('formTitle').innerHTML = '<i class="fas fa-pen"></i> Editar Producto';
    document.getElementById('submitBtn').innerHTML = '<i class="fas fa-save"></i> Actualizar Producto';
    document.getElementById('editIndicator').classList.add('show');
    document.getElementById('editProductName').textContent = product.name;

    document.querySelector('.admin-card').scrollIntoView({ behavior: 'smooth' });
}

function cancelEdit() {
    editingId = null;
    resetForm();
}

function resetForm() {
    document.getElementById('editProductId').value = '';
    document.getElementById('productForm').reset();
    document.getElementById('pricingContainer').innerHTML = '';
    addPricing('1kg', '', 10);
    document.getElementById('formTitle').innerHTML = '<i class="fas fa-plus-circle"></i> Agregar Producto';
    document.getElementById('submitBtn').innerHTML = '<i class="fas fa-save"></i> Guardar Producto';
    document.getElementById('editIndicator').classList.remove('show');
    document.getElementById('editProductName').textContent = '';
    removeImagePreview();
}

// ===== GUARDAR PRODUCTO =====
document.getElementById('productForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const name = document.getElementById('productName').value.trim();
    const category = document.getElementById('productCategory').value;
    const brand = document.getElementById('productBrand').value.trim();
    const badge = document.getElementById('productBadge').value;
    const description = document.getElementById('productDescription').value.trim() || 'Producto natural de alta calidad.';
    let stock = parseInt(document.getElementById('productStock').value) || 0;
    let image = document.getElementById('imageUrl').value.trim();

    // Si hay preview de imagen, usarla
    if (imagePreviewData) {
        image = imagePreviewData;
    }

    if (!image) {
        showToast('❌ Agregá una imagen (arrastrá o URL)', true);
        return;
    }

    // Recoger pesos
    const pricingGroups = document.querySelectorAll('.pricing-group');
    const presentations = [];
    let hasError = false;

    pricingGroups.forEach(group => {
        const weight = group.querySelector('.pricing-weight').value.trim();
        const price = parseFloat(group.querySelector('.pricing-price').value);
        const pStock = parseInt(group.querySelector('.pricing-stock').value) || 0;

        if (!weight || isNaN(price) || price <= 0) {
            hasError = true;
            return;
        }
        presentations.push({ weight, price, stock: pStock });
    });

    if (hasError || presentations.length === 0) {
        showToast('❌ Completá todos los pesos y precios', true);
        return;
    }

    // Si la imagen es base64 muy larga
    if (image.startsWith('data:image') && image.length > 500000) {
        showToast('❌ La imagen es muy grande. Usá una URL de la nube.', true);
        return;
    }

    const editIndex = document.getElementById('editProductId').value;

    if (editIndex !== '') {
        // EDITAR
        const idx = parseInt(editIndex);
        products[idx] = {
            ...products[idx],
            name,
            category,
            brand,
            badge,
            description,
            stock,
            image,
            presentations
        };
        localStorage.setItem('naturall-products', JSON.stringify(products));
        showToast('✅ Producto actualizado correctamente');
        cancelEdit();
    } else {
        // CREAR
        const newProduct = {
            id: Date.now(),
            name,
            category,
            brand,
            badge,
            description,
            stock,
            image,
            presentations,
            selectedWeight: presentations[0]?.weight || '1kg'
        };
        products.push(newProduct);
        localStorage.setItem('naturall-products', JSON.stringify(products));
        showToast('✅ Producto agregado correctamente');
        resetForm();
    }

    renderAdminProducts();
    renderStats();
});

// ===== TABS =====
function initTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
            const panelId = 'panel' + this.dataset.tab.charAt(0).toUpperCase() + this.dataset.tab.slice(1);
            document.getElementById(panelId).classList.add('active');
        });
    });
}

// ===== INICIALIZAR =====
document.addEventListener('DOMContentLoaded', function() {
    if (!checkAdminAuth()) return;

    initTabs();
    initDragDrop();

    // Inicializar con un peso
    document.getElementById('pricingContainer').innerHTML = '';
    addPricing('1kg', '', 10);

    renderAdminProducts();
    renderUsers();
    renderOrders();
    renderStats();
});

// ===== EXPORTAR GLOBALES =====
window.addPricing = addPricing;
window.removePricing = removePricing;
window.deleteProduct = deleteProduct;
window.duplicateProduct = duplicateProduct;
window.editProduct = editProduct;
window.cancelEdit = cancelEdit;
window.resetForm = resetForm;
window.logout = logout;
window.removeImagePreview = removeImagePreview;