// Get allowed date range (current time to end of July same year)
function getDateRange() {
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endDate = new Date(now.getFullYear(), 6, 31, 23, 59, 59); // July 31st
    return { startDate, endDate };
}

// Format date for datetime-local input
function formatDateForInput(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupHamburgerMenu();
    setupNavigation();
    setupDateTimeInput();
    setupForm();
    setupUserForm();
    setupImagePreview();
    loadEvents();
    
    // Check if we should navigate to users management
    if (localStorage.getItem('goToUsers') === 'true') {
        localStorage.removeItem('goToUsers');
        document.getElementById('manageUsersBtn').click();
    }
});

function setupHamburgerMenu() {
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const mobileNav = document.getElementById('mobileNav');
    const navManageUsers = document.getElementById('navManageUsers');
    
    hamburgerBtn.addEventListener('click', () => {
        hamburgerBtn.classList.toggle('active');
        mobileNav.classList.toggle('active');
    });
    
    // Close menu when clicking a link
    document.querySelectorAll('.nav-mobile-link').forEach(link => {
        link.addEventListener('click', () => {
            hamburgerBtn.classList.remove('active');
            mobileNav.classList.remove('active');
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (event) => {
        const isClickInsideMenu = mobileNav.contains(event.target);
        const isClickOnHamburger = hamburgerBtn.contains(event.target);
        
        if (!isClickInsideMenu && !isClickOnHamburger && mobileNav.classList.contains('active')) {
            hamburgerBtn.classList.remove('active');
            mobileNav.classList.remove('active');
        }
    });
    
    // Navigate to manage users from mobile nav
    if (navManageUsers) {
        navManageUsers.addEventListener('click', (e) => {
            e.preventDefault();
            hamburgerBtn.classList.remove('active');
            mobileNav.classList.remove('active');
            document.getElementById('manageUsersBtn').click();
        });
    }
}

function setupNavigation() {
    const mainScreen = document.getElementById('adminMainScreen');
    const addEventScreen = document.getElementById('addEventScreen');
    const eventsListScreen = document.getElementById('eventsListScreen');
    const manageUsersScreen = document.getElementById('manageUsersScreen');
    const createUserScreen = document.getElementById('createUserScreen');
    const editUsersScreen = document.getElementById('editUsersScreen');
    
    const addEventBtn = document.getElementById('addEventBtn');
    const viewEventsBtn = document.getElementById('viewEventsBtn');
    const manageUsersBtn = document.getElementById('manageUsersBtn');
    const createUserBtn = document.getElementById('createUserBtn');
    const editUsersBtn = document.getElementById('editUsersBtn');
    
    const backBtn = document.getElementById('backBtn');
    const backFromEventsBtn = document.getElementById('backFromEventsBtn');
    const backFromUsersBtn = document.getElementById('backFromUsersBtn');
    const backFromCreateUserBtn = document.getElementById('backFromCreateUserBtn');
    const backFromEditUsersBtn = document.getElementById('backFromEditUsersBtn');
    
    function hideAllScreens() {
        mainScreen.style.display = 'none';
        addEventScreen.style.display = 'none';
        eventsListScreen.style.display = 'none';
        manageUsersScreen.style.display = 'none';
        createUserScreen.style.display = 'none';
        editUsersScreen.style.display = 'none';
    }
    
    function showMainScreen() {
        hideAllScreens();
        mainScreen.style.display = 'block';
    }
    
    function showManageUsersScreen() {
        hideAllScreens();
        manageUsersScreen.style.display = 'block';
    }
    
    addEventBtn.addEventListener('click', () => {
        hideAllScreens();
        addEventScreen.style.display = 'block';
    });
    
    viewEventsBtn.addEventListener('click', () => {
        hideAllScreens();
        eventsListScreen.style.display = 'block';
        loadEvents();
    });
    
    manageUsersBtn.addEventListener('click', () => {
        hideAllScreens();
        manageUsersScreen.style.display = 'block';
    });
    
    createUserBtn.addEventListener('click', () => {
        hideAllScreens();
        createUserScreen.style.display = 'block';
    });
    
    editUsersBtn.addEventListener('click', () => {
        hideAllScreens();
        editUsersScreen.style.display = 'block';
        loadUsers();
    });
    
    backBtn.addEventListener('click', showMainScreen);
    backFromEventsBtn.addEventListener('click', showMainScreen);
    backFromUsersBtn.addEventListener('click', showMainScreen);
    backFromCreateUserBtn.addEventListener('click', showManageUsersScreen);
    backFromEditUsersBtn.addEventListener('click', showManageUsersScreen);
}

function setupDateTimeInput() {
    const dateTimeInput = document.getElementById('dateTime');
    const { startDate, endDate } = getDateRange();
    
    // Set min and max for the datetime input
    dateTimeInput.min = formatDateForInput(startDate);
    dateTimeInput.max = formatDateForInput(endDate);
    
    // Set default value to now
    dateTimeInput.value = formatDateForInput(new Date());
}

function setupForm() {
    const form = document.getElementById('eventForm');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(form);
        
        // Validate date is within range
        const selectedDate = new Date(formData.get('dateTime'));
        const { startDate, endDate } = getDateRange();
        
        if (selectedDate < startDate || selectedDate > endDate) {
            showMessage('Event date must be between now and July 31st of this year.', 'error');
            return;
        }
        
        try {
            const response = await fetch('/api/events', {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            
            if (result.success) {
                showMessage('Event created successfully!', 'success');
                form.reset();
                setupDateTimeInput();
                document.getElementById('imagePreview').innerHTML = '';
                loadEvents();
            } else {
                showMessage('Error creating event.', 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showMessage('Error creating event.', 'error');
        }
    });
}

function setupImagePreview() {
    const imageInput = document.getElementById('image');
    const preview = document.getElementById('imagePreview');
    
    imageInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
            };
            reader.readAsDataURL(file);
        } else {
            preview.innerHTML = '';
        }
    });
    
    // User profile image preview
    const userImageInput = document.getElementById('userImage');
    const userImagePreview = document.getElementById('userImagePreview');
    
    if (userImageInput && userImagePreview) {
        userImageInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    userImagePreview.innerHTML = `<img src="${e.target.result}" alt="Preview" style="border-radius: 50%;">`;
                };
                reader.readAsDataURL(file);
            } else {
                userImagePreview.innerHTML = '';
            }
        });
    }
}

function showMessage(text, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
    
    setTimeout(() => {
        messageDiv.className = 'message';
    }, 3000);
}

async function loadEvents() {
    try {
        const response = await fetch('/api/events');
        const events = await response.json();
        renderEventsList(events);
    } catch (error) {
        console.error('Error loading events:', error);
    }
}

function renderEventsList(events) {
    const container = document.getElementById('eventsListMain');
    
    if (!container) return;
    
    if (events.length === 0) {
        container.innerHTML = '<p style="color: #666;">אין אירועים עדיין.</p>';
        return;
    }
    
    // Sort events by date/time
    events.sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
    
    container.innerHTML = events.map(event => {
        const eventDate = new Date(event.dateTime);
        const dateStr = eventDate.toLocaleDateString();
        const timeStr = eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        return `
            <div class="event-card">
                ${event.image 
                    ? `<img src="${event.image}" alt="${event.title}" class="event-card-image">`
                    : '<div class="event-card-image placeholder">📅</div>'
                }
                <div class="event-card-info">
                    <h4>${escapeHtml(event.title)}</h4>
                    <p><strong> :למי המשימה מיועדת</strong> ${escapeHtml(event.owner)}</p>
                    <p><strong>Date:</strong> ${dateStr} at ${timeStr}</p>
                    ${event.notes ? `<p><strong>Notes:</strong> ${escapeHtml(event.notes)}</p>` : ''}
                </div>
                <button class="delete-btn" onclick="deleteEvent('${event.id}')">Delete</button>
            </div>
        `;
    }).join('');
}

async function deleteEvent(id) {
    if (!confirm('Are you sure you want to delete this event?')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/events/${id}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (result.success) {
            showMessage('Event deleted successfully!', 'success');
            loadEvents();
        } else {
            showMessage('Error deleting event.', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showMessage('Error deleting event.', 'error');
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============ USERS FUNCTIONS ============

function setupUserForm() {
    const form = document.getElementById('userForm');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(form);
        
        try {
            const response = await fetch('/api/users', {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            
            if (result.success) {
                showUserMessage('המשתמש נוצר בהצלחה!', 'success');
                form.reset();
                document.getElementById('userImagePreview').innerHTML = '';
            } else {
                showUserMessage('שגיאה ביצירת משתמש.', 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showUserMessage('שגיאה ביצירת משתמש.', 'error');
        }
    });
}

function showUserMessage(text, type) {
    const messageDiv = document.getElementById('userMessage');
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
    
    setTimeout(() => {
        messageDiv.className = 'message';
    }, 3000);
}

async function loadUsers() {
    try {
        const response = await fetch('/api/users');
        const users = await response.json();
        renderUsersList(users);
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

function renderUsersList(users) {
    const container = document.getElementById('usersListMain');
    
    if (!container) return;
    
    if (users.length === 0) {
        container.innerHTML = '<p style="color: #666; text-align: center;">אין משתמשים במערכת</p>';
        return;
    }
    
    const paletteNames = {
        'blue': 'כחול',
        'purple': 'סגול',
        'pink': 'ורוד',
        'green': 'ירוק',
        'purple-pink': 'סגול-ורוד'
    };
    
    const roleNames = {
        'user': 'משתמש',
        'admin': 'מנהל'
    };
    
    container.innerHTML = users.map(user => `
        <div class="user-card" data-id="${user.id}">
            <div class="user-card-image">
                ${user.image 
                    ? `<img src="${user.image}" alt="${escapeHtml(user.name)}">`
                    : '<span class="user-placeholder">👤</span>'
                }
            </div>
            <div class="user-card-info">
                <h4>${escapeHtml(user.name)}</h4>
                <p><strong>אימייל:</strong> ${escapeHtml(user.email)}</p>
                <p><strong>תפקיד:</strong> ${roleNames[user.role] || user.role}</p>
                <p><strong>פלטה:</strong> <span class="palette-badge palette-${user.colorPalette}">${paletteNames[user.colorPalette] || user.colorPalette}</span></p>
            </div>
            <div class="user-card-actions">
                <button class="edit-btn" onclick="editUser('${user.id}')">✏️ עריכה</button>
                <button class="delete-btn" onclick="deleteUser('${user.id}')">🗑️ מחיקה</button>
            </div>
        </div>
    `).join('');
}

async function deleteUser(id) {
    if (!confirm('האם אתה בטוח שברצונך למחוק משתמש זה?')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/users/${id}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (result.success) {
            loadUsers();
        } else {
            alert('שגיאה במחיקת המשתמש');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('שגיאה במחיקת המשתמש');
    }
}

function editUser(id) {
    // Get user data and show edit modal
    fetch(`/api/users`)
        .then(res => res.json())
        .then(users => {
            const user = users.find(u => u.id === id);
            if (user) {
                showEditUserModal(user);
            }
        });
}

function showEditUserModal(user) {
    // Create modal HTML
    const modalHtml = `
        <div id="editUserModal" class="modal-overlay">
            <div class="modal-content">
                <h3>עריכת משתמש</h3>
                <form id="editUserForm" class="event-form">
                    <input type="hidden" id="editUserId" value="${user.id}">
                    <div class="form-group">
                        <label for="editUserName">שם משתמש *</label>
                        <input type="text" id="editUserName" name="userName" required value="${escapeHtml(user.name)}">
                    </div>
                    <div class="form-group">
                        <label for="editUserEmail">אימייל *</label>
                        <input type="email" id="editUserEmail" name="userEmail" required value="${escapeHtml(user.email)}">
                    </div>
                    <div class="form-group">
                        <label for="editUserRole">תפקיד</label>
                        <select id="editUserRole" name="userRole">
                            <option value="user" ${user.role === 'user' ? 'selected' : ''}>משתמש</option>
                            <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>מנהל</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="editUserImage">תמונת פרופיל חדשה</label>
                        <input type="file" id="editUserImage" name="userImage" accept="image/*">
                        ${user.image ? `<div class="current-image"><img src="${user.image}" alt="Current" style="width: 60px; height: 60px; border-radius: 50%; margin-top: 10px;"></div>` : ''}
                    </div>
                    <div class="form-group">
                        <label>פלטת צבעים</label>
                        <div class="color-palette-options">
                            <label class="palette-option">
                                <input type="radio" name="colorPalette" value="blue" ${user.colorPalette === 'blue' ? 'checked' : ''}>
                                <span class="palette-preview palette-blue"></span>
                                <span class="palette-name">כחול</span>
                            </label>
                            <label class="palette-option">
                                <input type="radio" name="colorPalette" value="purple" ${user.colorPalette === 'purple' ? 'checked' : ''}>
                                <span class="palette-preview palette-purple"></span>
                                <span class="palette-name">סגול</span>
                            </label>
                            <label class="palette-option">
                                <input type="radio" name="colorPalette" value="pink" ${user.colorPalette === 'pink' ? 'checked' : ''}>
                                <span class="palette-preview palette-pink"></span>
                                <span class="palette-name">ורוד</span>
                            </label>
                            <label class="palette-option">
                                <input type="radio" name="colorPalette" value="green" ${user.colorPalette === 'green' ? 'checked' : ''}>
                                <span class="palette-preview palette-green"></span>
                                <span class="palette-name">ירוק</span>
                            </label>
                            <label class="palette-option">
                                <input type="radio" name="colorPalette" value="purple-pink" ${user.colorPalette === 'purple-pink' ? 'checked' : ''}>
                                <span class="palette-preview palette-purple-pink"></span>
                                <span class="palette-name">סגול-ורוד</span>
                            </label>
                        </div>
                    </div>
                    <div class="modal-buttons">
                        <button type="submit" class="submit-btn">שמור שינויים</button>
                        <button type="button" class="cancel-btn" onclick="closeEditUserModal()">ביטול</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    
    // Add modal to page
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // Setup form submit
    document.getElementById('editUserForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveUserEdit();
    });
}

function closeEditUserModal() {
    const modal = document.getElementById('editUserModal');
    if (modal) {
        modal.remove();
    }
}

async function saveUserEdit() {
    const id = document.getElementById('editUserId').value;
    const formData = new FormData();
    
    formData.append('userName', document.getElementById('editUserName').value);
    formData.append('userEmail', document.getElementById('editUserEmail').value);
    formData.append('userRole', document.getElementById('editUserRole').value);
    formData.append('colorPalette', document.querySelector('input[name="colorPalette"]:checked').value);
    
    const imageInput = document.getElementById('editUserImage');
    if (imageInput.files[0]) {
        formData.append('userImage', imageInput.files[0]);
    }
    
    try {
        const response = await fetch(`/api/users/${id}`, {
            method: 'PUT',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            closeEditUserModal();
            loadUsers();
        } else {
            alert('שגיאה בעדכון המשתמש');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('שגיאה בעדכון המשתמש');
    }
}
