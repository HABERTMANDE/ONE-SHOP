/* =========================================================
   ONE — MAIN APPLICATION
   Commerce Frontend Engine
   PERFECT VERSION - No double conversion, no duplicates
   ========================================================= */

/* =========================================================
   APPLICATION START
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    initializeShop();
    initializeSearch();
    initializeMobileNavigation();
    initializeNavigation();
    initializeCart();
    initializePWP();
    initializeCurrency();

});

/* =========================================================
   CART STORAGE
   ========================================================= */

var cart = loadSavedCart();

function loadSavedCart() {

    try {

        var savedCart = localStorage.getItem("one_cart");

        if (!savedCart) {
            return [];
        }

        var parsedCart = JSON.parse(savedCart);

        if (!Array.isArray(parsedCart)) {
            return [];
        }

        parsedCart.forEach(function (item) {
            item.quantity = Math.max(1, Number(item.quantity) || 1);
        });

        return parsedCart;

    } catch (error) {

        console.error("ONE: Could not load saved cart.", error);

        return [];

    }

}

/* =========================================================
   INITIALIZE SHOP
   ========================================================= */

function initializeShop() {
    loadShopInformation();
    loadProducts();
    updateCartCount();
}

/* =========================================================
   SHOP INFORMATION
   ========================================================= */

function loadShopInformation() {

    if (typeof shop === "undefined") {
        console.error("ONE: shop information was not found.");
        return;
    }

    console.log("ONE Shop:", shop.name || "Unnamed Shop");

}

/* =========================================================
   PRODUCTS - MAIN ONE SHOP
   ========================================================= */

function loadProducts(productList) {

    if (typeof products === "undefined") {
        console.error("ONE: products.js was not loaded.");
        return;
    }

    if (!Array.isArray(productList)) {
        productList = products;
    }

    var productGrid = document.getElementById("product-grid");

    if (!productGrid) {
        console.error("ONE: product-grid was not found.");
        return;
    }

    productGrid.innerHTML = "";

    if (productList.length === 0) {

        var emptyMessage = document.createElement("div");
        emptyMessage.className = "empty-products";

        var emptyText = document.createElement("p");
        emptyText.textContent = "No products found.";

        emptyMessage.appendChild(emptyText);
        productGrid.appendChild(emptyMessage);

        return;

    }

    productList.forEach(function (product) {
        createProductCard(productGrid, product);
    });

}

/* =========================================================
   CREATE PRODUCT CARD
   Works for ONE + PWP - same card, same price logic
   ========================================================= */

function createProductCard(productGrid, product) {

    var card = document.createElement("article");
    card.className = "product-card";

    if (product.pwpCategory === "missions") {
        card.classList.add("pwp-card-missions");
    }

    /* IMAGE WRAPPER */

    var imageWrapper = document.createElement("div");
    imageWrapper.className = "product-image-wrapper";

    /* BADGE - badge OR tag */

    var badgeText = product.badge || product.tag;

    if (badgeText) {

        var badge = document.createElement("span");
        badge.className = "product-badge";
        badge.textContent = badgeText;

        imageWrapper.appendChild(badge);
    }

    /* IMAGE */

    var image = document.createElement("img");
    image.className = "product-image";
    image.src = product.image || "";
    image.alt = product.name || "Product";
    image.loading = "lazy";

    image.addEventListener("error", function () {
        image.style.display = "none";
    });

    imageWrapper.appendChild(image);

    /* PRODUCT INFO */

    var info = document.createElement("div");
    info.className = "product-info";

    /* CATEGORY */

    if (product.category) {

        var category = document.createElement("div");
        category.className = "product-category";
        category.textContent = product.category;

        info.appendChild(category);
    }

    /* PWP TAG */

    if (product.tag) {

        var tagLine = document.createElement("span");
        tagLine.className = "pwp-tag";
        tagLine.textContent = product.tag;

        info.appendChild(tagLine);
    }

    /* PRODUCT NAME */

    var name = document.createElement("h3");
    name.className = "product-name";
    name.textContent = product.name || "Unnamed Product";

    info.appendChild(name);

    /* PRICE - PERFECT: getCurrency() + formatPrice() = "KES 3,250" */

    var price = document.createElement("div");
    price.className = "product-price";
    price.textContent = getCurrency() + " " + formatPrice(product.price);

    if (product.priceUSD) {

        var note = document.createElement("span");
        note.className = "pwp-price-note";
        note.textContent = "USD $" + product.priceUSD + " base";

        price.appendChild(note);
    }

    info.appendChild(price);

    /* ADD BUTTON */

    var button = document.createElement("button");
    button.type = "button";
    button.className = "add-button";
    button.textContent = "Add to Cart";

    button.addEventListener("click", function () {
        addToCart(product.id);
    });

    info.appendChild(button);

    /* BUILD CARD */

    card.appendChild(imageWrapper);
    card.appendChild(info);
    productGrid.appendChild(card);

}

/* =========================================================
   CURRENCY - PERFECT VERSION
   Base = KES. formatPrice returns NUMBER ONLY, no symbol.
   ========================================================= */

function getCurrency() {

    if (typeof currentCurrency !== "undefined" && currentCurrency) {
        return String(currentCurrency);
    }

    if (typeof shop !== "undefined" && shop.currency) {
        return String(shop.currency);
    }

    return "KES";
}

function formatPrice(priceKES) {

    var number = Number(priceKES);

    if (Number.isNaN(number)) {
        return String(priceKES || "0");
    }

    // Convert from KES base using rates from products.js
    if (
        typeof currencyRates !== "undefined" &&
        typeof currentCurrency !== "undefined" &&
        currencyRates[currentCurrency]
    ) {

        var converted = number * currencyRates[currentCurrency];

        if (["KES", "NGN", "UGX", "TZS"].indexOf(currentCurrency) !== -1) {
            return Math.round(converted).toLocaleString("en-KE");
        }

        return converted.toFixed(2);
    }

    return number.toLocaleString("en-KE");
}

/* =========================================================
   CART INITIALIZATION
   ========================================================= */

function initializeCart() {
    updateCartCount();
    createCartInterface();
    renderCart();
}

/* =========================================================
   CREATE CART
   ========================================================= */

function createCartInterface() {

    if (document.getElementById("one-cart-drawer")) {
        return;
    }

    /* OVERLAY */

    var overlay = document.createElement("div");
    overlay.id = "one-cart-overlay";
    overlay.className = "one-cart-overlay";
    overlay.addEventListener("click", closeCart);

    /* DRAWER */

    var drawer = document.createElement("aside");
    drawer.id = "one-cart-drawer";
    drawer.className = "one-cart-drawer";
    drawer.setAttribute("aria-hidden", "true");

    /* HEADER */

    var header = document.createElement("div");
    header.className = "one-cart-header";

    var headerContent = document.createElement("div");

    var label = document.createElement("span");
    label.className = "one-cart-label";
    label.textContent = "YOUR ORDER";

    var title = document.createElement("h2");
    title.textContent = "Shopping Cart";

    headerContent.appendChild(label);
    headerContent.appendChild(title);

    var closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "one-cart-close";
    closeButton.setAttribute("aria-label", "Close cart");
    closeButton.textContent = "×";
    closeButton.addEventListener("click", closeCart);

    header.appendChild(headerContent);
    header.appendChild(closeButton);

    /* CART ITEMS */

    var items = document.createElement("div");
    items.id = "one-cart-items";
    items.className = "one-cart-items";

    /* FOOTER */

    var footer = document.createElement("div");
    footer.className = "one-cart-footer";

    var subtotal = document.createElement("div");
    subtotal.className = "one-cart-subtotal";

    var subtotalLabel = document.createElement("span");
    subtotalLabel.textContent = "Subtotal";

    var total = document.createElement("strong");
    total.id = "one-cart-total";
    total.textContent = getCurrency() + " 0";

    subtotal.appendChild(subtotalLabel);
    subtotal.appendChild(total);

    var checkout = document.createElement("button");
    checkout.type = "button";
    checkout.id = "one-checkout-button";
    checkout.className = "one-checkout-button";
    checkout.textContent = "Proceed to Checkout";
    checkout.addEventListener("click", handleCheckout);

    var note = document.createElement("p");
    note.className = "one-cart-note";
    note.textContent = "Taxes and delivery charges may be calculated at checkout.";

    footer.appendChild(subtotal);
    footer.appendChild(checkout);
    footer.appendChild(note);

    /* BUILD DRAWER */

    drawer.appendChild(header);
    drawer.appendChild(items);
    drawer.appendChild(footer);

    document.body.appendChild(overlay);
    document.body.appendChild(drawer);

    /* HEADER CART BUTTON */

    var cartButton = document.querySelector(".cart-button");

    if (cartButton) {

        cartButton.addEventListener("click", function (event) {
            event.preventDefault();
            openCart();
        });

    }

}

/* =========================================================
   ADD TO CART - FIXED: Searches allProducts (ONE + PWP)
   ========================================================= */

function addToCart(productId) {

    var searchList = products;

    if (typeof allProducts !== "undefined" && Array.isArray(allProducts)) {
        searchList = allProducts;
    }

    if (typeof searchList === "undefined") {
        return;
    }

    var product = searchList.find(function (item) {
        return String(item.id) === String(productId);
    });

    if (!product) {
        console.error("ONE: Product not found:", productId);
        return;
    }

    var existing = cart.find(function (item) {
        return String(item.id) === String(product.id);
    });

    if (existing) {

        existing.quantity = Number(existing.quantity || 1) + 1;

    } else {

        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            priceUSD: product.priceUSD,
            image: product.image,
            category: product.category,
            tag: product.tag,
            pwpCategory: product.pwpCategory,
            badge: product.badge,
            quantity: 1
        });

    }

    saveCart();
    updateCartCount();
    renderCart();

    console.log("ONE: Added to cart:", product.name);
}

/* =========================================================
   REMOVE FROM CART
   ========================================================= */

function removeFromCart(productId) {

    cart = cart.filter(function (item) {
        return String(item.id) !== String(productId);
    });

    saveCart();
    updateCartCount();
    renderCart();
}

/* =========================================================
   CHANGE QUANTITY
   ========================================================= */

function changeCartQuantity(productId, change) {

    var item = cart.find(function (cartItem) {
        return String(cartItem.id) === String(productId);
    });

    if (!item) {
        return;
    }

    item.quantity = Number(item.quantity || 1) + Number(change);

    if (item.quantity <= 0) {
        removeFromCart(productId);
        return;
    }

    saveCart();
    updateCartCount();
    renderCart();
}

/* =========================================================
   SAVE CART
   ========================================================= */

function saveCart() {

    try {
        localStorage.setItem("one_cart", JSON.stringify(cart));
    } catch (error) {
        console.error("ONE: Could not save cart.", error);
    }

}

/* =========================================================
   CART COUNT
   ========================================================= */

function updateCartCount() {

    var counter = document.getElementById("cart-count");

    if (!counter) {
        return;
    }

    var count = cart.reduce(function (total, item) {
        return total + Number(item.quantity || 0);
    }, 0);

    counter.textContent = count;
    counter.style.display = count > 0 ? "inline-flex" : "none";
}

/* =========================================================
   CART TOTAL - Always in KES base, formatPrice converts for display
   ========================================================= */

function getCartTotal() {

    return cart.reduce(function (total, item) {
        return total + (Number(item.price) || 0) * (Number(item.quantity) || 0);
    }, 0);

}

/* =========================================================
   RENDER CART
   ========================================================= */

function renderCart() {

    var items = document.getElementById("one-cart-items");
    var total = document.getElementById("one-cart-total");

    if (!items) {
        return;
    }

    items.innerHTML = "";

    if (cart.length === 0) {
        renderEmptyCart(items);
    } else {
        cart.forEach(function (item) {
            renderCartItem(items, item);
        });
    }

    if (total) {
        total.textContent = getCurrency() + " " + formatPrice(getCartTotal());
    }

}

/* =========================================================
   EMPTY CART
   ========================================================= */

function renderEmptyCart(container) {

    var empty = document.createElement("div");
    empty.className = "one-cart-empty";

    var icon = document.createElement("div");
    icon.className = "one-cart-empty-icon";
    icon.textContent = "🛒";

    var heading = document.createElement("h3");
    heading.textContent = "Your cart is empty";

    var text = document.createElement("p");
    text.textContent = "Add products to your cart to see them here.";

    var continueButton = document.createElement("button");
    continueButton.type = "button";
    continueButton.className = "one-cart-continue";
    continueButton.textContent = "Continue Shopping";
    continueButton.addEventListener("click", closeCart);

    empty.appendChild(icon);
    empty.appendChild(heading);
    empty.appendChild(text);
    empty.appendChild(continueButton);

    container.appendChild(empty);
}

/* =========================================================
   CART ITEM
   ========================================================= */

function renderCartItem(container, item) {

    var wrapper = document.createElement("div");
    wrapper.className = "one-cart-item";

    /* IMAGE */

    var imageBox = document.createElement("div");
    imageBox.className = "one-cart-item-image";

    var image = document.createElement("img");
    image.src = item.image || "";
    image.alt = item.name || "Product";

    image.addEventListener("error", function () {
        image.style.display = "none";
    });

    imageBox.appendChild(image);

    /* CONTENT */

    var content = document.createElement("div");
    content.className = "one-cart-item-content";

    /* TOP */

    var top = document.createElement("div");
    top.className = "one-cart-item-top";

    var details = document.createElement("div");

    var category = document.createElement("span");
    category.className = "one-cart-item-category";
    category.textContent = item.tag || item.category || "Product";

    var name = document.createElement("h3");
    name.textContent = item.name || "Product";

    details.appendChild(category);
    details.appendChild(name);

    var remove = document.createElement("button");
    remove.type = "button";
    remove.className = "one-cart-remove";
    remove.textContent = "×";
    remove.setAttribute("aria-label", "Remove product");
    remove.addEventListener("click", function () {
        removeFromCart(item.id);
    });

    top.appendChild(details);
    top.appendChild(remove);

    /* BOTTOM */

    var bottom = document.createElement("div");
    bottom.className = "one-cart-item-bottom";

    var itemTotal = (Number(item.price) || 0) * (Number(item.quantity) || 1);

    var price = document.createElement("strong");
    price.textContent = getCurrency() + " " + formatPrice(itemTotal);

    /* QUANTITY */

    var quantity = document.createElement("div");
    quantity.className = "one-quantity-control";

    var minus = document.createElement("button");
    minus.type = "button";
    minus.textContent = "−";
    minus.setAttribute("aria-label", "Decrease quantity");
    minus.addEventListener("click", function () {
        changeCartQuantity(item.id, -1);
    });

    var number = document.createElement("span");
    number.textContent = item.quantity;

    var plus = document.createElement("button");
    plus.type = "button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", "Increase quantity");
    plus.addEventListener("click", function () {
        changeCartQuantity(item.id, 1);
    });

    quantity.appendChild(minus);
    quantity.appendChild(number);
    quantity.appendChild(plus);

    bottom.appendChild(price);
    bottom.appendChild(quantity);

    content.appendChild(top);
    content.appendChild(bottom);

    wrapper.appendChild(imageBox);
    wrapper.appendChild(content);

    container.appendChild(wrapper);
}

/* =========================================================
   OPEN CART
   ========================================================= */

function openCart() {

    var drawer = document.getElementById("one-cart-drawer");
    var overlay = document.getElementById("one-cart-overlay");

    if (!drawer) {
        return;
    }

    renderCart();

    drawer.classList.add("active");

    if (overlay) {
        overlay.classList.add("active");
    }

    drawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("cart-open");
}

/* =========================================================
   CLOSE CART
   ========================================================= */

function closeCart() {

    var drawer = document.getElementById("one-cart-drawer");
    var overlay = document.getElementById("one-cart-overlay");

    if (drawer) {
        drawer.classList.remove("active");
        drawer.setAttribute("aria-hidden", "true");
    }

    if (overlay) {
        overlay.classList.remove("active");
    }

    document.body.classList.remove("cart-open");
}

/* =========================================================
   CHECKOUT
   ========================================================= */

function handleCheckout() {

    if (cart.length === 0) {
        return;
    }

    alert("Checkout is coming next. Total: " + getCurrency() + " " + formatPrice(getCartTotal()));

    console.log("ONE Checkout:", cart);
}

/* =========================================================
   SEARCH - Searches ONE + PWP
   ========================================================= */

function initializeSearch() {

    var toggle = document.querySelector(".search-toggle");
    var panel = document.querySelector(".search-panel");
    var input = document.querySelector(".search-box input");

    if (!toggle || !panel) {
        return;
    }

    toggle.addEventListener("click", function () {

        panel.classList.toggle("active");

        if (panel.classList.contains("active") && input) {
            input.focus();
        }

    });

    if (!input) {
        return;
    }

    input.addEventListener("input", function () {

        var term = input.value.toLowerCase().trim();

        if (!term) {
            loadProducts();
            loadPWPProducts("all");
            return;
        }

        var searchList = products;

        if (typeof allProducts !== "undefined" && Array.isArray(allProducts)) {
            searchList = allProducts;
        }

        if (typeof searchList === "undefined") {
            return;
        }

        var filtered = searchList.filter(function (product) {

            var name = String(product.name || "").toLowerCase();
            var category = String(product.category || "").toLowerCase();
            var tag = String(product.tag || "").toLowerCase();
            var description = String(product.description || "").toLowerCase();

            return (
                name.indexOf(term) !== -1 ||
                category.indexOf(term) !== -1 ||
                tag.indexOf(term) !== -1 ||
                description.indexOf(term) !== -1
            );

        });

        var mainResults = filtered.filter(function (p) { return p.id < 100; });
        var pwpResults = filtered.filter(function (p) { return p.id >= 100; });

        loadProducts(mainResults);

        if (document.getElementById("pwp-products")) {
            renderPWPList(pwpResults);
        }

    });

}

/* =========================================================
   CATEGORY FILTER - MAIN SHOP ONLY
   ========================================================= */

function filterProducts(category) {

    if (typeof products === "undefined") {
        return;
    }

    if (!category) {
        loadProducts();
        return;
    }

    var target = String(category).toLowerCase().trim();

    var filtered = products.filter(function (product) {
        return String(product.category || "").toLowerCase().trim() === target;
    });

    loadProducts(filtered);
}

/* =========================================================
   NAVIGATION
   ========================================================= */

function initializeNavigation() {

    var categoryButtons = document.querySelectorAll(".category-card");

    categoryButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            var category = button.dataset.category;

            if (!category) {
                category = button.textContent.trim();
            }

            filterProducts(category);

            var section = document.getElementById("shop") || document.getElementById("products");

            if (section) {
                section.scrollIntoView({ behavior: "smooth" });
            }

        });

    });

    var viewAll = document.querySelector(".view-all-button");

    if (viewAll) {

        viewAll.addEventListener("click", function () {

            loadProducts();

            var section = document.getElementById("shop") || document.getElementById("products");

            if (section) {
                section.scrollIntoView({ behavior: "smooth" });
            }

        });

    }

}

/* =========================================================
   MOBILE NAVIGATION
   ========================================================= */

function initializeMobileNavigation() {

    var button = document.querySelector(".mobile-menu-button");
    var navigation = document.querySelector(".mobile-nav");

    if (!button || !navigation) {
        return;
    }

    button.addEventListener("click", function () {

        var open = navigation.classList.toggle("active");

        button.setAttribute("aria-expanded", String(open));
        button.textContent = open ? "×" : "☰";

    });

    var links = navigation.querySelectorAll("a");

    links.forEach(function (link) {

        link.addEventListener("click", function () {

            navigation.classList.remove("active");
            button.setAttribute("aria-expanded", "false");
            button.textContent = "☰";

        });

    });

}

/* =========================================================
   ESCAPE KEY
   ========================================================= */

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {

        closeCart();

        var search = document.querySelector(".search-panel");
        var mobile = document.querySelector(".mobile-nav");

        if (search) {
            search.classList.remove("active");
        }

        if (mobile) {
            mobile.classList.remove("active");
        }

    }

});

/* =========================================================
   ===== PRAISE WITH PRAISE SHOP =====
   ========================================================= */

var currentPWPFilter = "all";

function initializePWP() {

    if (!document.getElementById("pwp-products")) {
        return;
    }

    loadPWPProducts("all");

    var filterButtons = document.querySelectorAll(".pwp-filter-btn");

    filterButtons.forEach(function (btn) {

        btn.addEventListener("click", function () {

            filterButtons.forEach(function (b) {
                b.classList.remove("active");
            });

            btn.classList.add("active");

            currentPWPFilter = btn.dataset.filter || "all";

            loadPWPProducts(currentPWPFilter);

        });

    });

}

function loadPWPProducts(filter) {

    if (!filter) {
        filter = "all";
    }

    currentPWPFilter = filter;

    var grid = document.getElementById("pwp-products");

    if (!grid) {
        return;
    }

    if (typeof getPWPProducts === "function") {
        renderPWPList(getPWPProducts(filter));
        return;
    }

    if (typeof pwpProducts === "undefined") {
        return;
    }

    var filtered = pwpProducts;

    if (filter !== "all") {
        filtered = pwpProducts.filter(function (p) {
            return p.pwpCategory === filter;
        });
    }

    renderPWPList(filtered);
}

function renderPWPList(list) {

    var grid = document.getElementById("pwp-products");
    var empty = document.getElementById("empty-pwp-products");

    if (!grid) {
        return;
    }

    grid.innerHTML = "";

    if (!list || list.length === 0) {
        if (empty) empty.hidden = false;
        return;
    }

    if (empty) empty.hidden = true;

    list.forEach(function (product) {
        createProductCard(grid, product);
    });

}

function filterPWPProducts(filter) {

    var buttons = document.querySelectorAll(".pwp-filter-btn");

    buttons.forEach(function (b) {
        b.classList.toggle("active", b.dataset.filter === filter);
    });

    loadPWPProducts(filter);
}

/* =========================================================
   ===== MULTI-CURRENCY =====
   ========================================================= */

function initializeCurrency() {

    var select = document.getElementById("currency-select");

    if (!select) {
        return;
    }

    if (typeof currentCurrency !== "undefined" && currentCurrency) {
        select.value = currentCurrency;
    } else {
        select.value = getCurrency();
    }

    select.addEventListener("change", function () {

        var newCurrency = select.value;

        if (typeof setCurrency === "function") {
            setCurrency(newCurrency);
        } else {
            currentCurrency = newCurrency;
            try {
                localStorage.setItem("pwp-currency", newCurrency);
            } catch (e) {}
        }

        // Re-render everything with new currency - ONCE, no double convert
        loadProducts();
        loadPWPProducts(currentPWPFilter);
        renderCart();

        console.log("ONE: Currency changed to:", newCurrency);

    });

}

/* =========================================================
   PUBLIC FUNCTIONS
   ========================================================= */

window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.changeCartQuantity = changeCartQuantity;
window.filterProducts = filterProducts;
window.loadProducts = loadProducts;
window.openCart = openCart;
window.closeCart = closeCart;
window.getCartTotal = getCartTotal;
window.loadPWPProducts = loadPWPProducts;
window.filterPWPProducts = filterPWPProducts;
window.renderPWPList = renderPWPList;
window.getCurrency = getCurrency;
window.formatPrice = formatPrice;

/* =========================================================
   ONE READY
   ========================================================= */

console.log("ONE application loaded successfully.");