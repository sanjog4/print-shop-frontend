// API Base URL
const API_BASE_URL = 'https://sanjuu890.pythonanywhere.com';
const displayContent = document.getElementById('displayContent');
let lastDisplayedSerial = null;
let displayTimeout = null;

// Check for completed orders every 2 seconds
setInterval(checkCompletedOrders, 2000);

async function checkCompletedOrders() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/completed-orders`);
        const data = await response.json();
        
        if (response.ok && data.completed_orders.length > 0) {
            // Get the most recent completed order
            const latestOrder = data.completed_orders[0];
            
            // Only display if it's a new order
            if (latestOrder.serial_number !== lastDisplayedSerial) {
                displayCompletedOrder(latestOrder.serial_number);
                lastDisplayedSerial = latestOrder.serial_number;
            }
        }
    } catch (error) {
        console.error('Error checking completed orders:', error);
    }
}

function displayCompletedOrder(serialNumber) {
    // Clear any existing timeout
    if (displayTimeout) {
        clearTimeout(displayTimeout);
    }
    
    // Display the completed order
    displayContent.innerHTML = `
        <div class="completed-order">
            <div class="completed-icon">✅</div>
            <div class="completed-title">Order Completed</div>
            <div class="completed-serial">${serialNumber}</div>
            <div class="completed-message">Please collect your prints</div>
        </div>
    `;
    
    // Clear the display after 8 seconds
    displayTimeout = setTimeout(() => {
        displayContent.innerHTML = `
            <div class="waiting-message">
                <div class="pulse-icon">⏳</div>
                <p>Waiting for completed orders...</p>
            </div>
        `;
    }, 8000);
}
