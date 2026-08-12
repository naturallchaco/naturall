// ============================================
//  NATURALL CHACO - CARRITO (Ticket)
// ============================================

// ===== VERIFICAR AUTENTICACIÓN =====
function checkAuth() {
    const user = JSON.parse(localStorage.getItem('naturall-user') || 'null');
    if (!user) {
        window.location.href = 'login.html';
        return null;
    }
    return user;
}

// ===== CARGAR DATOS =====
let cart = [];
let products = [];

function loadCartData() {
    cart = JSON.parse(localStorage.getItem('naturall-cart') || '[]');
    products = JSON.parse(localStorage.getItem('naturall-products') || '[]');
}

// ===== RENDERIZAR CARRITO (TICKET) =====
function renderCart() {
    const container = document.getElementById('cartContent');
    const user = JSON.parse(localStorage.getItem('naturall-user') || 'null');

    if (!user) {
        container.innerHTML = `
            <div class="ticket">
                <div class="empty-cart">
                    <i class="fas fa-lock"></i>
                    <h3>Iniciá sesión para ver tu carrito</h3>
                    <br>
                    <a href="login.html" style="color:var(--primary);font-weight:600;text-decoration:none;">
                        <i class="fas fa-sign-in-alt"></i> Iniciar sesión
                    </a>
                </div>
            </div>
        `;
        return;
    }

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="ticket">
                <div class="empty-cart">
                    <i class="fas fa-shopping-bag"></i>
                    <h3>Tu carrito está vacío</h3>
                    <p>Parece que aún no agregaste productos.</p>
                    <br>
                    <a href="index.html" style="color:var(--primary);font-weight:600;text-decoration:none;">
                        <i class="fas fa-arrow-left"></i> Empezá a comprar
                    </a>
                </div>
            </div>
        `;
        return;
    }

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const subtotal = total; // Por ahora sin descuentos

    // Calcular cantidad total de items
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    // Cargar notas guardadas
    const savedNotes = localStorage.getItem('naturall-notes') || '';

    const itemsHtml = cart.map((item, index) => `
        <div class="ticket-item">
            <div>
                <div class="item-name">${item.name}</div>
                <div class="item-weight">${item.weight} - $${item.price.toLocaleString()} c/u</div>
            </div>
            <div class="item-qty">
                <button onclick="updateQty(${index}, -1)" aria-label="Disminuir cantidad">−</button>
                <span>${item.quantity}</span>
                <button onclick="updateQty(${index}, 1)" aria-label="Aumentar cantidad">+</button>
            </div>
            <div class="item-total">
                $${(item.price * item.quantity).toLocaleString()}
                <button class="item-remove" onclick="removeItem(${index})" aria-label="Eliminar producto">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');

    container.innerHTML = `
        <div class="ticket">
            <div class="ticket-header">
                <h1>🧾 NaturAll Chaco</h1>
                <p>${new Date().toLocaleDateString('es-AR', { 
                    weekday: 'long', 
                    day: 'numeric', 
                    month: 'long', 
                    year: 'numeric' 
                })}</p>
                <p style="font-size:12px;color:var(--text-muted);">
                    <i class="fas fa-user"></i> ${user.name} · ${user.email}
                </p>
                <p style="font-size:12px;color:var(--text-muted);">
                    <i class="fas fa-hashtag"></i> ${totalItems} productos
                </p>
            </div>

            <div class="ticket-items">
                ${itemsHtml}
            </div>

            <div class="ticket-totals">
                <div class="total-row">
                    <span>Subtotal</span>
                    <span>$${subtotal.toLocaleString()}</span>
                </div>
                <div class="total-row">
                    <span>Descuentos</span>
                    <span>$0</span>
                </div>
                <div class="total-row grand">
                    <span>Total</span>
                    <span>$${total.toLocaleString()}</span>
                </div>
            </div>

            <div class="ticket-notes">
                <label for="orderNotes"><i class="fas fa-pen"></i> Notas para el pedido</label>
                <textarea id="orderNotes" placeholder="Ej: Retiro después de las 18hs, llamar al llegar..." rows="2">${savedNotes}</textarea>
            </div>

            <div class="ticket-actions">
                <button class="btn-clear" onclick="clearCart()">
                    <i class="fas fa-trash"></i> Vaciar
                </button>
                <button class="btn-whatsapp" onclick="checkout()">
                    <i class="fab fa-whatsapp"></i> Enviar pedido
                </button>
            </div>

            <div style="text-align:center;margin-top:16px;font-size:11px;color:var(--text-muted);border-top:1px dashed var(--border);padding-top:12px;">
                <i class="fas fa-store"></i> Retiro en el local - Liniers 382, Resistencia
            </div>
        </div>
    `;

    // Guardar notas en tiempo real
    const notesTextarea = document.getElementById('orderNotes');
    if (notesTextarea) {
        notesTextarea.addEventListener('input', function() {
            localStorage.setItem('naturall-notes', this.value);
        });
    }

    // Actualizar badge del header
    updateBadge();
}

// ===== ACTUALIZAR CANTIDAD =====
function updateQty(index, delta) {
    const item = cart[index];
    if (!item) return;

    const newQty = Math.max(1, item.quantity + delta);
    
    // Verificar stock
    const product = products.find(p => p.id === item.id);
    if (product && product.stock !== undefined && newQty > product.stock) {
        showToast(`❌ Solo quedan ${product.stock} unidades de ${item.name}`, 'error');
        return;
    }
    
    item.quantity = newQty;
    localStorage.setItem('naturall-cart', JSON.stringify(cart));
    renderCart();
}

// ===== ELIMINAR ITEM =====
function removeItem(index) {
    const item = cart[index];
    if (!item) return;
    
    if (confirm(`¿Eliminar "${item.name} (${item.weight})" del carrito?`)) {
        cart.splice(index, 1);
        localStorage.setItem('naturall-cart', JSON.stringify(cart));
        renderCart();
        showToast(`🗑️ ${item.name} eliminado`, 'info');
    }
}

// ===== VACIAR CARRITO =====
function clearCart() {
    if (cart.length === 0) return;
    
    if (confirm('¿Vaciar todo el carrito?')) {
        cart = [];
        localStorage.setItem('naturall-cart', JSON.stringify(cart));
        renderCart();
        showToast('🛒 Carrito vaciado', 'info');
    }
}

// ===== CHECKOUT (Enviar por WhatsApp) =====
function checkout() {
    if (cart.length === 0) {
        showToast('🛒 El carrito está vacío', 'warning');
        return;
    }

    const user = JSON.parse(localStorage.getItem('naturall-user') || 'null');
    const notes = document.getElementById('orderNotes')?.value.trim() || '';
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Crear mensaje para WhatsApp
    const items = cart.map(item => 
        `${item.name} (${item.weight}) x${item.quantity} = $${(item.price * item.quantity).toLocaleString()}`
    ).join('%0A');

    const mensaje = `🌿 *NUEVO PEDIDO - NaturAll Chaco*%0A%0A` +
                    `👤 *Cliente:* ${user ? user.name : 'Cliente'}%0A` +
                    `📧 *Email:* ${user ? user.email : 'No registrado'}%0A` +
                    `📅 *Fecha:* ${new Date().toLocaleString('es-AR')}%0A%0A` +
                    `📦 *Productos:*%0A${items}%0A%0A` +
                    `💰 *Total:* $${total.toLocaleString()}%0A%0A` +
                    `${notes ? `📝 *Notas:* ${notes}%0A%0A` : ''}` +
                    `📍 *Retiro en el local - Liniers 382, Resistencia*`;

    const whatsappURL = `https://wa.me/5493625144643?text=${mensaje}`;
    window.open(whatsappURL, '_blank');

    // Guardar en historial de pedidos
    const history = JSON.parse(localStorage.getItem('naturall-history') || '[]');
    history.push({
        date: Date.now(),
        items: cart.map(item => ({
            name: item.name,
            weight: item.weight,
            quantity: item.quantity,
            price: item.price,
            subtotal: item.price * item.quantity
        })),
        total: total,
        user: user ? user.name : 'Cliente',
        email: user ? user.email : 'No registrado',
        notes: notes
    });
    localStorage.setItem('naturall-history', JSON.stringify(history));

    // Vaciar carrito después de enviar
    cart = [];
    localStorage.setItem('naturall-cart', JSON.stringify(cart));
    renderCart();
    showToast('✅ Pedido enviado a WhatsApp', 'success');
}

// ===== ACTUALIZAR BADGE DEL CARRITO =====
function updateBadge() {
    const total = cart.reduce((sum, item) => sum + item.quantity, 0);
    const badge = document.getElementById('cartCount');
    if (badge) {
        badge.textContent = total;
    }
}

// ===== TOAST NOTIFICATIONS =====
function showToast(message, type = 'success') {
    // Verificar si ya existe un toast container
    let container = document.getElementById('toastContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toastContainer';
        container.style.cssText = `
            position: fixed;
            bottom: 100px;
            right: 20px;
            z-index: 9999;
            display: flex;
            flex-direction: column;
            gap: 8px;
            max-width: 340px;
        `;
        document.body.appendChild(container);
    }

    const icons = { 
        success: '✅', 
        error: '❌', 
        warning: '⚠️', 
        info: 'ℹ️' 
    };

    const toast = document.createElement('div');
    toast.style.cssText = `
        padding: 12px 18px;
        border-radius: 12px;
        background: white;
        border-left: 4px solid ${type === 'success' ? '#3D5C42' : type === 'error' ? '#EF4444' : type === 'warning' ? '#D7A62E' : '#3B82F6'};
        box-shadow: 0 8px 30px rgba(0,0,0,0.12);
        animation: slideInRight 0.4s ease;
        display: flex;
        align-items: center;
        gap: 10px;
        font-weight: 600;
        font-size: 14px;
        border: 1px solid #E6DCC5;
    `;
    toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span> ${message}`;
    container.appendChild(toast);

    // Eliminar después de 3.5 segundos
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 400);
    }, 3500);
}

// ===== CERRAR SESIÓN =====
function logout() {
    localStorage.removeItem('naturall-user');
    window.location.href = 'login.html';
}

// ===== INICIALIZAR =====
document.addEventListener('DOMContentLoaded', function() {
    // Verificar autenticación
    const user = checkAuth();
    if (!user) return;

    // Cargar datos
    loadCartData();
    renderCart();

    // Si el carrito cambia en otra pestaña, actualizar
    window.addEventListener('storage', function(e) {
        if (e.key === 'naturall-cart') {
            cart = JSON.parse(e.newValue || '[]');
            renderCart();
        }
        if (e.key === 'naturall-products') {
            products = JSON.parse(e.newValue || '[]');
        }
    });

    // Actualizar al volver a la página
    window.addEventListener('focus', function() {
        loadCartData();
        renderCart();
    });

    // Actualizar badge al cargar
    updateBadge();

    // Mostrar el nombre del usuario
    const userNameDisplay = document.getElementById('userNameDisplay');
    if (userNameDisplay && user) {
        userNameDisplay.textContent = user.name.split(' ')[0];
    }
});

// ===== AGREGAR ESTILO DE ANIMACIÓN =====
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
`;
document.head.appendChild(style);