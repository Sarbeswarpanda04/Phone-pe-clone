// QR Code Pagination Data
const qrData = [
    {
        bankName: "State Bank... - 1041",
        qrImage: "src/images/qr-code.png",
        upiId: "UPI ID: sarbeswar.panda3@ybl"
    },
    {
        bankName: "HDFC Bank... - 2052",
        qrImage: "src/images/qr-code.png",
        upiId: "UPI ID: sarbeswar.panda3@hdfcbank"
    },
    {
        bankName: "ICICI Bank... - 3063",
        qrImage: "src/images/qr-code.png",
        upiId: "UPI ID: sarbeswar.panda3@icici"
    },
    {
        bankName: "Axis Bank... - 4074",
        qrImage: "src/images/qr-code.png",
        upiId: "UPI ID: sarbeswar.panda3@axisbank"
    },
    {
        bankName: "Kotak Bank... - 5085",
        qrImage: "src/images/qr-code.png",
        upiId: "UPI ID: sarbeswar.panda3@kotak"
    },
    {
        bankName: "PNB Bank... - 6096",
        qrImage: "src/images/qr-code.png",
        upiId: "UPI ID: sarbeswar.panda3@pnb"
    },
    {
        bankName: "BOI Bank... - 7107",
        qrImage: "src/images/qr-code.png",
        upiId: "UPI ID: sarbeswar.panda3@boi"
    },
    {
        bankName: "Canara Bank... - 8118",
        qrImage: "src/images/qr-code.png",
        upiId: "UPI ID: sarbeswar.panda3@canara"
    }
];

// Current active index
let currentIndex = 0;

// Touch/Swipe variables
let touchStartX = 0;
let touchEndX = 0;
let touchStartY = 0;
let touchEndY = 0;

// Initialize pagination
document.addEventListener('DOMContentLoaded', function() {
    const dots = document.querySelectorAll('.dot');
    const bankNameEl = document.getElementById('bank-name');
    const qrCodeEl = document.getElementById('qr-code-img');
    const upiIdEl = document.getElementById('upi-id');
    const qrCard = document.querySelector('.qr-card');

    // Add click event to each dot
    dots.forEach((dot, index) => {
        dot.addEventListener('click', function() {
            // Update current index
            currentIndex = index;
            
            // Remove active class from all dots
            dots.forEach(d => d.classList.remove('active'));
            
            // Add active class to clicked dot
            this.classList.add('active');
            
            // Update content
            updateQRContent();
        });
    });

    // Function to update QR content
    function updateQRContent() {
        const data = qrData[currentIndex];
        
        // Add fade effect
        qrCard.style.opacity = '0.7';
        
        setTimeout(() => {
            // Update content
            if (bankNameEl) bankNameEl.textContent = data.bankName;
            if (qrCodeEl) qrCodeEl.src = data.qrImage;
            if (upiIdEl) upiIdEl.textContent = data.upiId;
            
            // Restore opacity
            qrCard.style.opacity = '1';
        }, 200);
    }

    // Function to go to next slide
    function nextSlide() {
        currentIndex = (currentIndex + 1) % qrData.length;
        updateDots();
        updateQRContent();
    }

    // Function to go to previous slide
    function prevSlide() {
        currentIndex = (currentIndex - 1 + qrData.length) % qrData.length;
        updateDots();
        updateQRContent();
    }

    // Function to update dots
    function updateDots() {
        dots.forEach((d, index) => {
            d.classList.toggle('active', index === currentIndex);
        });
    }

    // Touch event handlers for swipe
    if (qrCard) {
        qrCard.addEventListener('touchstart', function(e) {
            touchStartX = e.changedTouches[0].screenX;
            touchStartY = e.changedTouches[0].screenY;
        });

        qrCard.addEventListener('touchend', function(e) {
            touchEndX = e.changedTouches[0].screenX;
            touchEndY = e.changedTouches[0].screenY;
            handleSwipe();
        });

        // Mouse events for desktop swipe
        let mouseDown = false;
        let startX = 0;

        qrCard.addEventListener('mousedown', function(e) {
            mouseDown = true;
            startX = e.clientX;
            qrCard.style.cursor = 'grabbing';
        });

        qrCard.addEventListener('mouseup', function(e) {
            if (mouseDown) {
                mouseDown = false;
                const endX = e.clientX;
                const diff = startX - endX;
                
                if (Math.abs(diff) > 50) {
                    if (diff > 0) {
                        nextSlide();
                    } else {
                        prevSlide();
                    }
                }
                qrCard.style.cursor = 'grab';
            }
        });

        qrCard.addEventListener('mouseleave', function() {
            mouseDown = false;
            qrCard.style.cursor = 'grab';
        });

        qrCard.style.cursor = 'grab';
    }

    // Function to handle swipe gesture
    function handleSwipe() {
        const diffX = touchStartX - touchEndX;
        const diffY = Math.abs(touchStartY - touchEndY);
        
        // Check if horizontal swipe (not vertical scroll)
        if (Math.abs(diffX) > 50 && diffY < 100) {
            if (diffX > 0) {
                // Swipe left - next
                nextSlide();
            } else {
                // Swipe right - previous
                prevSlide();
            }
        }
    }

    // Copy UPI ID functionality
    const copyIcon = document.querySelector('.copy-icon');
    if (copyIcon) {
        copyIcon.addEventListener('click', function() {
            const upiText = upiIdEl.textContent.replace('UPI ID: ', '');
            navigator.clipboard.writeText(upiText).then(() => {
                // Show feedback
                const originalText = copyIcon.textContent;
                copyIcon.textContent = '✓';
                setTimeout(() => {
                    copyIcon.textContent = originalText;
                }, 1000);
            });
        });
    }
});
