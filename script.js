let currentCategory = "all";

const $ = (id) => document.getElementById(id);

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


function filterProducts(category, btn) {
    currentCategory = category;

    document.querySelectorAll(".category-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    applyFilters();
}
function addProductToCart() {}
function addBundle() {}
function copyCoupon() {}
function setupQuickView() {
    const modal = $("quickModal");
    const closeBtn = $("quick-close");

    function closeQuickView() {
        modal.classList.remove("open");
        modal.setAttribute("aria-hidden", "true");
    }

    document.querySelectorAll(".product-card").forEach((card) => {
        const img = card.querySelector("img");
        if (!img) return;
        img.style.cursor = "zoom-in";
        img.addEventListener("click", () => {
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

    $("qv-add").addEventListener("click", closeQuickView);
}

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
function setError(id, message) {
    $(id).textContent = message;
    return message === "";
}

function validateForm() {
    let ok = true;

    const name = $("c-name").value.trim();          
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

document.addEventListener("DOMContentLoaded", () => {

    function run(name, fn) {
        try { fn(); } catch (error) { console.error(name + " Error:", error); }
    }

    run("Search", () => {
        $("product-search").addEventListener("input", applyFilters);
    });

    run("QuickView", setupQuickView);
    run("Scroll", setupScrollEffects);
    run("Form", setupForm);
});