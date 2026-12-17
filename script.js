const products = [
    { id: 1,  name: "دفتر وردي أنيق",      price: 12, category: "notebooks" },
    { id: 2,  name: "أقلام ملونة",          price: 10, category: "pens" },
    { id: 3,  name: "حقيبة مدرسية",         price: 55, category: "bags" },
    { id: 4,  name: "مجموعة أدوات الرسم",   price: 20, category: "art" },
    { id: 5,  name: "دفتر الملاحظات",       price: 15, category: "notebooks" },
    { id: 6,  name: "مجموعة الأقلام",       price: 18, category: "pens" },
    { id: 7,  name: "أقلام حبر",             price: 14, category: "pens" },
    { id: 8,  name: "أقلام تحديد باستيل",   price: 9,  category: "pens" },
    { id: 9,  name: "حقيبة أكل صغيرة",       price: 40, category: "bags" },
    { id: 10, name: "ألوان مائية",          price: 25, category: "art" },
    { id: 11, name: "مقلمة بسحّاب",         price: 8,  category: "bags" },
    { id: 12, name: "ستيكرز ملونة",         price: 6,  category: "art" },

    /* ---------- أدوات هندسية ---------- */
    { id: 13, name: "طقم أدوات هندسية",     price: 22, category: "eng",   icon: "📐", desc: "مسطرة ومنقلة ومثلثان في علبة واحدة", label: "الأكثر طلباً" },
    { id: 14, name: "فرجار احترافي",        price: 12, category: "eng",   icon: "📏", desc: "فرجار دقيق مع قلم رصاص احتياطي" },
    { id: 15, name: "آلة حاسبة علمية",      price: 45, category: "eng",   icon: "🧮", desc: "مناسبة للهندسة والرياضيات والفيزياء", label: "مميز" },
    { id: 16, name: "قلم رصاص ميكانيكي",    price: 7,  category: "eng",   icon: "✏️", desc: "رأس 0.5 مم لخطوط ناعمة ودقيقة" },
    { id: 17, name: "لوح رسم هندسي A3",     price: 35, category: "eng",   icon: "🗂️", desc: "لوح مع مشبك ورق وسطح أملس", label: "جديد" },
    { id: 18, name: "مسطرة T معدنية",       price: 16, category: "eng",   icon: "📓", desc: "مسطرة قوية لرسم الخطوط المتوازية" },

    /* ---------- ألعاب وهدايا ---------- */
    { id: 19, name: "دمية دبدوب لطيف",      price: 35, category: "gifts", icon: "🧸", desc: "ناعم وجميل، هدية تفرّح أي واحدة", label: "الأكثر مبيعاً" },
    { id: 20, name: "مكعبات تركيب",         price: 28, category: "gifts", icon: "🧱", desc: "لعبة تنمّي الخيال والتفكير" },
    { id: 21, name: "بازل 500 قطعة",        price: 22, category: "gifts", icon: "🧩", desc: "تحدّي ممتع للعائلة والأصدقاء" },
    { id: 22, name: "بوكس الاحلام",    price: 85, category: "gifts", icon: "🎲", desc: "سهرة ممتعة لكل أفراد العائلة", label: "جديد" },
    { id: 23, name: "علبة هدية مفاجآت",     price: 30, category: "gifts", icon: "🎁", desc: "علبة مليانة قرطاسية وحاجات حلوة", label: "مميز" },
    { id: 24, name: "بطاقة معايدة مع ظرف",  price: 5,  category: "gifts", icon: "💌", desc: "اكتبي كلمة من قلبك لمن تحبين" }
];

const FREE_SHIPPING_FROM = 100;   // توصيل مجاني فوق هذا المبلغ
const SHIPPING_COST = 10;
const WHATSAPP_NUMBER = "218910000000"; // غيّريه برقمك (بدون + أو 00)

let cart = [];            // [{id, qty}]
let discountRate = 0;     // نسبة الخصم بعد تطبيق الكود
let currentCategory = "all";

/* ---------- دوال مساعدة ---------- */
const $ = (id) => document.getElementById(id);

function saveState() {
    try {
        localStorage.setItem("cw-cart", JSON.stringify(cart));
        localStorage.setItem("cw-discount", String(discountRate));
    } catch (e) { /* التخزين غير متاح */ }
}

function loadState() {
    try {
        cart = JSON.parse(localStorage.getItem("cw-cart")) || [];
        discountRate = Number(localStorage.getItem("cw-discount")) || 0;
    } catch (e) {
        cart = [];
    }
    // نحذف أي منتج في السلة ما عاد موجود (مثلاً من نسخة قديمة)
    cart = cart.filter((item) => findProduct(item.id));
}

function findProduct(id) {
    for (let i = 0; i < products.length; i++) {
        if (products[i].id === id) return products[i];
    }
    return null;
}

function showToast(text) {
    const t = $("toast");
    t.textContent = text;
    t.classList.add("open");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => t.classList.remove("open"), 2200);
}

/* =========================================================
   1) التصفية والبحث والترتيب
   ========================================================= */
function applyFilters() {
    const query = $("product-search").value.trim().toLowerCase();
    const cards = document.querySelectorAll(".product-card");
    let visible = 0;

    cards.forEach((card) => {
        const text = card.textContent.toLowerCase();
        const matchCategory = currentCategory === "all" || card.dataset.category === currentCategory;
        const matchSearch = text.includes(query);

        if (matchCategory && matchSearch) {
            card.style.display = "block";
            visible++;
        } else {
            card.style.display = "none";
        }
    });

    // رسالة عند عدم وجود نتائج
    const container = $("products-container");
    let empty = container.querySelector(".no-result");
    if (visible === 0) {
        if (!empty) {
            empty = document.createElement("p");
            empty.className = "no-result";
            empty.textContent = "😔 ما لقينا منتج بهذا الاسم، جرّبي كلمة ثانية";
            container.appendChild(empty);
        }
    } else if (empty) {
        empty.remove();
    }
}

// الاسم مطابق لما في HTML:  onclick="filterProducts('pens', this)"
function filterProducts(category, btn) {
    currentCategory = category;

    document.querySelectorAll(".category-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    applyFilters();
}

function sortProducts(mode) {
    const container = $("products-container");
    const cards = Array.from(container.querySelectorAll(".product-card"));

    const priceOf = (card) => parseInt(card.querySelector(".price").textContent, 10);

    if (mode === "low") cards.sort((a, b) => priceOf(a) - priceOf(b));
    else if (mode === "high") cards.sort((a, b) => priceOf(b) - priceOf(a));
    else cards.sort((a, b) => originalOrder.indexOf(a) - originalOrder.indexOf(b));

    cards.forEach((c) => container.appendChild(c));
}

let originalOrder = [];

/* =========================================================
   2) السلة
   ========================================================= */
function addProductToCart(id, silent) {
    const product = findProduct(id);
    if (!product) return;

    let found = false;
    for (let i = 0; i < cart.length; i++) {
        if (cart[i].id === id) {
            cart[i].qty++;
            found = true;
            break;
        }
    }
    if (!found) cart.push({ id: id, qty: 1 });

    renderCart();
    if (!silent) showToast("✅ أُضيف «" + product.name + "» للسلة");

    // حركة صغيرة على أيقونة السلة
    const btn = $("cart-open");
    btn.classList.remove("bump");
    void btn.offsetWidth;        // إعادة تشغيل الـ animation
    btn.classList.add("bump");
}

function addBundle(ids) {
    ids.forEach((id) => addProductToCart(id, true));
    showToast("🎁 أُضيفت الباقة للسلة");
    openCart();
}

function changeQty(id, delta) {
    for (let i = 0; i < cart.length; i++) {
        if (cart[i].id === id) {
            cart[i].qty += delta;
            if (cart[i].qty <= 0) cart.splice(i, 1);
            break;
        }
    }
    renderCart();
}

function removeItem(id) {
    cart = cart.filter((item) => item.id !== id);
    renderCart();
}

function calcTotals() {
    let subtotal = 0;
    let count = 0;

    for (const item of cart) {
        subtotal += findProduct(item.id).price * item.qty;
        count += item.qty;
    }

    const discount = Math.round(subtotal * discountRate);
    const afterDiscount = subtotal - discount;

    let shipping = 0;
    if (count > 0 && afterDiscount < FREE_SHIPPING_FROM) shipping = SHIPPING_COST;

    return { subtotal, count, discount, afterDiscount, shipping, total: afterDiscount + shipping };
}

function renderCart() {
    const box = $("cart-items");
    const t = calcTotals();

    box.innerHTML = "";

    if (cart.length === 0) {
        box.innerHTML = '<div class="cart-empty">🛒<br>سلتك فاضية، ابدئي التسوق!</div>';
    } else {
        cart.forEach((item) => {
            const p = findProduct(item.id);
            const row = document.createElement("div");
            row.className = "cart-row";
            row.innerHTML =
                '<div class="cr-info"><b>' + p.name + '</b><small>' + p.price + ' د.ل</small></div>' +
                '<div class="cr-qty">' +
                    '<button onclick="changeQty(' + p.id + ', -1)">−</button>' +
                    '<span>' + item.qty + '</span>' +
                    '<button onclick="changeQty(' + p.id + ', 1)">+</button>' +
                '</div>' +
                '<div class="cr-total">' + (p.price * item.qty) + '</div>' +
                '<button class="cr-del" onclick="removeItem(' + p.id + ')" aria-label="حذف">🗑</button>';
            box.appendChild(row);
        });
    }

    // الأرقام
    $("cart-count").textContent = t.count;
    $("cart-count").style.display = t.count > 0 ? "flex" : "none";
    $("sum-sub").textContent = t.subtotal + " د.ل";
    $("sum-ship").textContent = t.shipping === 0 ? "مجاني 🎉" : t.shipping + " د.ل";
    $("sum-total").textContent = t.total + " د.ل";

    $("row-discount").style.display = t.discount > 0 ? "flex" : "none";
    $("sum-discount").textContent = "-" + t.discount + " د.ل";

    // شريط التوصيل المجاني
    const remaining = FREE_SHIPPING_FROM - t.afterDiscount;
    const percent = Math.min(100, (t.afterDiscount / FREE_SHIPPING_FROM) * 100);
    $("ship-fill").style.width = percent + "%";
    if (t.count === 0) $("ship-text").textContent = "🚚 توصيل مجاني فوق " + FREE_SHIPPING_FROM + " د.ل";
    else if (remaining > 0) $("ship-text").textContent = "🚚 باقي " + remaining + " د.ل ويصير التوصيل مجاني!";
    else $("ship-text").textContent = "🎉 مبروك! توصيلك مجاني";

    saveState();
}

function openCart() {
    $("cart-drawer").classList.add("open");
    $("overlay").classList.add("open");
}
function closeCart() {
    $("cart-drawer").classList.remove("open");
    $("overlay").classList.remove("open");
}

function applyCoupon() {
    const code = $("coupon-input").value.trim().toUpperCase();
    const msg = $("coupon-msg");

    if (code === "") {
        msg.textContent = "اكتبي الكود أولاً";
        msg.className = "coupon-msg bad";
    } else if (code === "COLOR10") {
        discountRate = 0.10;
        msg.textContent = "✅ تم تطبيق خصم 10%";
        msg.className = "coupon-msg good";
    } else {
        discountRate = 0;
        msg.textContent = "❌ الكود غير صحيح";
        msg.className = "coupon-msg bad";
    }
    renderCart();
}

function copyCoupon() {
    if (navigator.clipboard) {
        navigator.clipboard.writeText("COLOR10").then(() => showToast("📋 تم نسخ الكود COLOR10"));
    } else {
        showToast("الكود: COLOR10");
    }
    $("coupon-input").value = "COLOR10";
}

function checkout() {
    if (cart.length === 0) {
        showToast("سلتك فاضية 🙈");
        return;
    }
    const t = calcTotals();
    let text = "مرحباً Colorful World 🎨%0Aأبي أطلب:%0A";
    cart.forEach((item) => {
        const p = findProduct(item.id);
        text += "• " + p.name + " × " + item.qty + "%0A";
    });
    text += "%0Aالإجمالي: " + t.total + " د.ل";
    window.open("https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURI(text).replace(/%250A/g, "%0A"), "_blank");
}

/* =========================================================
   3) العرض السريع (نافذة عادية)
   ========================================================= */
function setupQuickView() {
    const modal = $("quickModal");
    const closeBtn = $("quick-close");
    let currentId = null;

    function closeQuickView() {
        modal.classList.remove("open");
        modal.setAttribute("aria-hidden", "true");
    }

    document.querySelectorAll(".product-card").forEach((card, index) => {
        const img = card.querySelector("img");
        if (!img) return;
        img.style.cursor = "zoom-in";
        img.addEventListener("click", () => {
            currentId = products[index] ? products[index].id : null;
            $("qv-img").src = img.src;
            $("qv-img").alt = img.alt;
            $("qv-title").textContent = card.querySelector("h3").textContent;
            $("qv-desc").textContent = card.querySelector(".product-info p").textContent;
            $("qv-price").textContent = card.querySelector(".price").textContent;
            modal.classList.add("open");
            modal.setAttribute("aria-hidden", "false");
        });
    });

    closeBtn.addEventListener("click", closeQuickView);
    modal.addEventListener("click", (event) => {
        if (event.target === modal) closeQuickView();
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeQuickView();
    });

    $("qv-add").addEventListener("click", () => {
        if (currentId !== null) addProductToCart(currentId);
        closeQuickView();
    });
}

/* =========================================================
   4) شريط العروض المميزة (متحرك + السعر عند الماوس)
   ========================================================= */
const FEATURED_IDS = [1, 2, 4, 6, 7, 10, 8, 12];   // المنتجات اللي تظهر في الشريط


function setupMarquee() {
    const track = $("marquee-track");

    if (!track) {
        console.warn("شريط العروض غير موجود");
        return;
    }

    if (track.children.length > 0) return;   // الشريط موجود جاهز في HTML

    let html = "";

    FEATURED_IDS.forEach((id) => {
        const p = findProduct(id);
        const card = document.querySelectorAll(".product-card");

        if (!p) return;

        const productCard = Array.from(card).find((c, index) => {
            return products[index] && products[index].id === id;
        });

        const img = productCard ? productCard.querySelector("img") : null;
        const src = img ? img.getAttribute("src") : "";

        html += `
            <div class="m-item" onclick="addProductToCart(${p.id})">
                <img src="${src}" alt="${p.name}">
                <span class="m-name">${p.name}</span>
                <span class="m-price">${p.price} د.ل</span>
            </div>
        `;
    });

    track.innerHTML = html + html;
}



/* =========================================================
   6) العد التنازلي للعروض
   ========================================================= */
function setupCountdown() {
    let end = Number(localStorage.getItem("cw-offer-end")) || 0;
    if (end < Date.now()) {
        end = Date.now() + 3 * 24 * 60 * 60 * 1000;     // 3 أيام
        try { localStorage.setItem("cw-offer-end", String(end)); } catch (e) {}
    }

    function update() {
        let diff = Math.max(0, end - Date.now());
        const days = Math.floor(diff / 86400000); diff %= 86400000;
        const hours = Math.floor(diff / 3600000); diff %= 3600000;
        const mins = Math.floor(diff / 60000);
        const secs = Math.floor((diff % 60000) / 1000);

        const two = (n) => String(n).padStart(2, "0");
        $("cd-days").textContent = two(days);
        $("cd-hours").textContent = two(hours);
        $("cd-mins").textContent = two(mins);
        $("cd-secs").textContent = two(secs);
    }
    update();
    setInterval(update, 1000);
}

/* =========================================================
   7) ظهور العناصر عند التمرير
   ========================================================= */
function setupScrollEffects() {
    const targets = document.querySelectorAll(".section-title, .product-card, .mini-card, .offer-card, .features li, .gift-note");
    targets.forEach((t) => t.classList.add("reveal"));

    if (!("IntersectionObserver" in window)) {
        targets.forEach((t) => t.classList.add("seen"));
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("seen");
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.15 });

    targets.forEach((t) => observer.observe(t));

}

/* =========================================================
   8) التحقق من نموذج الاتصال (شروط if)
   ========================================================= */
function setError(id, message) {
    $(id).textContent = message;
    return message === "";
}

function validateForm() {
    let ok = true;

    const name = $("c-name").value.trim();           // trim يحذف المسافات من الأطراف
    const email = $("c-email").value.trim();
    const phone = $("c-phone").value.trim();
    const topic = $("c-topic").value;
    const msg = $("c-msg").value.trim();

    if (name === "") ok = setError("err-name", "اكتبي اسمك") && ok;
    else if (name.length < 3) ok = setError("err-name", "الاسم قصير جداً") && ok;
    else setError("err-name", "");

    if (email === "") ok = setError("err-email", "اكتبي بريدك") && ok;
    else if (!email.includes("@") || !email.includes(".")) ok = setError("err-email", "البريد غير صحيح") && ok;
    else setError("err-email", "");

    if (phone === "") ok = setError("err-phone", "اكتبي رقم هاتفك") && ok;
    else if (isNaN(phone) || phone.length < 9) ok = setError("err-phone", "الرقم يجب أن يكون 9 أرقام على الأقل") && ok;
    else setError("err-phone", "");

    if (topic === "") ok = setError("err-topic", "اختاري موضوع الرسالة") && ok;
    else setError("err-topic", "");

    if (msg.length < 10) ok = setError("err-msg", "الرسالة يجب أن تكون 10 أحرف على الأقل") && ok;
    else setError("err-msg", "");

    return ok;
}

function setupForm() {
    $("contact-form").addEventListener("submit", (e) => {
        e.preventDefault();
        if (validateForm()) {
            $("form-ok").textContent = "💖 شكراً " + $("c-name").value.trim() + "! وصلتنا رسالتك وبنرد عليك قريباً.";
            e.target.reset();
        } else {
            $("form-ok").textContent = "";
        }
    });
}

/* =========================================================
   التشغيل عند تحميل الصفحة (onload)
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {

    originalOrder = Array.from(document.querySelectorAll(".product-card"));

    // نشغّل كل جزء لوحده، فلو واحد فيه خطأ ما يوقف الباقي
    function run(name, fn) {
        try { fn(); } catch (error) { console.error(name + " Error:", error); }
    }

    run("Marquee", setupMarquee);

    run("Cart", () => {
        loadState();
        renderCart();
        $("cart-close").addEventListener("click", closeCart);
        $("overlay").addEventListener("click", closeCart);
        document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCart(); });

        $("coupon-btn").addEventListener("click", applyCoupon);
        $("checkout-btn").addEventListener("click", checkout);
        $("clear-btn").addEventListener("click", () => { cart = []; renderCart(); });

        if (discountRate > 0) {
            $("coupon-input").value = "COLOR10";
            $("coupon-msg").textContent = "✅ تم تطبيق الخصم";
            $("coupon-msg").className = "coupon-msg good";
        }
    });

    run("Search", () => {
        $("product-search").addEventListener("input", applyFilters);
    });

    run("QuickView", setupQuickView);
    run("Countdown", setupCountdown);
    run("Scroll", setupScrollEffects);
    run("Form", setupForm);
   openCart = function () {};
   addBundle = function () {};
copyCoupon = function () {};
addProductToCart = function () {};
localStorage.removeItem("cw-cart");
});