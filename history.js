// Close promotional card
document.addEventListener('DOMContentLoaded', function() {
    const closeBtn = document.querySelector('.close-btn');
    const promoCard = document.querySelector('.promo-card');
    
    if (closeBtn && promoCard) {
        closeBtn.addEventListener('click', function() {
            promoCard.style.display = 'none';
        });
    }
});
