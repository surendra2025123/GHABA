// 1. AAPKA CLOUD URL SET HO GAYA HAI
const SHEET_URL = "https://script.google.com/macros/s/AKfycbzlhY0br_dnRL53IFc4LmccD6kPNG74fr7JD7lsa4NSKtgujkS40iLsQopafPDXMykV/exec";

async function loadGhabaProducts() {
    const container = document.getElementById('web-display');
    if (!container) return;

    // Loading indicator jab tak data cloud se aa raha hai
    container.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding:100px;">
        <h3 style="color:#d4af37;">Luxury Designs Load Ho Rahe Hain...</h3>
    </div>`;

    try {
        // Cloud (Google Sheets) se data fetch karna
        const response = await fetch(SHEET_URL);
        const products = await response.json();
        
        const pageCategory = document.body.dataset.page;
        
        // Category ke hisaab se filter karna
        const filteredItems = products.filter(item => item.cat === pageCategory);

        if (filteredItems.length === 0) {
            container.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding:100px;"><h3>Naye Designs Jald Aa Rahe Hain</h3></div>`;
            return;
        }

        container.innerHTML = filteredItems.map((item) => {
            // Cloud se data array string ki tarah aata hai, use wapas array banana
            let images = Array.isArray(item.img) ? item.img : JSON.parse(item.img || "[]");
            
            // Images HTML with Lazy Loading
            let imageHTML = images.map((src, imgIndex) => 
                `<img src="${src}" 
                      class="p-img ${imgIndex === 0 ? 'active' : ''}" 
                      data-idx="${imgIndex}" 
                      loading="${imgIndex === 0 ? 'eager' : 'lazy'}"
                      onerror="this.src='https://via.placeholder.com/400x500?text=Image+Not+Found'">`
            ).join('');

            // Dots (Nukte) HTML
            let dotsHTML = images.length > 1 ? `<div class="slider-dots">` + 
                images.map((_, dotIndex) => `<span class="dot ${dotIndex === 0 ? 'active' : ''}" onclick="manualSlide(this, ${dotIndex})"></span>`).join('') + 
                `</div>` : '';

            const whatsappText = encodeURIComponent(`Inquiry: ${item.name}\nPrice: ₹${item.price}\nImage: ${images[0]}`);

            return `
                <div class="item-card" data-current="0" data-total="${images.length}">
                    <div class="item-img-box">
                        ${imageHTML}
                        ${dotsHTML}
                    </div>
                    <div class="item-details">
                        <h3>${item.name}</h3>
                        <span class="item-price">₹${item.price}</span>
                        <a href="https://wa.me/919876543210?text=${whatsappText}" class="wa-order-link" target="_blank">
                            ORDER ON WHATSAPP 💬
                        </a>
                    </div>
                </div>
            `;
        }).reverse().join('');

        // Slider chalu karein
        initAutoSlider();

    } catch (error) {
        console.error("Cloud error:", error);
        container.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding:100px;">
            <h3>Data load nahi ho paya. Kripya refresh karein.</h3>
        </div>`;
    }
}

// --- SLIDER LOGIC ---

function manualSlide(dotElement, targetIdx) {
    const card = dotElement.closest('.item-card');
    changeSlide(card, targetIdx);
}

function changeSlide(card, targetIdx) {
    const imgs = card.querySelectorAll('.p-img');
    const dots = card.querySelectorAll('.dot');
    
    if(!imgs[targetIdx]) return;

    imgs.forEach(img => img.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));

    imgs[targetIdx].classList.add('active');
    if(dots[targetIdx]) dots[targetIdx].classList.add('active');
    
    card.setAttribute('data-current', targetIdx);
}

let sliderTimer;
function initAutoSlider() {
    if(sliderTimer) clearInterval(sliderTimer);
    
    sliderTimer = setInterval(() => {
        const allCards = document.querySelectorAll('.item-card');
        allCards.forEach(card => {
            let current = parseInt(card.getAttribute('data-current'));
            let total = parseInt(card.getAttribute('data-total'));
            
            if (total > 1) {
                let next = (current + 1) % total;
                changeSlide(card, next);
            }
        });
    }, 3000); 
}

// Page load hote hi cloud se data mangwao
document.addEventListener('DOMContentLoaded', loadGhabaProducts);