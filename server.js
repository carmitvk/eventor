const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for image uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Data file path
const dataFile = path.join(__dirname, 'data', 'events.json');
const usersFile = path.join(__dirname, 'data', 'users.json');

// Ensure data directory and file exist
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}
if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, JSON.stringify([]));
}
if (!fs.existsSync(usersFile)) {
    fs.writeFileSync(usersFile, JSON.stringify([]));
}

// Helper functions
function readEvents() {
    const data = fs.readFileSync(dataFile, 'utf8');
    return JSON.parse(data);
}

function writeEvents(events) {
    fs.writeFileSync(dataFile, JSON.stringify(events, null, 2));
}

function readUsers() {
    const data = fs.readFileSync(usersFile, 'utf8');
    return JSON.parse(data);
}

function writeUsers(users) {
    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
}

// API Routes

// Get all events
app.get('/api/events', (req, res) => {
    const events = readEvents();
    res.json(events);
});

// Get events for a specific month
app.get('/api/events/:year/:month', (req, res) => {
    const { year, month } = req.params;
    const events = readEvents();
    
    const filteredEvents = events.filter(event => {
        const eventDate = new Date(event.dateTime);
        return eventDate.getFullYear() === parseInt(year) && 
               eventDate.getMonth() === parseInt(month) - 1;
    });
    
    res.json(filteredEvents);
});

// Create new event
app.post('/api/events', upload.single('image'), (req, res) => {
    const { title, owner, dateTime, notes } = req.body;
    const events = readEvents();
    
    const newEvent = {
        id: Date.now().toString(),
        title,
        owner,
        dateTime,
        notes,
        image: req.file ? '/uploads/' + req.file.filename : null,
        createdAt: new Date().toISOString()
    };
    
    events.push(newEvent);
    writeEvents(events);
    
    res.json({ success: true, event: newEvent });
});

// Delete event
app.delete('/api/events/:id', (req, res) => {
    const { id } = req.params;
    let events = readEvents();
    
    const eventToDelete = events.find(e => e.id === id);
    if (eventToDelete && eventToDelete.image) {
        const imagePath = path.join(__dirname, 'public', eventToDelete.image);
        if (fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
        }
    }
    
    events = events.filter(e => e.id !== id);
    writeEvents(events);
    
    res.json({ success: true });
});

// ============ USERS API ============

// Get all users
app.get('/api/users', (req, res) => {
    const users = readUsers();
    res.json(users);
});

// Create new user
app.post('/api/users', upload.single('userImage'), (req, res) => {
    const { userName, userEmail, userRole, colorPalette } = req.body;
    const users = readUsers();
    
    const newUser = {
        id: Date.now().toString(),
        name: userName,
        email: userEmail,
        role: userRole || 'user',
        colorPalette: colorPalette || 'blue',
        image: req.file ? '/uploads/' + req.file.filename : null,
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    writeUsers(users);
    
    res.json({ success: true, user: newUser });
});

// Update user
app.put('/api/users/:id', upload.single('userImage'), (req, res) => {
    const { id } = req.params;
    const { userName, userEmail, userRole, colorPalette } = req.body;
    let users = readUsers();
    
    const userIndex = users.findIndex(u => u.id === id);
    if (userIndex === -1) {
        return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    // If new image uploaded, delete old one
    if (req.file && users[userIndex].image) {
        const oldImagePath = path.join(__dirname, 'public', users[userIndex].image);
        if (fs.existsSync(oldImagePath)) {
            fs.unlinkSync(oldImagePath);
        }
    }
    
    users[userIndex] = {
        ...users[userIndex],
        name: userName || users[userIndex].name,
        email: userEmail || users[userIndex].email,
        role: userRole || users[userIndex].role,
        colorPalette: colorPalette || users[userIndex].colorPalette,
        image: req.file ? '/uploads/' + req.file.filename : users[userIndex].image,
        updatedAt: new Date().toISOString()
    };
    
    writeUsers(users);
    res.json({ success: true, user: users[userIndex] });
});

// Delete user
app.delete('/api/users/:id', (req, res) => {
    const { id } = req.params;
    let users = readUsers();
    
    const userToDelete = users.find(u => u.id === id);
    if (userToDelete && userToDelete.image) {
        const imagePath = path.join(__dirname, 'public', userToDelete.image);
        if (fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
        }
    }
    
    users = users.filter(u => u.id !== id);
    writeUsers(users);
    
    res.json({ success: true });
});

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Serve the admin page
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Serve the login page
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
