// ========== Глобальная переменная корзины ==========
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// ========== Обновление счётчика корзины во всех вкладках ==========
function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.querySelectorAll('#cart-count').forEach(el => {
        el.textContent = totalItems;
    });
}

// ========== Сохранение корзины в localStorage ==========
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
}

// ========== Добавление товара в корзину ==========
function addToCart(id, name, price, image = '') {
    const existing = cart.find(item => item.id === id);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ id, name, price, quantity: 1, image });
    }
    saveCart();
    alert(`${name} добавлен в корзину (бронь)`);
}

// ========== Удаление товара из корзины ==========
function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    // Если мы на странице корзины, перерисовываем её
    if (window.location.pathname.includes('cart.html')) {
        renderCart();
    }
}

// ========== Обновление количества товара ==========
function updateQuantity(id, newQty) {
    const item = cart.find(item => item.id === id);
    if (item && newQty > 0) {
        item.quantity = newQty;
        saveCart();
        if (window.location.pathname.includes('cart.html')) {
            renderCart();
        }
    } else if (newQty <= 0) {
        removeFromCart(id);
    }
}

// ========== Отрисовка корзины (динамическое создание HTML) ==========
function renderCart() {
    const container = document.getElementById('cart-container');
    const totalSpan = document.getElementById('cart-total');
    if (!container) return;

    // Если корзина пуста
    if (cart.length === 0) {
        container.innerHTML = '<p>Корзина пуста. <a href="index.html">Перейти к выставкам</a></p>';
        totalSpan.textContent = '0 ₽';
        return;
    }

    let html = '';
    let total = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        // Используем изображение, если оно есть, иначе заглушку
        const imageSrc = item.image && item.image.trim() !== '' 
            ? item.image 
            : 'https://via.placeholder.com/80?text=No+Image';

        html += `
            <div class="cart-item" data-id="${item.id}">
                <img src="${imageSrc}" alt="${item.name}">
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <div class="cart-item-price">${item.price} ₽</div>
                </div>
                <div class="cart-item-quantity">
                    <input type="number" value="${item.quantity}" min="1" data-id="${item.id}" class="qty-input">
                    <button class="remove-btn" data-id="${item.id}">Удалить</button>
                </div>
                <div>${itemTotal} ₽</div>
            </div>
        `;
    });

    container.innerHTML = html;
    totalSpan.textContent = `${total} ₽`;

    // Навешиваем обработчики на кнопки удаления
    document.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = btn.dataset.id;
            removeFromCart(id);
        });
    });

    // Навешиваем обработчики на поля ввода количества
    document.querySelectorAll('.qty-input').forEach(input => {
        input.addEventListener('change', (e) => {
            const id = input.dataset.id;
            const newQty = parseInt(input.value);
            updateQuantity(id, newQty);
        });
    });
}

// ========== Инициализация при загрузке страницы ==========
document.addEventListener('DOMContentLoaded', () => {
    // Обновляем счётчик корзины (для всех страниц)
    updateCartCount();

    // Обработчики для кнопок бронирования (главная страница)
    document.querySelectorAll('.book-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = btn.dataset.id;
            const name = btn.dataset.name;
            const price = parseInt(btn.dataset.price);
            const image = btn.dataset.image || '';   // путь к изображению
            addToCart(id, name, price, image);
        });
    });

    // Если мы на странице корзины, отрисовываем её
    if (window.location.pathname.includes('cart.html')) {
        renderCart();
    }
});