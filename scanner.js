// Camera and Scanner functionality
let stream = null;
let scanningActive = false;
let lastScannedCode = null;

// Check if browser supports camera access
function isCameraSupported() {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
}

// Scan QR code from video feed
function scanQRCode() {
    if (!scanningActive) return;
    
    const video = document.getElementById('camera-feed');
    const canvas = document.getElementById('qr-canvas');
    const context = canvas.getContext('2d');
    
    if (video.readyState === video.HAVE_ENOUGH_DATA) {
        // Set canvas dimensions to match video
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        // Draw current video frame to canvas
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Get image data from canvas
        const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
        
        // Scan for QR code using jsQR library
        const code = jsQR(imageData.data, imageData.width, imageData.height);
        
        if (code && code.data !== lastScannedCode) {
            lastScannedCode = code.data;
            handleQRCodeDetected(code.data);
        }
    }
    
    // Continue scanning
    if (scanningActive) {
        requestAnimationFrame(scanQRCode);
    }
}

// Handle QR code detection
function handleQRCodeDetected(qrData) {
    console.log('QR Code detected:', qrData);
    
    // Show detection overlay
    const detectedOverlay = document.getElementById('qr-detected');
    if (detectedOverlay) {
        detectedOverlay.style.display = 'flex';
    }
    
    // Vibrate if supported
    if (navigator.vibrate) {
        navigator.vibrate(200);
    }
    
    // Stop scanning temporarily
    scanningActive = false;
    
    // Process QR code after delay
    setTimeout(() => {
        if (detectedOverlay) {
            detectedOverlay.style.display = 'none';
        }
        
        // Check if it's a UPI payment QR
        if (qrData.toLowerCase().includes('upi://') || qrData.toLowerCase().includes('pa=')) {
            // Redirect to payment page with QR data
            window.location.href = `payment.html?qr=${encodeURIComponent(qrData)}`;
        } else {
            alert(`QR Code Data:\n\n${qrData}`);
            // Resume scanning for non-payment QR codes
            lastScannedCode = null;
            scanningActive = true;
            scanQRCode();
        }
    }, 2000);
}

// Initialize camera
async function initCamera() {
    const video = document.getElementById('camera-feed');
    const errorDiv = document.getElementById('camera-error');
    
    // Check browser support
    if (!isCameraSupported()) {
        console.error('Camera API not supported');
        if (errorDiv) {
            errorDiv.querySelector('p').textContent = 'Camera not supported in this browser or requires HTTPS';
            errorDiv.style.display = 'flex';
        }
        return;
    }
    
    try {
        // Request camera access with back camera preference
        const constraints = {
            video: {
                facingMode: { ideal: 'environment' }, // Back camera
                width: { ideal: 1280 },
                height: { ideal: 720 }
            }
        };
        
        stream = await navigator.mediaDevices.getUserMedia(constraints);
        video.srcObject = stream;
        
        // Hide error message if it was showing
        if (errorDiv) {
            errorDiv.style.display = 'none';
        }
        
        console.log('Camera initialized successfully');
        
        // Start QR code scanning
        scanningActive = true;
        scanQRCode();
    } catch (error) {
        console.error('Error accessing camera:', error);
        
        // Show error message
        if (errorDiv) {
            errorDiv.querySelector('p').textContent = 'Unable to access camera. Please allow camera permissions.';
            errorDiv.style.display = 'flex';
        }
        
        // Fallback to front camera if back camera fails
        try {
            const fallbackConstraints = {
                video: {
                    facingMode: 'user',
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            };
            
            stream = await navigator.mediaDevices.getUserMedia(fallbackConstraints);
            video.srcObject = stream;
            
            // Start QR code scanning
            scanningActive = true;
            scanQRCode();
            
            if (errorDiv) {
                errorDiv.style.display = 'none';
            }
        } catch (fallbackError) {
            console.error('Fallback camera also failed:', fallbackError);
        }
    }
}scanningActive = false;
    

// Stop camera
function stopCamera() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
    }
}

// Toggle flash/torch
async function toggleFlash() {
    if (!stream) return;
    
    try {
        const track = stream.getVideoTracks()[0];
        const capabilities = track.getCapabilities();
        
        if (capabilities.torch) {
            const currentSettings = track.getSettings();
            await track.applyConstraints({
                advanced: [{ torch: !currentSettings.torch }]
            });
            return !currentSettings.torch;
        }
    } catch (error) {
        console.error('Flash not supported:', error);
    }
    return false;
}

// Back button functionality
document.addEventListener('DOMContentLoaded', function() {
    // Initialize camera when page loads
    initCamera();
    
    const backBtn = document.querySelector('.back-btn');
    const galleryBtn = document.querySelector('.gallery-btn');
    const retryBtn = document.getElementById('retry-camera');
    
    if (backBtn) {
        backBtn.addEventListener('click', function() {
            stopCamera();
            window.history.back();
        });
    }
    
    // Gallery button
    if (galleryBtn) {
        galleryBtn.addEventListener('click', function() {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'image/*';
            input.onchange = function(e) {
                const file = e.target.files[0];
                if (file) {
                    alert('QR code scanning from image - Feature to be implemented');
                }
            };
            input.click();
        });
    }
    
    // Retry camera button
    if (retryBtn) {
        retryBtn.addEventListener('click', function() {
            initCamera();
        });
    }
    
    // Flash toggle
    const flashAction = document.querySelector('.quick-action-item:first-child');
    let flashOn = false;
    
    if (flashAction) {
        flashAction.addEventListener('click', async function() {
            const newFlashState = await toggleFlash();
            if (newFlashState !== false) {
                flashOn = newFlashState;
                if (flashOn) {
                    this.querySelector('.quick-action-icon').style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
                } else {
                    this.querySelector('.quick-action-icon').style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                }
            }
        });
    }
    
    // UPI ID submit
    const upiSubmitBtn = document.querySelector('.upi-submit-btn');
    const upiInput = document.querySelector('.upi-input');
    
    if (upiSubmitBtn && upiInput) {
        upiSubmitBtn.addEventListener('click', function() {
            const upiId = upiInput.value.trim();
            if (upiId) {
                // Create UPI format data and redirect to payment page
                const upiData = `pa=${upiId}`;
                window.location.href = `payment.html?qr=${encodeURIComponent(upiData)}`;
            }
        });
        
        upiInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                upiSubmitBtn.click();
            }
        });
    }
});

// Stop camera when page is hidden or closed
window.addEventListener('beforeunload', stopCamera);
window.addEventListener('pagehide', stopCamera);
document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
        stopCamera();
    } else {
        initCamera();
    }
});
