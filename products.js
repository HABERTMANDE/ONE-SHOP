// =====================================================
// ONE — PRODUCTS DATABASE
// Main ONE Products + Praise With Praise Shop
// =====================================================

// =====================================================
// MAIN ONE PRODUCTS
// Prices are in KES (your original prices - NOT changed)
// =====================================================

const products = [
    {
        id: 1,
        name: "ONE T-Shirt",
        price: 1500,
        category: "Apparel",
        image: "assets/images/tshirt.jpg"
    },

    {
        id: 2,
        name: "Premium Gift Bag",
        price: 2500,
        category: "Gifts",
        image: "assets/images/gift-bag.jpg"
    },

    {
        id: 3,
        name: "Banner Printing",
        price: 1200,
        category: "Printing",
        image: "assets/images/banner.jpg"
    },

    {
        id: 4,
        name: "Branded Cap",
        price: 1000,
        category: "Merchandise",
        image: "assets/images/cap.jpg"
    }
];

// =====================================================
// ADDED: PRAISE WITH PRAISE PRODUCTS
// Prices are in KES to match your original products
// 1 USD = 130 KES
// =====================================================

const pwpProducts = [

    // ---------------------------------
    // P-ENCOUNTER
    // ---------------------------------

    {
        id: 101,
        name: "P-Encounter T-Shirt - Black",
        price: 3250,
        priceUSD: 25,
        category: "P-Encounter",
        pwpCategory: "p-encounter",
        tag: "P-ENCOUNTER",
        image: "assets/images/p-encounter-tee.jpg"
    },

    {
        id: 102,
        name: "P-Encounter Hoodie",
        price: 5850,
        priceUSD: 45,
        category: "P-Encounter",
        pwpCategory: "p-encounter",
        tag: "P-ENCOUNTER",
        image: "assets/images/p-encounter-hoodie.jpg"
    },

    {
        id: 103,
        name: "P-Encounter Cap",
        price: 1950,
        priceUSD: 15,
        category: "P-Encounter",
        pwpCategory: "p-encounter",
        tag: "P-ENCOUNTER",
        image: "assets/images/p-encounter-cap.jpg"
    },

    // ---------------------------------
    // LIVE RECORDINGS
    // ---------------------------------

    {
        id: 104,
        name: "Live Recording Album - Vol 1",
        price: 2600,
        priceUSD: 20,
        category: "Live Recordings",
        pwpCategory: "live",
        tag: "LIVE RECORDINGS",
        image: "assets/images/live-vol1.jpg"
    },

    {
        id: 105,
        name: "Live Recording USB + Lyrics Book",
        price: 3900,
        priceUSD: 30,
        category: "Live Recordings",
        pwpCategory: "live",
        tag: "LIVE RECORDINGS",
        image: "assets/images/live-usb.jpg"
    },

    // ---------------------------------
    // PWP
    // ---------------------------------

    {
        id: 106,
        name: "PWP Official T-Shirt - White",
        price: 3250,
        priceUSD: 25,
        category: "PWP",
        pwpCategory: "pwp",
        tag: "PWP",
        image: "assets/images/pwp-tee.jpg"
    },

    {
        id: 107,
        name: "PWP Hoodie - Worship",
        price: 6240,
        priceUSD: 48,
        category: "PWP",
        pwpCategory: "pwp",
        tag: "PWP",
        image: "assets/images/pwp-hoodie.jpg"
    },

    {
        id: 108,
        name: "PWP Tote Bag",
        price: 2340,
        priceUSD: 18,
        category: "PWP",
        pwpCategory: "pwp",
        tag: "PWP",
        image: "assets/images/pwp-tote.jpg"
    },

    // ---------------------------------
    // MISSIONS
    // ---------------------------------

    {
        id: 109,
        name: "Missions T-Shirt - Go Ye",
        price: 3250,
        priceUSD: 25,
        category: "Missions",
        pwpCategory: "missions",
        tag: "MISSIONS",
        image: "assets/images/missions-tee.jpg"
    },

    {
        id: 110,
        name: "Missions Bracelet - Support",
        price: 1300,
        priceUSD: 10,
        category: "Missions",
        pwpCategory: "missions",
        tag: "MISSIONS",
        image: "assets/images/missions-bracelet.jpg"
    }

];

// =====================================================
// ADDED: ALL PRODUCTS TOGETHER
// Use this in app.js / cart so ONE + PWP both work
// =====================================================

const allProducts = [...products, ...pwpProducts];

// =====================================================
// ADDED: MULTI-CURRENCY SYSTEM
// Base currency is KES (your original prices)
// =====================================================

const currencyRates = {
    KES: 1,
    USD: 0.0077,
    EUR: 0.0071,
    GBP: 0.0061,
    NGN: 11.92,
    ZAR: 0.142,
    UGX: 29.61,
    TZS: 20.38
};

const currencySymbols = {
    KES: "KSh ",
    USD: "$",
    EUR: "€",
    GBP: "£",
    NGN: "₦",
    ZAR: "R ",
    UGX: "UGX ",
    TZS: "TSh "
};

// =====================================================
// ADDED: CURRENT CURRENCY
// Saved in browser, defaults to KES for Kenya
// =====================================================

let currentCurrency = localStorage.getItem("pwp-currency") || "KES";

// =====================================================
// ADDED: FORMAT PRICE FUNCTION
// Use this in app.js to show price in selected currency
// Example: formatPrice(1500) -> "KSh 1,500" or "$11.55"
// =====================================================

function formatPrice(priceKES) {
    const rate = currencyRates[currentCurrency] || 1;
    const val = priceKES * rate;

    if (["KES", "NGN", "UGX", "TZS"].includes(currentCurrency)) {
        return currencySymbols[currentCurrency] + Math.round(val).toLocaleString();
    }

    return currencySymbols[currentCurrency] + val.toFixed(2);
}

// =====================================================
// ADDED: SET CURRENCY FUNCTION
// Call this when user changes currency dropdown
// =====================================================

function setCurrency(newCurrency) {
    currentCurrency = newCurrency;
    localStorage.setItem("pwp-currency", newCurrency);
}

// =====================================================
// ADDED: GET PRODUCT BY ID
// Works for ONE + PWP products
// =====================================================

function getProductById(id) {
    return allProducts.find(function (p) {
        return p.id === id;
    });
}

// =====================================================
// ADDED: GET PWP PRODUCTS BY FILTER
// filter = "all" | "p-encounter" | "live" | "pwp" | "missions"
// =====================================================

function getPWPProducts(filter) {
    if (!filter || filter === "all") {
        return pwpProducts;
    }

    return pwpProducts.filter(function (p) {
        return p.pwpCategory === filter;
    });
}