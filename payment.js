// Get payment details from URL parameters
const urlParams = new URLSearchParams(window.location.search);
const qrData = urlParams.get('qr') || '';

// Parse UPI payment data
function parseUPIData(data) {
    const upiInfo = {
        pa: '',
        pn: '',
        am: '',
        tn: ''
    };
    
    try {
        // Parse UPI URL format
        if (data.includes('upi://')) {
            const params = data.split('?')[1];
            if (params) {
                params.split('&').forEach(param => {
                    const [key, value] = param.split('=');
                    if (key && value) {
                        upiInfo[key] = decodeURIComponent(value);
                    }
                });
            }
        } else {
            // Parse simple format
            const parts = data.split('&');
            parts.forEach(part => {
                const [key, value] = part.split('=');
                if (key && value) {
                    upiInfo[key] = decodeURIComponent(value);
                }
            });
        }
    } catch (error) {
        console.error('Error parsing UPI data:', error);
    }
    
    return upiInfo;
}

// Initialize payment page
document.addEventListener('DOMContentLoaded', function() {
    const upiInfo = parseUPIData(qrData);
    
    // Set merchant details
    const merchantName = document.getElementById('merchant-name');
    const upiId = document.getElementById('upi-id');
    const amountInput = document.getElementById('amount-input');
    
    if (upiInfo.pn) {
        merchantName.textContent = upiInfo.pn;
    } else if (upiInfo.pa) {
        // If no merchant name, use the part before @ as name
        const name = upiInfo.pa.split('@')[0];
        merchantName.textContent = name.charAt(0).toUpperCase() + name.slice(1);
    }
    
    if (upiInfo.pa) {
        upiId.textContent = `UPI ID: ${upiInfo.pa}`;
    } else {
        upiId.textContent = `Data: ${qrData.substring(0, 50)}...`;
    }
    
    if (upiInfo.am) {
        amountInput.value = upiInfo.am;
    }
    
    // Back button
    const backBtn = document.querySelector('.back-btn');
    if (backBtn) {
        backBtn.addEventListener('click', function() {
            window.history.back();
        });
    }
    
    // Quick amount buttons
    const quickAmountBtns = document.querySelectorAll('.quick-amount-btn');
    quickAmountBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const amount = parseInt(this.dataset.amount);
            const currentAmount = parseInt(amountInput.value) || 0;
            amountInput.value = currentAmount + amount;
        });
    });
    
    // Pay button
    const payBtn = document.getElementById('pay-btn');
    const successOverlay = document.getElementById('success-overlay');
    const successAmount = document.getElementById('success-amount');
    const successMerchant = document.getElementById('success-merchant');
    const noteInput = document.getElementById('note-input');
    
    if (payBtn) {
        payBtn.addEventListener('click', function() {
            const amount = amountInput.value;
            
            if (!amount || amount <= 0) {
                alert('Please enter a valid amount');
                return;
            }
            
            // Simulate payment processing
            payBtn.disabled = true;
            payBtn.textContent = 'Processing...';
            
            setTimeout(() => {
                // Show success overlay
                successAmount.textContent = `₹${amount}`;
                successMerchant.textContent = upiInfo.pn || 'Merchant';
                successOverlay.style.display = 'flex';
                
                // Vibrate if supported
                if (navigator.vibrate) {
                    navigator.vibrate([100, 50, 100]);
                }
            }, 1500);
        });
    }
    
    // Done button
    const doneBtn = document.getElementById('done-btn');
    if (doneBtn) {
        doneBtn.addEventListener('click', function() {
            window.location.href = 'index.html';
        });
    }
    
    // Focus amount input
    if (!upiInfo.am) {
        amountInput.focus();
    }
});
