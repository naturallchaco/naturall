// ============================================
//  NATURALL CHACO - SCRIPT PRINCIPAL
// ============================================

// ===== VERIFICAR AUTENTICACIÓN CON PERSISTENCIA =====
function checkAuth() {
    const user = JSON.parse(localStorage.getItem('naturall-user') || 'null');
    if (!user) {
        window.location.href = 'login.html';
        return null;
    }
    return user;
}

// ===== CERRAR SESIÓN (mantiene credenciales guardadas si "Recordarme" estaba activo) =====
function logout() {
    // Si hay credenciales guardadas, las mantenemos
    const remembered = localStorage.getItem('naturall-remembered');
    // Eliminar solo la sesión actual
    localStorage.removeItem('naturall-user');
    // Redirigir al login
    window.location.href = 'login.html';
}

// ===== VERIFICAR SESIÓN EN CADA CARGA =====
function checkSession() {
    const user = JSON.parse(localStorage.getItem('naturall-user') || 'null');
    const remembered = JSON.parse(localStorage.getItem('naturall-remembered') || 'null');
    
    // Si no hay usuario pero hay credenciales guardadas, intentar auto-login
    if (!user && remembered) {
        // Intentar login automático con las credenciales guardadas
        const users = JSON.parse(localStorage.getItem('naturall-users') || '[]');
        const adminEmail = 'naturallchaco@gmail.com';
        const adminPassword = 'Ameghino2265';
        
        let foundUser = null;
        
        if (remembered.email === adminEmail && remembered.password === adminPassword) {
            foundUser = {
                email: adminEmail,
                name: 'Administrador',
                isAdmin: true
            };
        } else {
            const found = users.find(u => u.email === remembered.email && u.password === remembered.password);
            if (found) {
                foundUser = {
                    email: found.email,
                    name: found.name,
                    isAdmin: false
                };
            }
        }
        
        if (foundUser) {
            localStorage.setItem('naturall-user', JSON.stringify(foundUser));
            return foundUser;
        } else {
            // Las credenciales guardadas ya no son válidas
            localStorage.removeItem('naturall-remembered');
            return null;
        }
    }
    
    return user;
}

// ===== MOSTRAR USUARIO =====
function updateUserUI(user) {
    if (user) {
        const nameDisplay = document.getElementById('userNameDisplay');
        if (nameDisplay) {
            nameDisplay.textContent = user.name.split(' ')[0];
        }
        
        const accountBtn = document.getElementById('accountBtn');
        if (accountBtn) {
            accountBtn.innerHTML = `
                <i class="fas fa-user"></i>
                <span>${user.name.split(' ')[0]}</span>
                <span style="font-size:12px;opacity:0.7;cursor:pointer;" onclick="event.stopPropagation();logout()">
                    <i class="fas fa-sign-out-alt"></i>
                </span>
            `;
        }
        
        // Mostrar admin link si es admin
        const adminLink = document.getElementById('adminNavLink');
        if (adminLink) {
            if (user.isAdmin) {
                adminLink.style.display = 'flex';
            } else {
                adminLink.style.display = 'none';
            }
        }
    }
}

// ===== DATOS =====
let products = [];
let cart = [];
let currentCategory = 'todos';
let currentSearch = '';

// ===== PRODUCTOS POR DEFECTO =====
function getDefaultProducts() {
    return [
        {
            id: 1,
            name: "Almendra non pareil chilena extragrande",
            category: "frutos-secos",
            brand: "NATURALL",
            description: "Almendras de la más alta calidad, tamaño extragrande. Ideal para consumo directo o repostería.",
            image: "https://images.unsplash.com/photo-1606041008023-472dfb5e5302?w=400&h=300&fit=crop",
            badge: "destacado",
            stock: 15,
            presentations: [{ weight: "1kg", price: 27550 }]
        },
        {
            id: 2,
            name: "Nuez mariposa extra light",
            category: "frutos-secos",
            brand: "NATURALL",
            description: "Nueces mariposa de primera calidad, extra light. Ricas en omega-3 y antioxidantes.",
            image: "https://images.unsplash.com/photo-1600792250481-92e3d54af0d1?w=400&h=300&fit=crop",
            badge: "mas-vendido",
            stock: 12,
            presentations: [
                { weight: "250gr", price: 4500 },
                { weight: "500gr", price: 8500 },
                { weight: "1kg", price: 15000 }
            ]
        },
        {
            id: 3,
            name: "Maní salado",
            category: "frutos-secos",
            brand: "NATURALL",
            description: "Maní salado tostado, crujiente y sabroso. Ideal para picoteo.",
            image: "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=400&h=300&fit=crop",
            badge: "",
            stock: 20,
            presentations: [
                { weight: "500gr", price: 1800 },
                { weight: "1kg", price: 3000 }
            ]
        },
        {
            id: 4,
            name: "Mixto frutas deshidratadas",
            category: "frutas-secas",
            brand: "NATURALL",
            description: "Mezcla de ciruela, pera, damasco y durazno deshidratados. Dulces y nutritivos.",
            image: "https://images.unsplash.com/photo-1624639417117-17a317a4f554?w=400&h=300&fit=crop",
            badge: "",
            stock: 10,
            presentations: [
                { weight: "500gr", price: 7500 },
                { weight: "1kg", price: 14000 }
            ]
        },
        {
            id: 5,
            name: "Ciruela d'aggen",
            category: "frutas-secas",
            brand: "NATURALL",
            description: "Ciruelas deshidratadas de la variedad d'aggen. Suaves, dulces y con alto contenido de fibra.",
            image: "https://images.unsplash.com/photo-1624639417117-17a317a4f554?w=400&h=300&fit=crop",
            badge: "",
            stock: 8,
            presentations: [
                { weight: "250gr", price: 3000 },
                { weight: "500gr", price: 5000 },
                { weight: "1kg", price: 9500 }
            ]
        },
        {
            id: 6,
            name: "Frutas glaseadas",
            category: "frutas-secas",
            brand: "NATURALL",
            description: "Mezcla de frutas glaseadas: sandía, naranja, papaya y damasco. Perfectas para repostería.",
            image: "https://images.unsplash.com/photo-1624639417117-17a317a4f554?w=400&h=300&fit=crop",
            badge: "",
            stock: 6,
            presentations: [
                { weight: "500gr", price: 6000 },
                { weight: "1kg", price: 10000 }
            ]
        },
        {
            id: 7,
            name: "Pasas de uvas negras s/semillas",
            category: "frutas-secas",
            brand: "NATURALL",
            description: "Pasas de uvas negras sin semillas. Dulces y energéticas, ideales para cereales y repostería.",
            image: "https://images.unsplash.com/photo-1624639417117-17a317a4f554?w=400&h=300&fit=crop",
            badge: "",
            stock: 14,
            presentations: [
                { weight: "250gr", price: 1500 },
                { weight: "500gr", price: 2800 },
                { weight: "1kg", price: 5000 }
            ]
        },
        {
            id: 8,
            name: "Chía premium",
            category: "endulzantes",
            brand: "NATURALL",
            description: "Semillas de chía premium, fuente de omega-3, fibra y proteínas. Ideal para yogures y batidos.",
            image: "https://images.unsplash.com/photo-1595563487003-12ea9c7daa2a?w=400&h=300&fit=crop",
            badge: "destacado",
            stock: 18,
            presentations: [
                { weight: "250gr", price: 2800 },
                { weight: "500gr", price: 4500 },
                { weight: "1kg", price: 7800 }
            ]
        },
        {
            id: 9,
            name: "Lino nacional",
            category: "endulzantes",
            brand: "NATURALL",
            description: "Semillas de lino nacional, ricas en fibra y ácidos grasos esenciales.",
            image: "https://images.unsplash.com/photo-1595563487003-12ea9c7daa2a?w=400&h=300&fit=crop",
            badge: "",
            stock: 12,
            presentations: [
                { weight: "500gr", price: 2000 },
                { weight: "1kg", price: 3500 }
            ]
        },
        {
            id: 10,
            name: "Girasol premium",
            category: "endulzantes",
            brand: "NATURALL",
            description: "Semillas de girasol premium, tostadas y saladas. Snack saludable y nutritivo.",
            image: "https://images.unsplash.com/photo-1595563487003-12ea9c7daa2a?w=400&h=300&fit=crop",
            badge: "",
            stock: 20,
            presentations: [
                { weight: "250gr", price: 1500 },
                { weight: "500gr", price: 2500 },
                { weight: "1kg", price: 4000 }
            ]
        },
        {
            id: 11,
            name: "Avena instantánea",
            category: "avena",
            brand: "NATURALL",
            description: "Avena instantánea, lista en 3 minutos. Perfecta para un desayuno rápido y saludable.",
            image: "https://images.unsplash.com/photo-1613721579322-64c5e8bbd7c8?w=400&h=300&fit=crop",
            badge: "",
            stock: 25,
            presentations: [{ weight: "1kg", price: 1900 }]
        },
        {
            id: 12,
            name: "Arroz yamaní integral",
            category: "arroces",
            brand: "NATURALL",
            description: "Arroz yamaní integral, rico en fibra y nutrientes. Ideal para dietas saludables.",
            image: "https://images.unsplash.com/photo-1586201375761-83865001e31b?w=400&h=300&fit=crop",
            badge: "",
            stock: 20,
            presentations: [{ weight: "1kg", price: 2400 }]
        },
        {
            id: 13,
            name: "Chips chocolate semi Alpino",
            category: "dulces",
            brand: "ALPINO",
            description: "Chips de chocolate semiamargo Alpino. Ideales para galletas, brownies y repostería.",
            image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400&h=300&fit=crop",
            badge: "",
            stock: 8,
            presentations: [{ weight: "1kg", price: 12700 }]
        },
        {
            id: 14,
            name: "Cacao amargo uruguayo premium",
            category: "dulces",
            brand: "NATURALL",
            description: "Cacao amargo premium de Uruguay. Puro y de alta calidad para preparaciones.",
            image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400&h=300&fit=crop",
            badge: "nuevo",
            stock: 6,
            presentations: [
                { weight: "500gr", price: 7500 },
                { weight: "1kg", price: 13500 }
            ]
        },
        {
            id: 15,
            name: "Extracto de vainilla El Castillo 62ml",
            category: "dulces",
            brand: "EL CASTILLO",
            description: "Extracto de vainilla puro El Castillo. Presentación de 62ml, ideal para repostería.",
            image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400&h=300&fit=crop",
            badge: "",
            stock: 10,
            presentations: [{ weight: "62ml", price: 4550 }]
        }
    ];
}

// ===== CARGAR DATOS =====
function loadProducts() {
    const saved = localStorage.getItem('naturall-products');
    if (saved) {
        try {
            products = JSON.parse(saved);
        } catch {
            products = getDefaultProducts();
        }
    } else {
        products = getDefaultProducts();
    }
    products = products.map(p => ({
        ...p,
        stock: p.stock !== undefined ? p.stock : 10,
        presentations: p.presentations || [{ weight: "1kg", price: 1000 }],
        selectedWeight: p.selectedWeight || p.presentations?.[0]?.weight || "1kg"
    }));
    localStorage.setItem('naturall-products', JSON.stringify(products));
}

function loadCart() {
    const saved = localStorage.getItem('naturall-cart');
    if (saved) {
        try {
            cart = JSON.parse(saved);
        } catch {
            cart = [];
        }
    }
    updateCartUI();
}

function saveCart() {
    localStorage.setItem('naturall-cart', JSON.stringify(cart));
    updateCartUI();
}

// ===== OBTENER PRECIO =====
function getPriceForPresentation(presentations, weight) {
    const found = presentations.find(p => p.weight === weight);
    return found ? found.price : presentations[0].price;
}

function getLowestPrice(presentations) {
    if (!presentations || presentations.length === 0) return 0;
    return Math.min(...presentations.map(p => p.price));
}

// ===== AÑADIR AL CARRITO =====
function addToCart(productId, weight, quantity) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const presentation = product.presentations.find(p => p.weight === weight);
    if (!presentation) return;

    if (product.stock !== undefined && product.stock < quantity) {
        showToast(`❌ Solo quedan ${product.stock} unidades de ${product.name}`, 'error');
        return;
    }

    const price = presentation.price;
    const existing = cart.find(item => item.id === productId && item.weight === weight);
    
    if (existing) {
        const newQty = existing.quantity + quantity;
        if (product.stock !== undefined && product.stock < newQty) {
            showToast(`❌ No hay suficiente stock de ${product.name}`, 'error');
            return;
        }
        existing.quantity = newQty;
    } else {
        cart.push({
            id: productId,
            name: product.name,
            weight: weight,
            quantity: quantity,
            price: price,
            image: product.image,
            maxStock: product.stock
        });
    }

    saveCart();
    showToast(`✅ ${quantity} x ${product.name} (${weight}) agregado`, 'success');
}

function updateCartUI() {
    const total = cart.reduce((sum, item) => sum + item.quantity, 0);
    const badge = document.getElementById('cartCount');
    if (badge) {
        badge.textContent = total;
    }
    localStorage.setItem('naturall-cart', JSON.stringify(cart));
}

// ============================================
//  CARRUSEL - FUNCIONES DE MOVIMIENTO
// ============================================

let carouselIndex = 0;
let carouselInterval = null;
let carouselSlides = [];

function initCarousel() {
    console.log("🔄 Iniciando carrusel...");
    
    const container = document.getElementById('heroCarousel');
    if (!container) {
        console.error("❌ No se encontró el contenedor del carrusel (#heroCarousel)");
        return;
    }

    carouselSlides = container.querySelectorAll('.carousel-slide');
    
    if (carouselSlides.length === 0) {
        console.error("❌ No se encontraron slides (.carousel-slide) dentro del contenedor");
        return;
    }

    console.log(`✅ Carrusel iniciado con ${carouselSlides.length} slides`);

    // Configurar dots
    const dotsContainer = document.getElementById('carouselDots');
    if (dotsContainer) {
        dotsContainer.innerHTML = '';
        carouselSlides.forEach((_, index) => {
            const dot = document.createElement('button');
            dot.className = `dot ${index === 0 ? 'active' : ''}`;
            dot.dataset.index = index;
            dot.addEventListener('click', () => goToSlide(index));
            dotsContainer.appendChild(dot);
        });
    }

    // Configurar botones
    const prevBtn = document.getElementById('carouselPrev');
    const nextBtn = document.getElementById('carouselNext');

    if (prevBtn) {
        const newPrevBtn = prevBtn.cloneNode(true);
        prevBtn.parentNode.replaceChild(newPrevBtn, prevBtn);
        newPrevBtn.addEventListener('click', () => goToSlide(carouselIndex - 1));
    }

    if (nextBtn) {
        const newNextBtn = nextBtn.cloneNode(true);
        nextBtn.parentNode.replaceChild(newNextBtn, nextBtn);
        newNextBtn.addEventListener('click', () => goToSlide(carouselIndex + 1));
    }

    // Mostrar el primer slide
    goToSlide(0);
    
    // Iniciar auto-play
    startCarousel();
}

function goToSlide(index) {
    if (!carouselSlides || carouselSlides.length === 0) return;

    if (index < 0) index = carouselSlides.length - 1;
    if (index >= carouselSlides.length) index = 0;

    carouselSlides.forEach((slide, i) => {
        slide.classList.toggle('active', i === index);
    });

    const dots = document.querySelectorAll('#carouselDots .dot');
    dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === index);
    });

    carouselIndex = index;
    console.log(`📸 Slide ${index + 1} de ${carouselSlides.length}`);
    
    resetCarouselTimer();
}

function startCarousel() {
    if (carouselInterval) {
        clearInterval(carouselInterval);
        carouselInterval = null;
    }

    console.log("▶️ Iniciando auto-play del carrusel...");
    
    if (carouselSlides.length > 1) {
        carouselInterval = setInterval(() => {
            goToSlide(carouselIndex + 1);
        }, 4000);
    } else {
        console.log("ℹ️ Solo hay 1 slide, no se inicia auto-play");
    }
}

function resetCarouselTimer() {
    startCarousel();
}

// ============================================
//  CARRUSEL EDITABLE
// ============================================

// Slides por defecto
const defaultSlides = [
    {
        id: 1,
        badge: '🔥 OFERTA ESPECIAL',
        title: '¡Llevate 3kg de Avena por solo $5.400!',
        description: 'Ideal para tu desayuno saludable. Stock limitado.',
        price: '$5.400',
        oldPrice: '$6.800',
        btnText: 'Ver Producto',
        btnAction: "scrollToSection('productos')",
        image: 'https://images.unsplash.com/photo-1613721579322-64c5e8bbd7c8?w=400&h=300&fit=crop',
        bg: 'linear-gradient(135deg, #263D2A, #3D5C42)'
    },
    {
        id: 2,
        badge: '💚 COMBO SALUDABLE',
        title: 'Chía 1/2kg + Quinoa 1kg = $6.500',
        description: 'Superfoods para tu día a día. ¡Aprovechá!',
        price: '$6.500',
        oldPrice: '$8.200',
        btnText: 'Ver Combo',
        btnAction: "filterCategory('combos')",
        image: 'https://images.unsplash.com/photo-1595563487003-12ea9c7daa2a?w=400&h=300&fit=crop',
        bg: 'linear-gradient(135deg, #5B4530, #8A6F52)'
    },
    {
        id: 3,
        badge: '🎁 REGALO',
        title: 'Comprá más de $20.000 y llevate un frasco de Miel gratis',
        description: 'Promoción válida todo el mes. ¡No te lo pierdas!',
        price: '',
        oldPrice: '',
        btnText: 'Aprovechar',
        btnAction: "scrollToSection('productos')",
        image: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400&h=300&fit=crop',
        bg: 'linear-gradient(135deg, #3D5C42, #263D2A)'
    },
    {
        id: 4,
        badge: '🌟 NUEVO',
        title: 'Almendras extragrande - Precio especial por kg',
        description: 'Calidad premium al mejor precio mayorista.',
        price: '$27.550',
        oldPrice: '$32.000',
        btnText: 'Ver Producto',
        btnAction: "scrollToSection('productos')",
        image: 'https://images.unsplash.com/photo-1606041008023-472dfb5e5302?w=400&h=300&fit=crop',
        bg: 'linear-gradient(135deg, #1a3a2a, #2d5e3b)'
    }
];

function loadCarouselSlides() {
    const saved = localStorage.getItem('naturall-carousel');
    if (saved) {
        try {
            return JSON.parse(saved);
        } catch {
            return defaultSlides;
        }
    }
    return defaultSlides;
}

function saveCarouselSlides(slides) {
    localStorage.setItem('naturall-carousel', JSON.stringify(slides));
}

function renderCarousel() {
    const slides = loadCarouselSlides();
    const container = document.getElementById('heroCarousel');
    
    container.innerHTML = slides.map((slide, index) => `
        <div class="carousel-slide ${index === 0 ? 'active' : ''}" style="background: ${slide.bg};">
            <div class="carousel-content">
                <span class="carousel-badge">${slide.badge}</span>
                <h2>${slide.title}</h2>
                <p>${slide.description}</p>
                ${slide.price ? `
                <div class="carousel-prices">
                    <span class="carousel-price">${slide.price}</span>
                    ${slide.oldPrice ? `<span class="carousel-old-price">${slide.oldPrice}</span>` : ''}
                </div>
                ` : ''}
                <button class="carousel-btn" onclick="${slide.btnAction}">${slide.btnText}</button>
            </div>
            <div class="carousel-image">
                <img src="${slide.image}" alt="${slide.title}" loading="lazy" />
            </div>
        </div>
    `).join('');

    // Reiniciar dots
    const dotsContainer = document.getElementById('carouselDots');
    dotsContainer.innerHTML = slides.map((_, i) => `
        <button class="dot ${i === 0 ? 'active' : ''}" data-index="${i}"></button>
    `).join('');

    // IMPORTANTE: Inicializar el carrusel después de renderizar
    setTimeout(() => {
        initCarousel();
    }, 100);
}

// ===== EDITOR CARRUSEL =====
function openCarouselEditor() {
    const user = JSON.parse(localStorage.getItem('naturall-user') || 'null');
    if (!user || !user.isAdmin) {
        showToast('❌ Solo administradores pueden editar el carrusel', 'error');
        return;
    }

    const slides = loadCarouselSlides();
    const modal = document.getElementById('carouselEditorModal');
    const content = document.getElementById('carouselEditorContent');

    content.innerHTML = slides.map((slide, index) => `
        <div style="background:var(--bg);border-radius:var(--radius);padding:16px;margin-bottom:12px;border:1px solid var(--border);">
            <h4 style="margin-bottom:8px;">Slide ${index + 1}</h4>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <div class="form-group">
                    <label style="font-size:12px;">Badge</label>
                    <input type="text" class="carousel-input" data-index="${index}" data-field="badge" value="${slide.badge}" style="width:100%;padding:6px 10px;border:2px solid var(--border);border-radius:var(--radius-sm);font-size:13px;" />
                </div>
                <div class="form-group">
                    <label style="font-size:12px;">Título</label>
                    <input type="text" class="carousel-input" data-index="${index}" data-field="title" value="${slide.title}" style="width:100%;padding:6px 10px;border:2px solid var(--border);border-radius:var(--radius-sm);font-size:13px;" />
                </div>
                <div class="form-group" style="grid-column:1/-1;">
                    <label style="font-size:12px;">Descripción</label>
                    <input type="text" class="carousel-input" data-index="${index}" data-field="description" value="${slide.description}" style="width:100%;padding:6px 10px;border:2px solid var(--border);border-radius:var(--radius-sm);font-size:13px;" />
                </div>
                <div class="form-group">
                    <label style="font-size:12px;">Precio</label>
                    <input type="text" class="carousel-input" data-index="${index}" data-field="price" value="${slide.price}" style="width:100%;padding:6px 10px;border:2px solid var(--border);border-radius:var(--radius-sm);font-size:13px;" />
                </div>
                <div class="form-group">
                    <label style="font-size:12px;">Precio anterior</label>
                    <input type="text" class="carousel-input" data-index="${index}" data-field="oldPrice" value="${slide.oldPrice}" style="width:100%;padding:6px 10px;border:2px solid var(--border);border-radius:var(--radius-sm);font-size:13px;" />
                </div>
                <div class="form-group" style="grid-column:1/-1;">
                    <label style="font-size:12px;">URL de imagen</label>
                    <input type="text" class="carousel-input" data-index="${index}" data-field="image" value="${slide.image}" style="width:100%;padding:6px 10px;border:2px solid var(--border);border-radius:var(--radius-sm);font-size:13px;" />
                </div>
                <div class="form-group" style="grid-column:1/-1;">
                    <label style="font-size:12px;">Color de fondo (CSS)</label>
                    <input type="text" class="carousel-input" data-index="${index}" data-field="bg" value="${slide.bg}" style="width:100%;padding:6px 10px;border:2px solid var(--border);border-radius:var(--radius-sm);font-size:13px;" />
                </div>
            </div>
            <button onclick="removeCarouselSlide(${index})" style="margin-top:8px;padding:4px 12px;background:#EF4444;color:white;border:none;border-radius:var(--radius-sm);cursor:pointer;font-weight:600;">
                Eliminar slide
            </button>
        </div>
    `).join('');

    // Botón para agregar slide
    content.innerHTML += `
        <button onclick="addCarouselSlide()" style="width:100%;padding:10px;border:2px dashed var(--border);border-radius:var(--radius);background:transparent;cursor:pointer;color:var(--text-muted);font-weight:600;">
            <i class="fas fa-plus"></i> Agregar nuevo slide
        </button>
    `;

    modal.style.display = 'flex';
}

function closeCarouselEditor() {
    document.getElementById('carouselEditorModal').style.display = 'none';
}

function addCarouselSlide() {
    const slides = loadCarouselSlides();
    slides.push({
        id: Date.now(),
        badge: '🔥 NUEVA OFERTA',
        title: 'Título de la oferta',
        description: 'Descripción de la oferta',
        price: '$0',
        oldPrice: '',
        btnText: 'Ver Producto',
        btnAction: "scrollToSection('productos')",
        image: 'https://images.unsplash.com/photo-1613721579322-64c5e8bbd7c8?w=400&h=300&fit=crop',
        bg: 'linear-gradient(135deg, #263D2A, #3D5C42)'
    });
    saveCarouselSlides(slides);
    openCarouselEditor();
    renderCarousel();
}

function removeCarouselSlide(index) {
    let slides = loadCarouselSlides();
    if (slides.length <= 1) {
        showToast('❌ Debe haber al menos un slide', 'error');
        return;
    }
    slides = slides.filter((_, i) => i !== index);
    saveCarouselSlides(slides);
    openCarouselEditor();
    renderCarousel();
}

function saveCarouselSlidesFromEditor() {
    const inputs = document.querySelectorAll('.carousel-input');
    const slides = loadCarouselSlides();
    
    inputs.forEach(input => {
        const index = parseInt(input.dataset.index);
        const field = input.dataset.field;
        if (slides[index]) {
            slides[index][field] = input.value;
        }
    });
    
    saveCarouselSlides(slides);
    renderCarousel();
    closeCarouselEditor();
    showToast('✅ Carrusel actualizado correctamente');
}

// ===== FUNCIONES DE PESO =====
function updateWeight(productId, weight) {
    const product = products.find(p => p.id === productId);
    if (product) {
        product.selectedWeight = weight;
        localStorage.setItem('naturall-products', JSON.stringify(products));
    }
}

function changeQty(productId, delta) {
    const display = document.getElementById(`qty-${productId}`);
    if (!display) return;
    let current = parseInt(display.textContent) || 1;
    const newVal = Math.max(1, Math.min(current + delta, 99));
    display.textContent = newVal;
}

function handleAdd(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const display = document.getElementById(`qty-${productId}`);
    const quantity = parseInt(display.textContent) || 1;
    const weightSelect = document.getElementById(`weight-${productId}`);
    const weight = weightSelect ? weightSelect.value : product.presentations[0].weight;
    
    addToCart(productId, weight, quantity);
}

// ===== COMPARTIR =====
function shareProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    const text = `🌿 ${product.name} - desde $${getLowestPrice(product.presentations).toLocaleString()}`;
    const url = window.location.href;
    
    if (navigator.share) {
        navigator.share({ title: product.name, text, url }).catch(() => {});
    } else {
        navigator.clipboard.writeText(`${text}\n${url}`).then(() => {
            showToast('📋 Enlace copiado', 'success');
        }).catch(() => {
            window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`, '_blank');
        });
    }
}

// ===== ABRIR DETALLE =====
function openProductDetail(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const modal = document.getElementById('productModal');
    const content = document.getElementById('productDetail');
    const user = JSON.parse(localStorage.getItem('naturall-user') || 'null');
    const isAdmin = user && user.isAdmin;

    const lowestPrice = getLowestPrice(product.presentations);
    const isOutOfStock = product.stock === 0;
    const isLowStock = product.stock <= 3 && product.stock > 0;

    const weightOptions = product.presentations.map(pres => 
        `<button class="weight-option ${pres.weight === product.selectedWeight ? 'active' : ''}" 
                 onclick="selectWeightDetail(${product.id}, '${pres.weight}')">
            ${pres.weight} - $${pres.price.toLocaleString()}
        </button>`
    ).join('');

    content.innerHTML = `
        <div class="product-detail-header">
            <img src="${product.image}" alt="${product.name}" />
            <div class="product-detail-info">
                <h2>${product.name}</h2>
                <div class="detail-category">${product.category} ${product.brand ? '| ' + product.brand : ''}</div>
                <div class="detail-price">$${lowestPrice.toLocaleString()} <small>desde</small></div>
                ${isOutOfStock ? '<div class="detail-stock out-of-stock">🚫 Sin stock</div>' : 
                 isLowStock ? `<div class="detail-stock low-stock">📦 ¡Últimas ${product.stock} unidades!</div>` :
                 `<div class="detail-stock in-stock">✅ ${product.stock} unidades disponibles</div>`}
                <div class="detail-description">${product.description || 'Producto natural de alta calidad.'}</div>
                
                <div class="detail-weight-selector">
                    <label>Seleccioná el peso:</label>
                    <div class="weight-options">${weightOptions}</div>
                </div>
                
                ${!isOutOfStock ? `
                <div class="quantity-controls" style="margin:12px 0;">
                    <button class="qty-btn" onclick="changeQtyDetail(-1)">−</button>
                    <span class="qty-display" id="detail-qty">1</span>
                    <button class="qty-btn" onclick="changeQtyDetail(1)">+</button>
                </div>
                <button class="detail-add-btn" onclick="addFromDetail(${product.id})">
                    <i class="fas fa-cart-plus"></i> Agregar al carrito
                </button>
                ` : `<button class="detail-add-btn" disabled style="opacity:0.5;">Sin stock</button>`}
                
                <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;">
                    <button onclick="shareProduct(${product.id})" style="background:none;border:1px solid var(--border);border-radius:30px;padding:8px 16px;cursor:pointer;color:var(--text-light);">
                        <i class="fas fa-share-alt"></i> Compartir
                    </button>
                    ${isAdmin ? `
                    <button onclick="openEditProduct(${product.id})" style="background:var(--accent-pale);border:2px solid var(--accent);border-radius:30px;padding:8px 16px;cursor:pointer;color:var(--secondary);font-weight:600;">
                        <i class="fas fa-pen"></i> Editar
                    </button>
                    ` : ''}
                </div>
            </div>
        </div>
    `;

    modal.style.display = 'flex';
}

// ===== EDICIÓN DIRECTA PARA ADMIN =====
function openEditProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    document.getElementById('productModal').style.display = 'none';

    const overlay = document.createElement('div');
    overlay.id = 'editOverlay';
    overlay.style.cssText = `
        position:fixed;top:0;left:0;width:100%;height:100%;
        background:rgba(43,36,26,0.6);backdrop-filter:blur(4px);
        z-index:9999;display:flex;align-items:center;justify-content:center;
        padding:20px;
    `;

    const currentWeight = product.selectedWeight || product.presentations[0]?.weight || '1kg';
    const priceForWeight = getPriceForPresentation(product.presentations, currentWeight);

    overlay.innerHTML = `
        <div style="background:var(--bg-white);border-radius:var(--radius-lg);max-width:500px;width:100%;padding:28px;max-height:90vh;overflow-y:auto;position:relative;">
            <button onclick="closeEditOverlay()" style="position:absolute;top:12px;right:16px;background:none;border:none;font-size:28px;cursor:pointer;color:var(--text-muted);">&times;</button>
            <h3 style="margin-bottom:16px;"><i class="fas fa-pen"></i> Editar: ${product.name}</h3>
            <form id="editProductForm" onsubmit="saveEditProduct(event)">
                <input type="hidden" id="editProductId" value="${product.id}" />
                
                <div style="margin-bottom:12px;">
                    <label style="display:block;font-weight:600;font-size:13px;color:var(--text-light);">Nombre</label>
                    <input type="text" id="editName" value="${product.name}" style="width:100%;padding:8px 12px;border:2px solid var(--border);border-radius:var(--radius-sm);font-size:14px;" />
                </div>
                
                <div style="margin-bottom:12px;">
                    <label style="display:block;font-weight:600;font-size:13px;color:var(--text-light);">Categoría</label>
                    <select id="editCategory" style="width:100%;padding:8px 12px;border:2px solid var(--border);border-radius:var(--radius-sm);font-size:14px;">
                        <option value="frutos-secos" ${product.category === 'frutos-secos' ? 'selected' : ''}>Frutos Secos</option>
                        <option value="frutas-secas" ${product.category === 'frutas-secas' ? 'selected' : ''}>Frutas Secas</option>
                        <option value="endulzantes" ${product.category === 'endulzantes' ? 'selected' : ''}>Semillas</option>
                        <option value="avena" ${product.category === 'avena' ? 'selected' : ''}>Cereales</option>
                        <option value="arroces" ${product.category === 'arroces' ? 'selected' : ''}>Arroces</option>
                        <option value="dulces" ${product.category === 'dulces' ? 'selected' : ''}>Repostería</option>
                        <option value="aceites" ${product.category === 'aceites' ? 'selected' : ''}>Aceites</option>
                        <option value="almacen" ${product.category === 'almacen' ? 'selected' : ''}>Almacén</option>
                        <option value="barritas" ${product.category === 'barritas' ? 'selected' : ''}>Barritas</option>
                        <option value="cereales" ${product.category === 'cereales' ? 'selected' : ''}>Cereales</option>
                        <option value="inflados" ${product.category === 'inflados' ? 'selected' : ''}>Inflados</option>
                        <option value="condimentos" ${product.category === 'condimentos' ? 'selected' : ''}>Condimentos</option>
                        <option value="congelados" ${product.category === 'congelados' ? 'selected' : ''}>Congelados</option>
                    </select>
                </div>
                
                <div style="margin-bottom:12px;">
                    <label style="display:block;font-weight:600;font-size:13px;color:var(--text-light);">Stock</label>
                    <input type="number" id="editStock" value="${product.stock}" min="0" style="width:100%;padding:8px 12px;border:2px solid var(--border);border-radius:var(--radius-sm);font-size:14px;" />
                </div>
                
                <div style="margin-bottom:12px;">
                    <label style="display:block;font-weight:600;font-size:13px;color:var(--text-light);">Peso seleccionado</label>
                    <select id="editWeight" style="width:100%;padding:8px 12px;border:2px solid var(--border);border-radius:var(--radius-sm);font-size:14px;">
                        ${product.presentations.map(p => `
                            <option value="${p.weight}" ${p.weight === currentWeight ? 'selected' : ''}>
                                ${p.weight}
                            </option>
                        `).join('')}
                    </select>
                </div>
                
                <div style="margin-bottom:12px;">
                    <label style="display:block;font-weight:600;font-size:13px;color:var(--text-light);">Precio para ${currentWeight}</label>
                    <input type="number" id="editPrice" value="${priceForWeight}" step="100" style="width:100%;padding:8px 12px;border:2px solid var(--border);border-radius:var(--radius-sm);font-size:14px;" />
                </div>
                
                <div style="margin-bottom:12px;">
                    <label style="display:block;font-weight:600;font-size:13px;color:var(--text-light);">Badge</label>
                    <select id="editBadge" style="width:100%;padding:8px 12px;border:2px solid var(--border);border-radius:var(--radius-sm);font-size:14px;">
                        <option value="" ${!product.badge ? 'selected' : ''}>Sin etiqueta</option>
                        <option value="nuevo" ${product.badge === 'nuevo' ? 'selected' : ''}>✨ Nuevo</option>
                        <option value="oferta" ${product.badge === 'oferta' ? 'selected' : ''}>🔥 Oferta</option>
                        <option value="mas-vendido" ${product.badge === 'mas-vendido' ? 'selected' : ''}>⭐ Más vendido</option>
                        <option value="destacado" ${product.badge === 'destacado' ? 'selected' : ''}>🌟 Destacado</option>
                    </select>
                </div>
                
                <div style="display:flex;gap:10px;margin-top:16px;">
                    <button type="button" onclick="closeEditOverlay()" style="flex:1;padding:10px;border:2px solid var(--border);border-radius:50px;background:transparent;font-weight:600;cursor:pointer;">Cancelar</button>
                    <button type="submit" style="flex:2;padding:10px;border:none;border-radius:50px;background:var(--primary);color:white;font-weight:700;cursor:pointer;">
                        <i class="fas fa-save"></i> Guardar
                    </button>
                </div>
            </form>
        </div>
    `;

    document.body.appendChild(overlay);
}

function closeEditOverlay() {
    const overlay = document.getElementById('editOverlay');
    if (overlay) overlay.remove();
}

function saveEditProduct(e) {
    e.preventDefault();
    
    const id = parseInt(document.getElementById('editProductId').value);
    const name = document.getElementById('editName').value.trim();
    const category = document.getElementById('editCategory').value;
    const stock = parseInt(document.getElementById('editStock').value) || 0;
    const weight = document.getElementById('editWeight').value;
    const price = parseFloat(document.getElementById('editPrice').value);
    const badge = document.getElementById('editBadge').value;

    if (!name) {
        showToast('El nombre es obligatorio', 'error');
        return;
    }
    if (isNaN(price) || price <= 0) {
        showToast('El precio debe ser mayor a 0', 'error');
        return;
    }

    const productIndex = products.findIndex(p => p.id === id);
    if (productIndex === -1) {
        showToast('Producto no encontrado', 'error');
        return;
    }

    const product = products[productIndex];
    product.name = name;
    product.category = category;
    product.stock = stock;
    product.badge = badge;
    product.selectedWeight = weight;

    const presIndex = product.presentations.findIndex(p => p.weight === weight);
    if (presIndex !== -1) {
        product.presentations[presIndex].price = price;
    }

    localStorage.setItem('naturall-products', JSON.stringify(products));
    closeEditOverlay();
    renderProducts();
    showToast('✅ Producto actualizado', 'success');
}

// ===== FUNCIONES DE DETALLE =====
function selectWeightDetail(productId, weight) {
    const product = products.find(p => p.id === productId);
    if (product) {
        product.selectedWeight = weight;
        localStorage.setItem('naturall-products', JSON.stringify(products));
        openProductDetail(productId);
    }
}

function changeQtyDetail(delta) {
    const display = document.getElementById('detail-qty');
    if (!display) return;
    let current = parseInt(display.textContent) || 1;
    const newVal = Math.max(1, Math.min(current + delta, 99));
    display.textContent = newVal;
}

function addFromDetail(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    const display = document.getElementById('detail-qty');
    const quantity = parseInt(display.textContent) || 1;
    const weight = product.selectedWeight || product.presentations[0].weight;
    addToCart(productId, weight, quantity);
    document.getElementById('productModal').style.display = 'none';
}

// ===== TOAST =====
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span> ${message}`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 400);
    }, 3500);
}

// ===== SCROLL A SECCIÓN =====
function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ===== BÚSQUEDA =====
function initSearch() {
    const input = document.getElementById('searchInput');
    const clearBtn = document.getElementById('clearSearch');
    if (!input || !clearBtn) return;
    
    input.addEventListener('input', function() {
        currentSearch = this.value.trim();
        clearBtn.style.display = currentSearch ? 'block' : 'none';
        renderProducts();
    });
    
    clearBtn.addEventListener('click', function() {
        input.value = '';
        currentSearch = '';
        this.style.display = 'none';
        renderProducts();
        input.focus();
    });
}

// ===== SIDEBAR =====
function initSidebar() {
    const sidebar = document.getElementById('sidebarNav');
    const openBtn = document.getElementById('sidebarOpenBtn');
    const closeBtn = document.getElementById('sidebarToggle');
    if (!sidebar || !openBtn || !closeBtn) return;

    function toggleSidebar() {
        sidebar.classList.toggle('open');
    }

    openBtn.addEventListener('click', toggleSidebar);
    closeBtn.addEventListener('click', toggleSidebar);

    document.addEventListener('click', function(e) {
        if (window.innerWidth <= 768) {
            if (!sidebar.contains(e.target) && !openBtn.contains(e.target)) {
                sidebar.classList.remove('open');
            }
        }
    });

    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            if (window.innerWidth <= 768) {
                sidebar.classList.remove('open');
            }
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentCategory = this.dataset.category;
            renderProducts();
        });
    });
}

// ===== BACK TO TOP =====
function initBackToTop() {
    const btn = document.getElementById('backToTop');
    if (!btn) return;
    window.addEventListener('scroll', () => {
        btn.classList.toggle('visible', window.scrollY > 400);
    });
    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ===== NAV ROTATIVO =====
function initRotatingNav() {
    const words = document.querySelectorAll('.rotating-word');
    let currentIndex = 0;

    setInterval(() => {
        words.forEach(w => w.classList.remove('active'));
        currentIndex = (currentIndex + 1) % words.length;
        words[currentIndex].classList.add('active');
    }, 3000);
}

// ===== RENDER PRODUCTOS =====
function renderProducts() {
    const filtered = products.filter(p => {
        const matchCategory = currentCategory === 'todos' || p.category === currentCategory;
        const matchSearch = p.name.toLowerCase().includes(currentSearch.toLowerCase()) ||
                           (p.brand && p.brand.toLowerCase().includes(currentSearch.toLowerCase()));
        return matchCategory && matchSearch;
    });

    const grid = document.getElementById('productGrid');
    const noResults = document.getElementById('noResults');

    if (filtered.length === 0) {
        grid.innerHTML = '';
        noResults.style.display = 'block';
        return;
    }
    noResults.style.display = 'none';

    const user = JSON.parse(localStorage.getItem('naturall-user') || 'null');
    const isAdmin = user && user.isAdmin;

    grid.innerHTML = filtered.map(p => {
        const hasStock = p.stock > 0;
        const lowestPrice = getLowestPrice(p.presentations);
        const isLowStock = p.stock <= 3 && p.stock > 0;
        const isOutOfStock = p.stock === 0;
        
        let badgeHtml = '';
        if (p.badge === 'nuevo') badgeHtml += '<span class="badge badge-new">✨ Nuevo</span>';
        else if (p.badge === 'oferta') badgeHtml += '<span class="badge badge-offer">🔥 Oferta</span>';
        else if (p.badge === 'mas-vendido') badgeHtml += '<span class="badge badge-bestseller">⭐ Más vendido</span>';
        else if (p.badge === 'destacado') badgeHtml += '<span class="badge badge-featured">🌟 Destacado</span>';
        
        if (isLowStock && !isOutOfStock) badgeHtml += '<span class="badge badge-lowstock">📦 Últimas!</span>';
        if (isOutOfStock) badgeHtml = '<span class="badge badge-outofstock">🚫 Agotado</span>';

        const weightOptions = p.presentations.map(pres => 
            `<option value="${pres.weight}" ${pres.weight === p.selectedWeight ? 'selected' : ''}>
                ${pres.weight} - $${pres.price.toLocaleString()}
            </option>`
        ).join('');

        const editBtn = isAdmin ? `
            <button class="admin-edit-btn" onclick="event.stopPropagation(); openEditProduct(${p.id})" title="Editar producto">
                <i class="fas fa-pen"></i>
            </button>
        ` : '';

        return `
            <div class="product-card" data-id="${p.id}">
                ${badgeHtml}
                ${editBtn}
                <img src="${p.image}" alt="${p.name}" loading="lazy"
                     onerror="this.src='https://via.placeholder.com/400x300/eee/3D5C42?text=📦+NaturAll'" />
                <div class="product-name" onclick="openProductDetail(${p.id})">${p.name}</div>
                <div class="product-category" onclick="openProductDetail(${p.id})">${p.brand || p.category}</div>
                <div class="product-price" onclick="openProductDetail(${p.id})">
                    $${lowestPrice.toLocaleString()} <small>desde</small>
                </div>
                
                <div class="weight-selector" onclick="event.stopPropagation()">
                    <select id="weight-${p.id}" onchange="updateWeight(${p.id}, this.value)">
                        ${weightOptions}
                    </select>
                </div>
                
                ${!isOutOfStock ? `
                <div class="quantity-controls" onclick="event.stopPropagation()">
                    <button class="qty-btn" onclick="changeQty(${p.id}, -1)">−</button>
                    <span class="qty-display" id="qty-${p.id}">1</span>
                    <button class="qty-btn" onclick="changeQty(${p.id}, 1)">+</button>
                </div>
                ` : `<div style="height:34px;"></div>`}
                
                <button class="add-btn" onclick="event.stopPropagation(); handleAdd(${p.id})" 
                        ${isOutOfStock ? 'disabled' : ''}>
                    ${isOutOfStock ? 'Sin stock' : 'Agregar'}
                </button>
                <button class="share-btn" onclick="event.stopPropagation(); shareProduct(${p.id})" title="Compartir">
                    <i class="fas fa-share-alt"></i>
                </button>
            </div>
        `;
    }).join('');
}

// ===== FILTRAR POR CATEGORÍA =====
function filterCategory(category) {
    // Cambiar la categoría activa en el sidebar
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.category === category) {
            btn.classList.add('active');
        }
    });
    currentCategory = category;
    
    // Cerrar sidebar en móvil
    const sidebar = document.getElementById('sidebarNav');
    if (window.innerWidth <= 768) {
        sidebar.classList.remove('open');
    }
    
    // Scroll a productos
    renderProducts();
    document.getElementById('productos').scrollIntoView({ behavior: 'smooth' });
}

// ===== RENDER PRODUCTOS DESTACADOS Y COMBOS =====
function renderFeaturedAndCombos() {
    // Productos destacados (con badge "destacado")
    const featured = products.filter(p => p.badge === 'destacado' || p.badge === 'mas-vendido');
    const featuredGrid = document.getElementById('featuredGrid');
    
    if (featured.length > 0) {
        featuredGrid.innerHTML = featured.slice(0, 4).map(p => renderProductCard(p)).join('');
    } else {
        featuredGrid.innerHTML = `
            <div style="grid-column:1/-1;text-align:center;padding:30px;color:var(--text-muted);">
                <i class="fas fa-star" style="font-size:32px;color:var(--border-strong);margin-bottom:8px;display:block;"></i>
                No hay productos destacados aún. Marcá algunos como "Destacado" desde el admin.
            </div>
        `;
    }

    // Combos (categoría "combos")
    const combos = products.filter(p => p.category === 'combos');
    const combosGrid = document.getElementById('combosGrid');
    
    if (combos.length > 0) {
        combosGrid.innerHTML = combos.slice(0, 4).map(p => renderProductCard(p)).join('');
    } else {
        combosGrid.innerHTML = `
            <div style="grid-column:1/-1;text-align:center;padding:30px;color:var(--text-muted);">
                <i class="fas fa-gift" style="font-size:32px;color:var(--border-strong);margin-bottom:8px;display:block;"></i>
                Próximamente nuevos combos especiales. ¡No te los pierdas!
            </div>
        `;
    }
}

// ===== RENDER PRODUCT CARD (para reutilizar) =====
function renderProductCard(p) {
    const hasStock = p.stock > 0;
    const lowestPrice = getLowestPrice(p.presentations);
    const isLowStock = p.stock <= 3 && p.stock > 0;
    const isOutOfStock = p.stock === 0;
    
    let badgeHtml = '';
    if (p.badge === 'nuevo') badgeHtml += '<span class="badge badge-new">✨ Nuevo</span>';
    else if (p.badge === 'oferta') badgeHtml += '<span class="badge badge-offer">🔥 Oferta</span>';
    else if (p.badge === 'mas-vendido') badgeHtml += '<span class="badge badge-bestseller">⭐ Más vendido</span>';
    else if (p.badge === 'destacado') badgeHtml += '<span class="badge badge-featured">🌟 Destacado</span>';
    
    if (isLowStock && !isOutOfStock) badgeHtml += '<span class="badge badge-lowstock">📦 Últimas!</span>';
    if (isOutOfStock) badgeHtml = '<span class="badge badge-outofstock">🚫 Agotado</span>';

    const weightOptions = p.presentations.map(pres => 
        `<option value="${pres.weight}" ${pres.weight === p.selectedWeight ? 'selected' : ''}>
            ${pres.weight} - $${pres.price.toLocaleString()}
        </option>`
    ).join('');

    const user = JSON.parse(localStorage.getItem('naturall-user') || 'null');
    const isAdmin = user && user.isAdmin;
    const editBtn = isAdmin ? `
        <button class="admin-edit-btn" onclick="event.stopPropagation(); openEditProduct(${p.id})" title="Editar producto">
            <i class="fas fa-pen"></i>
        </button>
    ` : '';

    return `
        <div class="product-card" data-id="${p.id}">
            ${badgeHtml}
            ${editBtn}
            <img src="${p.image}" alt="${p.name}" loading="lazy"
                 onerror="this.src='https://via.placeholder.com/400x300/eee/3D5C42?text=📦+NaturAll'" />
            <div class="product-name" onclick="openProductDetail(${p.id})">${p.name}</div>
            <div class="product-category" onclick="openProductDetail(${p.id})">${p.brand || p.category}</div>
            <div class="product-price" onclick="openProductDetail(${p.id})">
                $${lowestPrice.toLocaleString()} <small>desde</small>
            </div>
            
            <div class="weight-selector" onclick="event.stopPropagation()">
                <select id="weight-${p.id}" onchange="updateWeight(${p.id}, this.value)">
                    ${weightOptions}
                </select>
            </div>
            
            ${!isOutOfStock ? `
            <div class="quantity-controls" onclick="event.stopPropagation()">
                <button class="qty-btn" onclick="changeQty(${p.id}, -1)">−</button>
                <span class="qty-display" id="qty-${p.id}">1</span>
                <button class="qty-btn" onclick="changeQty(${p.id}, 1)">+</button>
            </div>
            ` : `<div style="height:34px;"></div>`}
            
            <button class="add-btn" onclick="event.stopPropagation(); handleAdd(${p.id})" 
                    ${isOutOfStock ? 'disabled' : ''}>
                ${isOutOfStock ? 'Sin stock' : 'Agregar'}
            </button>
            <button class="share-btn" onclick="event.stopPropagation(); shareProduct(${p.id})" title="Compartir">
                <i class="fas fa-share-alt"></i>
            </button>
        </div>
    `;
}

// ============================================
//  INSTAGRAM FEED REAL
// ============================================

async function loadInstagramFeed() {
    const container = document.getElementById('instagramFeed');
    const username = 'naturallchaco';
    
    try {
        const response = await fetch(`https://www.instagram.com/${username}/?__a=1&__d=dis`);
        
        if (!response.ok) {
            throw new Error('No se pudo cargar el feed');
        }
        
        const data = await response.text();
        const posts = extractInstagramPosts(data);
        
        if (posts.length === 0) {
            container.innerHTML = `
                <div class="feed-error">
                    <i class="fas fa-exclamation-circle"></i>
                    No se pudieron cargar las publicaciones. 
                    <a href="https://www.instagram.com/${username}/" target="_blank" style="color:var(--primary);">
                        Ver perfil en Instagram →
                    </a>
                </div>
            `;
            return;
        }
        
        container.innerHTML = posts.slice(0, 6).map(post => `
            <a href="${post.url}" target="_blank" class="feed-post" style="text-decoration:none;color:inherit;">
                <img src="${post.image}" alt="Post de Instagram" />
                <div class="feed-info">
                    <div class="feed-text">${post.text}</div>
                    <div class="feed-date">${post.date}</div>
                </div>
                <span class="feed-likes">❤️ ${post.likes}</span>
            </a>
        `).join('');
        
    } catch (error) {
        console.error('Error al cargar Instagram:', error);
        container.innerHTML = `
            <div class="feed-error">
                <i class="fas fa-exclamation-circle"></i>
                No se pudieron cargar las publicaciones. 
                <a href="https://www.instagram.com/${username}/" target="_blank" style="color:var(--primary);">
                    Ver perfil en Instagram →
                </a>
            </div>
        `;
    }
}

function extractInstagramPosts(html) {
    const posts = [];
    const regex = /<script type="text\/javascript">window\._sharedData = (.*?);<\/script>/;
    const match = html.match(regex);
    
    if (match) {
        try {
            const data = JSON.parse(match[1]);
            const edges = data?.entry_data?.ProfilePage?.[0]?.graphql?.user?.edge_owner_to_timeline_media?.edges || [];
            
            posts.push(...edges.map(edge => ({
                url: `https://www.instagram.com/p/${edge.node.shortcode}/`,
                image: edge.node.thumbnail_src || edge.node.display_url,
                text: edge.node.edge_media_to_caption?.edges?.[0]?.node?.text || '📸 Publicación',
                date: new Date(edge.node.taken_at_timestamp * 1000).toLocaleDateString('es-AR'),
                likes: edge.node.edge_liked_by?.count || 0
            })));
        } catch (e) {
            console.error('Error parseando Instagram:', e);
        }
    }
    
    return posts;
}

// ============================================
//  GUARDAR PEDIDO EN HISTORIAL (CON PERSISTENCIA)
// ============================================

function saveOrderHistory(cartItems, total, user, notes) {
    // Obtener historial existente del usuario actual
    let history = JSON.parse(localStorage.getItem('naturall-history') || '[]');
    
    // Crear nuevo pedido
    const newOrder = {
        id: Date.now(),
        date: new Date().toISOString(),
        items: cartItems.map(item => ({
            name: item.name,
            weight: item.weight || '1kg',
            quantity: item.quantity,
            price: item.price,
            subtotal: item.price * item.quantity
        })),
        total: total,
        user: user ? user.name : 'Cliente',
        email: user ? user.email : 'No registrado',
        notes: notes || ''
    };
    
    // Agregar al historial del usuario
    history.push(newOrder);
    localStorage.setItem('naturall-history', JSON.stringify(history));
    
    // GUARDAR TAMBIÉN EN UNA CLAVE SEPARADA PARA EL ADMIN (TODOS LOS PEDIDOS)
    let allOrders = JSON.parse(localStorage.getItem('naturall-all-orders') || '[]');
    allOrders.push(newOrder);
    localStorage.setItem('naturall-all-orders', JSON.stringify(allOrders));
    
    console.log('✅ Pedido guardado correctamente');
}

// ===== FUNCIÓN CHECKOUT (ACTUALIZADA) =====
function checkout() {
    if (cart.length === 0) {
        showToast('🛒 El carrito está vacío', 'warning');
        return;
    }

    const user = JSON.parse(localStorage.getItem('naturall-user') || 'null');
    const notes = document.getElementById('orderNotes').value.trim();
    const total = getCartTotal();
    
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

    // Guardar en historial usando la nueva función
    saveOrderHistory(cart, total, user, notes);

    // Vaciar carrito después de enviar
    cart = [];
    localStorage.setItem('naturall-cart', JSON.stringify(cart));
    document.getElementById('cartModal').style.display = 'none';
    showToast('✅ Pedido enviado a WhatsApp', 'success');
}

// ============================================
//  INICIALIZAR
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    const user = checkSession();
    if (!user) {
        window.location.href = 'login.html';
        return;
    }
    
    updateUserUI(user);
    loadProducts();
    loadCart();
    renderCarousel();
    renderProducts();
    renderFeaturedAndCombos();
    initSearch();
    initSidebar();
    initBackToTop();
    initRotatingNav();

    // Mostrar botón de editar carrusel solo para admin
    if (user.isAdmin) {
        document.getElementById('carouselEditBtn').style.display = 'flex';
    }

    // Cargar Instagram feed
    loadInstagramFeed();

    document.getElementById('loadingOverlay').classList.add('hidden');

    // Eventos modales
    document.getElementById('closeProductModal').addEventListener('click', () => {
        document.getElementById('productModal').style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });

    window.addEventListener('focus', function() {
        loadCart();
    });
});

// ===== EXPORTAR FUNCIONES =====
window.changeQty = changeQty;
window.handleAdd = handleAdd;
window.updateWeight = updateWeight;
window.openProductDetail = openProductDetail;
window.selectWeightDetail = selectWeightDetail;
window.changeQtyDetail = changeQtyDetail;
window.addFromDetail = addFromDetail;
window.shareProduct = shareProduct;
window.showToast = showToast;
window.scrollToSection = scrollToSection;
window.logout = logout;
window.openEditProduct = openEditProduct;
window.closeEditOverlay = closeEditOverlay;
window.saveEditProduct = saveEditProduct;
window.checkSession = checkSession;
window.filterCategory = filterCategory;
window.openCarouselEditor = openCarouselEditor;
window.closeCarouselEditor = closeCarouselEditor;
window.addCarouselSlide = addCarouselSlide;
window.removeCarouselSlide = removeCarouselSlide;
window.saveCarouselSlidesFromEditor = saveCarouselSlidesFromEditor;
window.renderCarousel = renderCarousel;
window.initCarousel = initCarousel;
window.goToSlide = goToSlide;
window.startCarousel = startCarousel;
window.resetCarouselTimer = resetCarouselTimer;
window.checkout = checkout;
window.saveOrderHistory = saveOrderHistory;
window.getCartTotal = getCartTotal;