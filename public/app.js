// Convert number to Hebrew letters (Gematria)
function numberToHebrewLetters(num) {
    const ones = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
    const tens = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'];
    
    if (num === 15) return 'ט"ו';
    if (num === 16) return 'ט"ז';
    
    let result = '';
    
    if (num >= 10) {
        result += tens[Math.floor(num / 10)];
        num = num % 10;
    }
    
    if (num > 0) {
        result += ones[num];
    }
    
    // Add gershayim (") before last letter for multi-letter numbers
    if (result.length > 1) {
        result = result.slice(0, -1) + '"' + result.slice(-1);
    } else if (result.length === 1) {
        result += "'";
    }
    
    return result;
}

// Hebrew date conversion
function getHebrewDate(date) {
    // Get Hebrew month name
    const monthFormatter = new Intl.DateTimeFormat('he-IL-u-ca-hebrew', {
        month: 'long'
    });
    const hebrewMonth = monthFormatter.format(date);
    
    // Get Hebrew day number
    const dayFormatter = new Intl.DateTimeFormat('he-IL-u-ca-hebrew', {
        day: 'numeric'
    });
    const hebrewDayNum = parseInt(dayFormatter.format(date));
    
    // Convert to Hebrew letters
    const hebrewDay = numberToHebrewLetters(hebrewDayNum);
    
    return `${hebrewDay} ${hebrewMonth}`;
}

// Owner colors for different event owners
const ownerColors = [
    { bg: '#e3f2fd', color: '#1565c0', textColor: '#1565c0' },  // Blue
    { bg: '#fce4ec', color: '#c62828', textColor: '#c62828' },  // Red
    { bg: '#e8f5e9', color: '#2e7d32', textColor: '#2e7d32' },  // Green
    { bg: '#fff3e0', color: '#ef6c00', textColor: '#ef6c00' },  // Orange
    { bg: '#f3e5f5', color: '#7b1fa2', textColor: '#7b1fa2' },  // Purple
    { bg: '#e0f7fa', color: '#00838f', textColor: '#00838f' },  // Cyan
    { bg: '#fff8e1', color: '#f9a825', textColor: '#f9a825' },  // Yellow
    { bg: '#fbe9e7', color: '#d84315', textColor: '#d84315' },  // Deep Orange
    { bg: '#e8eaf6', color: '#3949ab', textColor: '#3949ab' },  // Indigo
    { bg: '#f1f8e9', color: '#558b2f', textColor: '#558b2f' },  // Light Green
];

const userPalettes = {
    'blue': { bg: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)', color: 'white', textColor: '#1e3c72' },
    'purple': { bg: 'linear-gradient(135deg, #5b247a 0%, #8b5cf6 100%)', color: 'white', textColor: '#5b247a' },
    'green': { bg: 'linear-gradient(135deg, #134e5e 0%, #71b280 100%)', color: 'white', textColor: '#134e5e' },
    'pink': { bg: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 99%, #fecfef 100%)', color: '#333', textColor: '#d81b60' },
    'purple-pink': { bg: 'linear-gradient(135deg, #8e44ad 0%, #e91e63 100%)', color: 'white', textColor: '#8e44ad' },
    // Fallback for long string if still present
    'bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-500': { bg: 'linear-gradient(135deg, #8e44ad 0%, #e91e63 100%)', color: 'white', textColor: '#8e44ad' }
};

let currentDate = new Date();
let events = [];
let users = [];
let ownerColorMap = {};

// Get allowed date range (current time to end of July same year)
function getDateRange() {
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endDate = new Date(now.getFullYear(), 6, 31, 23, 59, 59); // July 31st
    return { startDate, endDate };
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    setupEventListeners();
});

function setupEventListeners() {
    document.getElementById('prevMonth').addEventListener('click', () => {
        navigateMonth(-1);
    });

    document.getElementById('nextMonth').addEventListener('click', () => {
        navigateMonth(1);
    });

    // Modal close
    document.querySelector('.close-btn').addEventListener('click', closeModal);
    document.getElementById('eventModal').addEventListener('click', (e) => {
        if (e.target.id === 'eventModal') {
            closeModal();
        }
    });
}

function navigateMonth(direction) {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + direction, 1);
    const { startDate, endDate } = getDateRange();
    
    // Check if the new month is within the allowed range
    const newMonthStart = new Date(newDate.getFullYear(), newDate.getMonth(), 1);
    const newMonthEnd = new Date(newDate.getFullYear(), newDate.getMonth() + 1, 0);
    
    if (newMonthEnd >= startDate && newMonthStart <= endDate) {
        currentDate = newDate;
        renderCalendar();
    }
}

async function loadData() {
    try {
        const [eventsResponse, usersResponse] = await Promise.all([
            fetch('/api/events'),
            fetch('/api/users')
        ]);
        
        events = await eventsResponse.json();
        users = await usersResponse.json();
        
        buildOwnerColorMap();
        renderCalendar();
        renderOwnerLegend();
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

function buildOwnerColorMap() {
    const owners = [...new Set(events.map(e => e.owner))];
    ownerColorMap = {};
    owners.forEach((owner, index) => {
        const user = users.find(u => u.name === owner);
        if (user && user.colorPalette && userPalettes[user.colorPalette]) {
             ownerColorMap[owner] = userPalettes[user.colorPalette];
        } else {
             ownerColorMap[owner] = ownerColors[index % ownerColors.length];
        }
    });
}

function renderOwnerLegend() {
    const legendContainer = document.getElementById('ownerLegend');
    const owners = Object.keys(ownerColorMap);
    
    if (owners.length === 0) {
        legendContainer.innerHTML = '<p style="color: #666;">No events yet</p>';
        return;
    }

    legendContainer.innerHTML = owners.map(owner => {
        const colors = ownerColorMap[owner];
        return `
            <div class="legend-item">
                <div class="legend-color" style="background: ${colors.bg}"></div>
                <span>${owner}</span>
            </div>
        `;
    }).join('');
}

function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    // Update header
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                        'July', 'August', 'September', 'October', 'November', 'December'];
    document.getElementById('currentMonth').textContent = `${monthNames[month]} ${year}`;
    
    // Update navigation buttons
    const { startDate, endDate } = getDateRange();
    const prevMonthEnd = new Date(year, month, 0);
    const nextMonthStart = new Date(year, month + 1, 1);
    
    document.getElementById('prevMonth').disabled = prevMonthEnd < startDate;
    document.getElementById('nextMonth').disabled = nextMonthStart > endDate;
    
    // Get first day of month and total days
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const calendarDays = document.getElementById('calendarDays');
    calendarDays.innerHTML = '';
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Add empty cells for days before the first day of month
    for (let i = 0; i < firstDay; i++) {
        const emptyDay = document.createElement('div');
        emptyDay.className = 'calendar-day empty';
        calendarDays.appendChild(emptyDay);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
        const dayDate = new Date(year, month, day);
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        
        // Check if date is within allowed range
        if (dayDate < startDate || dayDate > endDate) {
            dayElement.classList.add('outside-range');
        } else if (dayDate < today) {
            dayElement.classList.add('past');
        }
        
        if (dayDate.toDateString() === today.toDateString()) {
            dayElement.classList.add('today');
        }
        
        // Day number with Hebrew date
        const dayNumber = document.createElement('div');
        dayNumber.className = 'day-number';
        
        const gregorianSpan = document.createElement('span');
        gregorianSpan.className = 'gregorian-date';
        gregorianSpan.textContent = day;
        
        const hebrewSpan = document.createElement('span');
        hebrewSpan.className = 'hebrew-date';
        hebrewSpan.textContent = getHebrewDate(dayDate);
        
        dayNumber.appendChild(gregorianSpan);
        dayNumber.appendChild(hebrewSpan);
        dayElement.appendChild(dayNumber);
        
        // Events for this day
        const dayEvents = getEventsForDay(year, month, day);
        if (dayEvents.length > 0) {
            const eventsContainer = document.createElement('div');
            eventsContainer.className = 'day-events';
            
            dayEvents.forEach(event => {
                const eventItem = document.createElement('div');
                eventItem.className = 'event-item';
                
                const colors = ownerColorMap[event.owner] || { bg: '#e0e0e0', color: '#333' };
                eventItem.style.background = colors.bg;
                eventItem.style.color = colors.color;
                
                const eventTime = new Date(event.dateTime);
                const timeStr = eventTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                eventItem.textContent = `${timeStr} ${event.title}`;
                eventItem.title = `${event.title} - ${event.owner}`;
                
                eventItem.addEventListener('click', () => showEventModal(event));
                eventsContainer.appendChild(eventItem);
            });
            
            dayElement.appendChild(eventsContainer);
        }
        
        calendarDays.appendChild(dayElement);
    }
}

function getEventsForDay(year, month, day) {
    return events
        .filter(event => {
            const eventDate = new Date(event.dateTime);
            return eventDate.getFullYear() === year &&
                   eventDate.getMonth() === month &&
                   eventDate.getDate() === day;
        })
        .sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime)); // Order by time
}

function showEventModal(event) {
    const modal = document.getElementById('eventModal');
    const eventDate = new Date(event.dateTime);
    
    document.getElementById('modalTitle').textContent = event.title;
    document.getElementById('modalOwner').textContent = event.owner;
    document.getElementById('modalOwner').style.color = ownerColorMap[event.owner]?.textColor || ownerColorMap[event.owner]?.color || '#333';
    document.getElementById('modalTime').textContent = eventDate.toLocaleString();
    document.getElementById('modalNotes').textContent = event.notes || 'No notes';
    
    const imageContainer = document.getElementById('modalImage');
    if (event.image) {
        imageContainer.innerHTML = `<img src="${event.image}" alt="${event.title}">`;
    } else {
        imageContainer.innerHTML = '';
    }
    
    modal.classList.add('show');
}

function closeModal() {
    document.getElementById('eventModal').classList.remove('show');
}
