/**
 * Hotel Booking Form - JavaScript
 * Handles form validation, interactivity, and submission
 */

// ========================================
// DOM Elements
// ========================================
const form = document.getElementById('bookingForm');
const checkInInput = document.getElementById('checkIn');
const checkOutInput = document.getElementById('checkOut');
const roomTypeSelect = document.getElementById('roomType');
const roomsSelect = document.getElementById('rooms');
const adultsInput = document.getElementById('adults');
const childrenInput = document.getElementById('children');
const specialRequestsTextarea = document.getElementById('specialRequests');
const termsCheckbox = document.getElementById('terms');

// Display Elements
const stayDurationDiv = document.getElementById('stayDuration');
const nightsCountSpan = document.getElementById('nightsCount');
const guestSummaryDiv = document.getElementById('guestSummary');
const totalGuestsSpan = document.getElementById('totalGuests');
const roomDescriptionDiv = document.getElementById('roomDescription');
const priceSummaryDiv = document.getElementById('priceSummary');
const charCountSpan = document.getElementById('charCount');

// Modal Elements
const successModal = document.getElementById('successModal');
const loadingOverlay = document.getElementById('loadingOverlay');

// ========================================
// Room Data
// ========================================
const roomData = {
    single: {
        name: 'Single Room',
        price: 99,
        description: 'Cozy room perfect for solo travelers with all essential amenities.',
        amenities: ['Single Bed', 'Free WiFi', 'TV', 'Air Conditioning', 'Private Bathroom']
    },
    double: {
        name: 'Double Room',
        price: 149,
        description: 'Spacious room with a comfortable double bed, ideal for couples.',
        amenities: ['Double Bed', 'Free WiFi', 'TV', 'Mini Bar', 'City View', 'Room Service']
    },
    deluxe: {
        name: 'Deluxe Room',
        price: 199,
        description: 'Luxurious room with premium amenities and stunning views.',
        amenities: ['King Bed', 'Free WiFi', 'Smart TV', 'Mini Bar', 'Balcony', 'Spa Access', 'Breakfast']
    },
    suite: {
        name: 'Executive Suite',
        price: 299,
        description: 'Elegant suite with separate living area and executive privileges.',
        amenities: ['King Bed', 'Living Room', 'Free WiFi', 'Smart TV', 'Mini Bar', 'Balcony', 'Spa Access', 'Lounge Access', 'Butler Service']
    },
    penthouse: {
        name: 'Penthouse Suite',
        price: 499,
        description: 'The ultimate luxury experience with panoramic views and exclusive amenities.',
        amenities: ['Master Bedroom', 'Living Room', 'Private Terrace', 'Jacuzzi', 'Butler Service', 'Limousine Service', 'Personal Chef', 'Exclusive Lounge']
    }
};

// ========================================
// Initialization
// ========================================
document.addEventListener('DOMContentLoaded', function() {
    initializeDateInputs();
    initializeNumberInputs();
    initializeEventListeners();
    setMinDates();
});

/**
 * Set minimum dates for check-in and check-out
 */
function setMinDates() {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const formatDate = (date) => date.toISOString().split('T')[0];
    
    checkInInput.min = formatDate(today);
    checkOutInput.min = formatDate(tomorrow);
    
    // Set default dates
    checkInInput.value = formatDate(today);
    checkOutInput.value = formatDate(tomorrow);
    
    updateStayDuration();
}

/**
 * Initialize date input event listeners
 */
function initializeDateInputs() {
    checkInInput.addEventListener('change', function() {
        validateCheckInDate();
        updateCheckOutMinDate();
        updateStayDuration();
        updatePriceSummary();
    });
    
    checkOutInput.addEventListener('change', function() {
        validateCheckOutDate();
        updateStayDuration();
        updatePriceSummary();
    });
}

/**
 * Initialize number input buttons
 */
function initializeNumberInputs() {
    const numberBtns = document.querySelectorAll('.number-btn');
    
    numberBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const targetId = this.dataset.target;
            const input = document.getElementById(targetId);
            const currentValue = parseInt(input.value) || 0;
            const min = parseInt(input.min) || 0;
            const max = parseInt(input.max) || 10;
            
            if (this.classList.contains('plus') && currentValue < max) {
                input.value = currentValue + 1;
            } else if (this.classList.contains('minus') && currentValue > min) {
                input.value = currentValue - 1;
            }
            
            updateGuestSummary();
            updatePriceSummary();
        });
    });
    
    // Direct input change
    adultsInput.addEventListener('change', function() {
        validateGuestCount(this);
        updateGuestSummary();
        updatePriceSummary();
    });
    
    childrenInput.addEventListener('change', function() {
        validateGuestCount(this);
        updateGuestSummary();
        updatePriceSummary();
    });
}

/**
 * Initialize all event listeners
 */
function initializeEventListeners() {
    // Room type change
    roomTypeSelect.addEventListener('change', function() {
        updateRoomDescription();
        updatePriceSummary();
        clearError('roomType');
    });
    
    // Rooms count change
    roomsSelect.addEventListener('change', function() {
        updatePriceSummary();
    });
    
    // Special requests character count
    specialRequestsTextarea.addEventListener('input', function() {
        const count = this.value.length;
        charCountSpan.textContent = count;
        
        if (count > 500) {
            this.value = this.value.substring(0, 500);
            charCountSpan.textContent = 500;
        }
    });
    
    // Extras checkboxes
    const extrasCheckboxes = document.querySelectorAll('.quick-options input[type="checkbox"]');
    extrasCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', updatePriceSummary);
    });
    
    // Form submission
    form.addEventListener('submit', handleFormSubmit);
    
    // Reset button
    document.getElementById('resetBtn').addEventListener('click', resetForm);
    
    // Close modal
    document.getElementById('closeModal').addEventListener('click', function() {
        successModal.classList.remove('active');
        resetForm();
    });
    
    // Real-time validation
    const requiredInputs = form.querySelectorAll('input[required], select[required]');
    requiredInputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateField(this);
        });
        
        input.addEventListener('input', function() {
            if (this.classList.contains('error')) {
                validateField(this);
            }
        });
    });
}

// ========================================
// Validation Functions
// ========================================

/**
 * Validate check-in date
 */
function validateCheckInDate() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkInDate = new Date(checkInInput.value);
    
    if (!checkInInput.value) {
        showError('checkIn', 'Please select a check-in date');
        return false;
    }
    
    if (checkInDate < today) {
        showError('checkIn', 'Check-in date cannot be in the past');
        return false;
    }
    
    clearError('checkIn');
    checkInInput.classList.add('success');
    return true;
}

/**
 * Validate check-out date
 */
function validateCheckOutDate() {
    const checkInDate = new Date(checkInInput.value);
    const checkOutDate = new Date(checkOutInput.value);
    
    if (!checkOutInput.value) {
        showError('checkOut', 'Please select a check-out date');
        return false;
    }
    
    if (checkOutDate <= checkInDate) {
        showError('checkOut', 'Check-out date must be after check-in date');
        return false;
    }
    
    clearError('checkOut');
    checkOutInput.classList.add('success');
    return true;
}

/**
 * Update check-out minimum date based on check-in
 */
function updateCheckOutMinDate() {
    if (checkInInput.value) {
        const checkInDate = new Date(checkInInput.value);
        const minCheckOut = new Date(checkInDate);
        minCheckOut.setDate(minCheckOut.getDate() + 1);
        
        checkOutInput.min = minCheckOut.toISOString().split('T')[0];
        
        // If current check-out is invalid, update it
        if (new Date(checkOutInput.value) <= checkInDate) {
            checkOutInput.value = minCheckOut.toISOString().split('T')[0];
        }
    }
}

/**
 * Validate guest count
 */
function validateGuestCount(input) {
    const value = parseInt(input.value);
    const min = parseInt(input.min);
    const max = parseInt(input.max);
    
    if (value < min) {
        input.value = min;
    } else if (value > max) {
        input.value = max;
    }
}

/**
 * Validate a specific field
 */
function validateField(field) {
    const fieldId = field.id;
    const value = field.value.trim();
    
    switch (fieldId) {
        case 'firstName':
        case 'lastName':
            if (!value) {
                showError(fieldId, `${field.previousElementSibling ? 'This field' : 'Name'} is required`);
                return false;
            }
            if (value.length < 2) {
                showError(fieldId, 'Must be at least 2 characters');
                return false;
            }
            if (!/^[a-zA-Z\s'-]+$/.test(value)) {
                showError(fieldId, 'Only letters, spaces, hyphens allowed');
                return false;
            }
            break;
            
        case 'email':
            if (!value) {
                showError(fieldId, 'Email is required');
                return false;
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                showError(fieldId, 'Please enter a valid email address');
                return false;
            }
            break;
            
        case 'phone':
            if (!value) {
                showError(fieldId, 'Phone number is required');
                return false;
            }
            if (!/^[\d\s\-\+\(\)]{10,}$/.test(value)) {
                showError(fieldId, 'Please enter a valid phone number');
                return false;
            }
            break;
            
        case 'checkIn':
            return validateCheckInDate();
            
        case 'checkOut':
            return validateCheckOutDate();
            
        case 'roomType':
            if (!value) {
                showError(fieldId, 'Please select a room type');
                return false;
            }
            break;
            
        case 'adults':
            if (parseInt(value) < 1) {
                showError(fieldId, 'At least 1 adult is required');
                return false;
            }
            break;
            
        case 'terms':
            if (!field.checked) {
                showError(fieldId, 'You must agree to the terms and conditions');
                return false;
            }
            break;
    }
    
    clearError(fieldId);
    field.classList.add('success');
    return true;
}

/**
 * Validate entire form
 */
function validateForm() {
    let isValid = true;
    const fieldsToValidate = [
        'firstName', 'lastName', 'email', 'phone',
        'checkIn', 'checkOut', 'roomType', 'adults'
    ];
    
    fieldsToValidate.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (!validateField(field)) {
            isValid = false;
        }
    });
    
    // Validate terms
    if (!termsCheckbox.checked) {
        showError('terms', 'You must agree to the terms and conditions');
        isValid = false;
    }
    
    // Additional date validation
    if (!validateCheckOutDate()) {
        isValid = false;
    }
    
    return isValid;
}

/**
 * Show error message
 */
function showError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const errorSpan = document.getElementById(`${fieldId}Error`);
    
    if (field) {
        field.classList.remove('success');
        field.classList.add('error');
    }
    
    if (errorSpan) {
        errorSpan.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
    }
}

/**
 * Clear error message
 */
function clearError(fieldId) {
    const field = document.getElementById(fieldId);
    const errorSpan = document.getElementById(`${fieldId}Error`);
    
    if (field) {
        field.classList.remove('error');
    }
    
    if (errorSpan) {
        errorSpan.innerHTML = '';
    }
}

// ========================================
// Update Functions
// ========================================

/**
 * Update stay duration display
 */
function updateStayDuration() {
    if (checkInInput.value && checkOutInput.value) {
        const checkIn = new Date(checkInInput.value);
        const checkOut = new Date(checkOutInput.value);
        const diffTime = Math.abs(checkOut - checkIn);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays > 0) {
            nightsCountSpan.textContent = `${diffDays} night${diffDays > 1 ? 's' : ''}`;
            stayDurationDiv.style.display = 'flex';
            animateElement(stayDurationDiv);
        } else {
            stayDurationDiv.style.display = 'none';
            stayDurationDiv.classList.remove('animate-in');
        }
    } else {
        stayDurationDiv.style.display = 'none';
        stayDurationDiv.classList.remove('animate-in');
    }
}

/**
 * Update guest summary display
 */
function updateGuestSummary() {
    const adults = parseInt(adultsInput.value) || 0;
    const children = parseInt(childrenInput.value) || 0;
    const total = adults + children;
    
    let text = `Total: ${adults} adult${adults !== 1 ? 's' : ''}`;
    if (children > 0) {
        text += `, ${children} child${children !== 1 ? 'ren' : ''}`;
    }
    text += ` (${total} guest${total !== 1 ? 's' : ''})`;
    
    totalGuestsSpan.textContent = text;
}

/**
 * Update room description display
 */
function updateRoomDescription() {
    const selectedRoom = roomTypeSelect.value;
    
    if (selectedRoom && roomData[selectedRoom]) {
        const room = roomData[selectedRoom];
        
        document.getElementById('roomTitle').textContent = room.name;
        document.getElementById('roomDetails').textContent = room.description;
        
        const amenitiesList = document.getElementById('roomAmenities');
        amenitiesList.innerHTML = room.amenities
            .map(amenity => `<li><i class="fas fa-check"></i> ${amenity}</li>`)
            .join('');
        
        roomDescriptionDiv.style.display = 'block';
        animateElement(roomDescriptionDiv);
    } else {
        roomDescriptionDiv.style.display = 'none';
        roomDescriptionDiv.classList.remove('animate-in');
    }
}

/**
 * Update price summary
 */
function updatePriceSummary() {
    const selectedRoom = roomTypeSelect.value;
    
    if (!selectedRoom || !checkInInput.value || !checkOutInput.value) {
        priceSummaryDiv.style.display = 'none';
        return;
    }
    
    const room = roomData[selectedRoom];
    const checkIn = new Date(checkInInput.value);
    const checkOut = new Date(checkOutInput.value);
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    const numRooms = parseInt(roomsSelect.value) || 1;
    
    if (nights <= 0) {
        priceSummaryDiv.style.display = 'none';
        return;
    }
    
    // Calculate room cost
    const roomCost = room.price * nights * numRooms;
    
    // Calculate extras
    let extrasCost = 0;
    const adults = parseInt(adultsInput.value) || 1;
    const children = parseInt(childrenInput.value) || 0;
    const totalGuests = adults + children;
    
    if (document.querySelector('input[value="airport-transfer"]:checked')) {
        extrasCost += 50;
    }
    
    if (document.querySelector('input[value="breakfast"]:checked')) {
        extrasCost += 25 * totalGuests * nights;
    }
    
    // Update display
    document.getElementById('roomRate').textContent = `$${room.price}/night`;
    document.getElementById('numNights').textContent = nights;
    document.getElementById('numRooms').textContent = numRooms;
    
    const extrasRow = document.getElementById('extrasRow');
    if (extrasCost > 0) {
        document.getElementById('extrasTotal').textContent = `$${extrasCost}`;
        extrasRow.style.display = 'flex';
    } else {
        extrasRow.style.display = 'none';
    }
    
    const total = roomCost + extrasCost;
    document.getElementById('totalPrice').textContent = `$${total}`;
    
    priceSummaryDiv.style.display = 'block';
    animateElement(priceSummaryDiv);
}

// ========================================
// Form Submission
// ========================================

/**
 * Handle form submission
 */
function handleFormSubmit(e) {
    e.preventDefault();
    
    if (!validateForm()) {
        // Scroll to first error
        const firstError = form.querySelector('.error');
        if (firstError) {
            firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
    }
    
    // Show loading
    loadingOverlay.classList.add('active');
    
    // Simulate API call
    setTimeout(() => {
        loadingOverlay.classList.remove('active');
        showSuccessModal();
    }, 2000);
}

/**
 * Show success modal
 */
function showSuccessModal() {
    // Generate booking reference
    const bookingRef = 'LUX' + Date.now().toString().slice(-8).toUpperCase();
    
    // Populate modal
    document.getElementById('confirmEmail').textContent = document.getElementById('email').value;
    document.getElementById('bookingRef').textContent = bookingRef;
    
    const checkIn = new Date(checkInInput.value);
    const checkOut = new Date(checkOutInput.value);
    const dateOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    
    document.getElementById('modalDates').textContent = 
        `${checkIn.toLocaleDateString('en-US', dateOptions)} - ${checkOut.toLocaleDateString('en-US', dateOptions)}`;
    
    const selectedRoom = roomTypeSelect.options[roomTypeSelect.selectedIndex].text;
    document.getElementById('modalRoom').textContent = selectedRoom;
    
    const adults = parseInt(adultsInput.value);
    const children = parseInt(childrenInput.value);
    let guestText = `${adults} Adult${adults !== 1 ? 's' : ''}`;
    if (children > 0) {
        guestText += `, ${children} Child${children !== 1 ? 'ren' : ''}`;
    }
    document.getElementById('modalGuests').textContent = guestText;
    
    successModal.classList.add('active');
}

/**
 * Reset form
 */
function resetForm() {
    form.reset();
    
    // Clear all error states
    const errorFields = form.querySelectorAll('.error');
    errorFields.forEach(field => field.classList.remove('error'));
    
    const successFields = form.querySelectorAll('.success');
    successFields.forEach(field => field.classList.remove('success'));
    
    const errorMessages = form.querySelectorAll('.error-message');
    errorMessages.forEach(msg => msg.innerHTML = '');
    
    // Reset displays
    stayDurationDiv.style.display = 'none';
    roomDescriptionDiv.style.display = 'none';
    priceSummaryDiv.style.display = 'none';
    stayDurationDiv.classList.remove('animate-in');
    roomDescriptionDiv.classList.remove('animate-in');
    priceSummaryDiv.classList.remove('animate-in');
    charCountSpan.textContent = '0';
    
    // Reset dates
    setMinDates();
    updateGuestSummary();
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ========================================
// Utility Functions
// ========================================

/**
 * Format currency
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

/**
 * Debounce function for performance
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Animate element by toggling the `animate-in` class so animation can replay.
 */
function animateElement(el) {
    if (!el) return;
    el.classList.remove('animate-in');
    void el.offsetWidth; // force reflow
    el.classList.add('animate-in');
}