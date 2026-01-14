// API Base URL - Change this when deploying
const API_BASE_URL = 'https://sanjuu890.pythonanywhere.com';
// File input handling
const fileInput = document.getElementById('fileInput');
const fileName = document.getElementById('fileName');
const orderForm = document.getElementById('orderForm');
const loadingOverlay = document.getElementById('loadingOverlay');
const serialModal = document.getElementById('serialModal');
const serialNumber = document.getElementById('serialNumber');
const submitBtn = document.getElementById('submitBtn');

fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        if (file.type !== 'application/pdf') {
            alert('Please select a PDF file only!');
            fileInput.value = '';
            fileName.textContent = 'Choose PDF File';
            return;
        }
        
        if (file.size > 50 * 1024 * 1024) {
            alert('File size must be less than 50MB!');
            fileInput.value = '';
            fileName.textContent = 'Choose PDF File';
            return;
        }
        
        fileName.textContent = file.name;
    } else {
        fileName.textContent = 'Choose PDF File';
    }
});

// Form submission
orderForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const file = fileInput.files[0];
    if (!file) {
        alert('Please select a PDF file!');
        return;
    }
    
    // Show loading overlay
    loadingOverlay.classList.remove('hidden');
    submitBtn.disabled = true;
    
    try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('customer_name', document.getElementById('customerName').value);
        formData.append('color_mode', document.querySelector('input[name="color_mode"]:checked').value);
        formData.append('sides', document.querySelector('input[name="sides"]:checked').value);
        formData.append('copies', document.getElementById('copies').value);
        formData.append('paper_type', document.getElementById('paperType').value);
        
        const response = await fetch(`${API_BASE_URL}/api/submit-order`, {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Hide loading overlay
            loadingOverlay.classList.add('hidden');
            
            // Show serial number modal
            serialNumber.textContent = data.serial_number;
            serialModal.classList.remove('hidden');
            
            // Reset form
            orderForm.reset();
            fileName.textContent = 'Choose PDF File';
        } else {
            throw new Error(data.error || 'Failed to submit order');
        }
    } catch (error) {
        loadingOverlay.classList.add('hidden');
        alert('Error: ' + error.message);
    } finally {
        submitBtn.disabled = false;
    }
});

// Close modal function
function closeModal() {
    serialModal.classList.add('hidden');
}

// Prevent modal from closing when clicking outside (customer must press BACK or close button)
serialModal.addEventListener('click', (e) => {
    if (e.target === serialModal) {
        // Do nothing - modal stays open
        e.stopPropagation();
    }
});
