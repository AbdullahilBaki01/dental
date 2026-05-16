// =============================================
// script.js — AbrarActive Dental (PHP + MySQL Version)
// localStorage সম্পূর্ণ বাদ, সব PHP API দিয়ে চলে
// =============================================

// PHP API endpoints
const API = {
    login:       'php/login.php',
    save:        'php/save_appointment.php',
    getAll:      'php/get_appointments.php',
    updateStatus:'php/update_status.php',
    delete:      'php/delete_appointment.php',
    deleteAll:   'php/delete_all.php'
};

// -----------------------------------------------
// Mobile Menu
// -----------------------------------------------
function initMobileMenu() {
    const menuToggle = document.querySelector('.mobile-menu-toggle');
    const navLinks   = document.querySelector('.nav-links');
    const overlay    = document.querySelector('.nav-overlay');

    if (!menuToggle || !navLinks) return;

    function openMenu() {
        menuToggle.classList.add('active');
        menuToggle.setAttribute('aria-expanded', 'true');
        navLinks.classList.add('active');
        navLinks.setAttribute('aria-hidden', 'false');
        if (overlay) { overlay.classList.add('active'); overlay.setAttribute('aria-hidden', 'false'); }
        document.body.style.overflow = 'hidden';
    }

    function closeMenu() {
        menuToggle.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
        navLinks.classList.remove('active');
        navLinks.setAttribute('aria-hidden', 'true');
        if (overlay) { overlay.classList.remove('active'); overlay.setAttribute('aria-hidden', 'true'); }
        document.body.style.overflow = '';
    }

    menuToggle.addEventListener('click', () => menuToggle.classList.contains('active') ? closeMenu() : openMenu());
    if (overlay) overlay.addEventListener('click', closeMenu);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
}

function closeMobileMenu() {
    const menuToggle = document.querySelector('.mobile-menu-toggle');
    const navLinks   = document.querySelector('.nav-links');
    const overlay    = document.querySelector('.nav-overlay');
    if (menuToggle) { menuToggle.classList.remove('active'); menuToggle.setAttribute('aria-expanded', 'false'); }
    if (navLinks)   { navLinks.classList.remove('active');   navLinks.setAttribute('aria-hidden', 'true'); }
    if (overlay)    { overlay.classList.remove('active');    overlay.setAttribute('aria-hidden', 'true'); }
    document.body.style.overflow = '';
}

// -----------------------------------------------
// Smooth Scroll
// -----------------------------------------------
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (!targetId || targetId === '#') return;
            const targetEl = document.querySelector(targetId);
            if (!targetEl) return;
            e.preventDefault();
            const isMenuOpen = document.querySelector('.mobile-menu-toggle')?.classList.contains('active');
            if (isMenuOpen) {
                closeMobileMenu();
                setTimeout(() => scrollToTarget(targetEl), 350);
            } else {
                scrollToTarget(targetEl);
            }
        });
    });
}

function scrollToTarget(element) {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;
    const navbarHeight   = navbar.offsetHeight;
    const targetPosition = element.getBoundingClientRect().top + window.pageYOffset - navbarHeight - 20;
    window.scrollTo({ top: targetPosition, behavior: 'smooth' });
}

// -----------------------------------------------
// Appointment Form — Submit (PHP API ব্যবহার করে)
// -----------------------------------------------
function initAppointmentForm() {
    // Only bind on index.html where the booking form exists
    const form = document.querySelector('#appointmentForm');
    if (!form) return;

    form.addEventListener('submit', async function(e) {
        e.preventDefault();

        const doctorEl  = form.querySelector('[name="doctor"]');
        const dateEl    = form.querySelector('[name="preferredDate"], input[type="date"]');
        const timeEl    = form.querySelector('[name="time"]');
        const nameEl    = form.querySelector('[name="patientName"], input[type="text"]');
        const ageInput  = form.querySelector('[name="age"], input[type="number"]');
        const genderEl  = form.querySelector('[name="gender"]');
        const emailEl   = form.querySelector('[name="email"], input[type="email"]');
        const phoneEl   = form.querySelector('[name="phone"], input[type="tel"]');

        if (!doctorEl || !dateEl || !timeEl || !nameEl || !ageInput || !genderEl || !emailEl || !phoneEl) {
            alert('Please fill in all required fields.');
            return;
        }

        const doctor  = doctorEl.value;
        const date    = dateEl.value;
        const time    = timeEl.value;
        const name    = nameEl.value;
        const age     = ageInput.value;
        const gender  = genderEl.value;
        const email   = emailEl.value;
        const phone   = phoneEl.value;

        // Age validation
        if (age === '') { alert('Please enter your age'); ageInput.focus(); return; }
        const ageNum = parseInt(age);
        if (isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
            alert('Please enter a valid age between 0 and 120');
            ageInput.focus();
            return;
        }

        const appointmentData = { doctor, date, time, name, age: ageNum, gender, email, phone };

        // Submit button disable করো loading দেখানোর জন্য
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn ? submitBtn.textContent : '';
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Submitting...'; }

        try {
            const response = await fetch(API.save, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(appointmentData)
            });

            const result = await response.json();

            if (result.success) {
                alert('Appointment submitted successfully! We will contact you soon.');
                form.reset();
            } else {
                alert(result.message || 'Something went wrong. Please try again.');
            }
        } catch (error) {
            console.error('Submit error:', error);
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                alert('Network error. Please check your connection and try again.');
            } else {
                alert('An error occurred. Please try again.');
            }
        } finally {
            if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = originalText; }
        }
    });
}

// -----------------------------------------------
// Load Appointments (PHP থেকে আনো)
// -----------------------------------------------
async function loadAppointments() {
    try {
        const response     = await fetch(API.getAll);
        const appointments = await response.json();

        // Array কিনা check (error object নয়)
        if (!Array.isArray(appointments)) {
            console.error('Unexpected response:', appointments);
            showTableError('Failed to load appointments.');
            return;
        }

        updateStatistics(appointments);

        const tbody              = document.getElementById('appointmentsBody');
        const noAppointmentsDiv  = document.getElementById('noAppointments');
        const tableCard          = document.querySelector('.table-card');

        if (appointments.length === 0) {
            if (tableCard)         tableCard.style.display        = 'none';
            if (noAppointmentsDiv) noAppointmentsDiv.style.display = 'block';
            return;
        }

        if (tableCard)         tableCard.style.display        = 'block';
        if (noAppointmentsDiv) noAppointmentsDiv.style.display = 'none';

        renderAppointmentsTable(appointments);

    } catch (error) {
        console.error('Load error:', error);
        showTableError('Could not connect to database. Make sure XAMPP is running.');
    }
}

function showTableError(msg) {
    const tbody = document.getElementById('appointmentsBody');
    if (tbody) {
        tbody.innerHTML = `<tr><td colspan="13" class="no-data" style="color:red;">
            <i class="fas fa-exclamation-circle"></i><p>${msg}</p>
        </td></tr>`;
    }
}

// -----------------------------------------------
// Render Table
// -----------------------------------------------
function renderAppointmentsTable(appointments) {
    const tbody = document.getElementById('appointmentsBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    appointments.forEach((appointment, index) => {
        const submittedDate  = new Date(appointment.submittedAt);
        const formattedDate  = submittedDate.toLocaleDateString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
        const statusText  = appointment.status === 'completed' ? 'Completed' : 'Pending';
        const id          = appointment.id; // database id ব্যবহার করো, array index নয়

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${escapeHtml(appointment.doctor)}</td>
            <td>${appointment.date}</td>
            <td>${escapeHtml(appointment.time)}</td>
            <td>${escapeHtml(appointment.name)}</td>
            <td class="hide-sm">${appointment.age}</td>
            <td class="hide-sm">${escapeHtml(appointment.gender)}</td>
            <td class="hide-md" title="${escapeHtml(appointment.email)}">${escapeHtml(appointment.email)}</td>
            <td class="hide-md">${escapeHtml(appointment.phone)}</td>
            <td><span class="status-badge ${appointment.status}">${statusText}</span></td>
            <td class="hide-sm">${formattedDate}</td>
            <td>
                <button onclick="toggleStatus(${id}, '${appointment.status}')" class="action-btn action-toggle"
                    title="Toggle Status">
                    <i class="fas ${appointment.status === 'completed' ? 'fa-check-circle' : 'fa-clock'}"></i>
                </button>
                <button onclick="deleteAppointment(${id})" class="action-btn action-delete"
                    title="Delete" style="margin-left: 4px;">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// XSS থেকে রক্ষার জন্য
function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// -----------------------------------------------
// Delete One Appointment
// -----------------------------------------------
async function deleteAppointment(id) {
    if (!confirm('Are you sure you want to delete this appointment?')) return;

    try {
        const response = await fetch(API.delete, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });
        const result = await response.json();

        if (result.success) {
            loadAppointments();
        } else {
            alert('Delete failed: ' + result.message);
        }
    } catch (error) {
        console.error('Delete error:', error);
        alert('Network error. Please try again.');
    }
}

// -----------------------------------------------
// Toggle Status (pending ↔ completed)
// -----------------------------------------------
async function toggleStatus(id, currentStatus) {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';

    try {
        const response = await fetch(API.updateStatus, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, status: newStatus })
        });
        const result = await response.json();

        if (result.success) {
            loadAppointments();
        } else {
            alert('Status update failed: ' + result.message);
        }
    } catch (error) {
        console.error('Toggle status error:', error);
        alert('Network error. Please try again.');
    }
}

// -----------------------------------------------
// Change Status via Dropdown (যদি থাকে)
// -----------------------------------------------
async function changeStatus(id, newStatus) {
    try {
        const response = await fetch(API.updateStatus, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, status: newStatus })
        });
        const result = await response.json();
        if (result.success) loadAppointments();
        else alert('Status update failed: ' + result.message);
    } catch (error) {
        console.error('Change status error:', error);
    }
}

// -----------------------------------------------
// Clear All Appointments
// -----------------------------------------------
async function clearAllAppointments() {
    if (!confirm('Are you sure you want to delete ALL appointments? This cannot be undone.')) return;

    try {
        const response = await fetch(API.deleteAll, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });
        const result = await response.json();

        if (result.success) {
            loadAppointments();
        } else {
            alert('Failed: ' + result.message);
        }
    } catch (error) {
        console.error('Clear all error:', error);
        alert('Network error. Please try again.');
    }
}

// -----------------------------------------------
// Logout
// -----------------------------------------------
function logout() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userEmail');
    window.location.href = 'login.html';
}

// -----------------------------------------------
// Statistics Update
// -----------------------------------------------
function updateStatistics(appointments) {
    const total    = appointments.length;
    const pending   = appointments.filter(a => a.status === 'pending').length;
    const completed = appointments.filter(a => a.status === 'completed').length;
    const today     = new Date().toISOString().split('T')[0];
    const todayCount = appointments.filter(a => a.date === today).length;

    const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setEl('totalAppointments',     total);
    setEl('pendingAppointments',   pending);
    setEl('completedAppointments', completed);
    setEl('todayAppointments',     todayCount);
}

// -----------------------------------------------
// Filter / Search
// -----------------------------------------------
async function applyFilters() {
    const searchTerm   = document.getElementById('searchInput')?.value.toLowerCase()  || '';
    const statusFilter = document.getElementById('statusFilter')?.value               || 'all';
    const dateFilter   = document.getElementById('dateFilter')?.value                 || '';

    try {
        const response     = await fetch(API.getAll);
        const appointments = await response.json();

        if (!Array.isArray(appointments)) return;

        const filtered = appointments.filter(a => {
            const matchesSearch = !searchTerm ||
                a.name.toLowerCase().includes(searchTerm)   ||
                a.doctor.toLowerCase().includes(searchTerm) ||
                a.email.toLowerCase().includes(searchTerm)  ||
                a.phone.includes(searchTerm);

            const matchesStatus = statusFilter === 'all' || a.status === statusFilter;
            const matchesDate   = !dateFilter || a.date === dateFilter;

            return matchesSearch && matchesStatus && matchesDate;
        });

        renderAppointmentsTable(filtered);
        updateStatistics(filtered);

        const tableCard         = document.querySelector('.table-card');
        const noAppointmentsDiv = document.getElementById('noAppointments');
        if (filtered.length === 0) {
            if (tableCard)         tableCard.style.display        = 'none';
            if (noAppointmentsDiv) noAppointmentsDiv.style.display = 'block';
        } else {
            if (tableCard)         tableCard.style.display        = 'block';
            if (noAppointmentsDiv) noAppointmentsDiv.style.display = 'none';
        }
    } catch (error) {
        console.error('Filter error:', error);
    }
}

function resetFilters() {
    const searchInput  = document.getElementById('searchInput');
    const statusFilter = document.getElementById('statusFilter');
    const dateFilter   = document.getElementById('dateFilter');
    if (searchInput)  searchInput.value  = '';
    if (statusFilter) statusFilter.value = 'all';
    if (dateFilter)   dateFilter.value   = '';
    loadAppointments();
}

// -----------------------------------------------
// Login Form (login.html-এর জন্য)
// -----------------------------------------------
function initLoginForm() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;

    // Already logged in হলে redirect করো
    if (localStorage.getItem('isLoggedIn') === 'true') {
        window.location.href = 'appointments.html';
        return;
    }

    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const email    = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const errorMsg = document.getElementById('errorMessage');
        const submitBtn = loginForm.querySelector('button[type="submit"]');

        if (errorMsg) errorMsg.classList.remove('show');
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Logging in...'; }

        try {
            const response = await fetch(API.login, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const result = await response.json();

            if (result.success) {
                localStorage.setItem('isLoggedIn', 'true');
                localStorage.setItem('userEmail', email);
                window.location.href = 'appointments.html';
            } else {
                if (errorMsg) {
                    errorMsg.textContent = result.message || 'Invalid email or password.';
                    errorMsg.classList.add('show');
                }
                document.getElementById('password').value = '';
            }
        } catch (error) {
            console.error('Login error:', error);
            if (errorMsg) {
                errorMsg.textContent = 'Server error. Please make sure XAMPP is running.';
                errorMsg.classList.add('show');
            }
        } finally {
            if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Login to Dashboard'; }
        }
    });
}

// -----------------------------------------------
// Initialize Everything
// -----------------------------------------------
document.addEventListener('DOMContentLoaded', function() {
    initMobileMenu();
    initSmoothScroll();
    initAppointmentForm();  // index.html booking form
    initLoginForm();        // login.html form
    loadAppointments();     // appointments.html table

    // Filter event listeners
    const searchInput  = document.getElementById('searchInput');
    const statusFilter = document.getElementById('statusFilter');
    const dateFilter   = document.getElementById('dateFilter');

    if (searchInput)  searchInput.addEventListener('keypress', e => { if (e.key === 'Enter') applyFilters(); });
    if (statusFilter) statusFilter.addEventListener('change', applyFilters);
    if (dateFilter)   dateFilter.addEventListener('change', applyFilters);
});

// Global functions
window.deleteAppointment    = deleteAppointment;
window.toggleStatus         = toggleStatus;
window.changeStatus         = changeStatus;
window.clearAllAppointments = clearAllAppointments;
window.logout               = logout;
window.applyFilters         = applyFilters;
window.resetFilters         = resetFilters;