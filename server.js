const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// ─── MIDDLEWARE ──────────────────────────────
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// ─── DATA FILE ────────────────────────────────
const DATA_FILE = path.join(__dirname, 'data.json');

// Default data structure (empty products, just default users)
function getDefaultData() {
    return {
        products: [],
        sales: [],
        nextId: 1,
        users: [
            { id: 1, username: 'admin', password: 'admin123', role: 'admin', rank: 1 },
            { id: 2, username: 'cashier', password: 'cash123', role: 'cashier', rank: 5 }
        ]
    };
}

// Read data from JSON file
function readData() {
    try {
        const raw = fs.readFileSync(DATA_FILE);
        const data = JSON.parse(raw);
        // Ensure all fields exist
        if (!data.products) data.products = [];
        if (!data.sales) data.sales = [];
        if (!data.nextId) data.nextId = 1;
        if (!data.users) data.users = getDefaultData().users;
        return data;
    } catch (_) {
        // File doesn't exist or is corrupted – create default
        const defaultData = getDefaultData();
        fs.writeFileSync(DATA_FILE, JSON.stringify(defaultData, null, 2));
        return defaultData;
    }
}

// Write data to JSON file
function writeData(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// ─── API ENDPOINTS ────────────────────────────

// GET – fetch all data
app.get('/api/data', (req, res) => {
    try {
        const data = readData();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: 'Failed to read data' });
    }
});

// POST – save all data
app.post('/api/data', (req, res) => {
    try {
        const newData = req.body;
        // Validate the structure
        if (!newData.products || !newData.sales || !newData.users) {
            return res.status(400).json({ error: 'Invalid data structure' });
        }
        writeData(newData);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Failed to save data' });
    }
});

// POST – user login
app.post('/api/login', (req, res) => {
    try {
        const { username, password } = req.body;
        const data = readData();
        const user = data.users.find(
            u => u.username === username && u.password === password
        );
        if (user) {
            // Don't send password back
            const { password, ...safeUser } = user;
            res.json({ success: true, user: safeUser });
        } else {
            res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Login failed' });
    }
});

// ─── START SERVER ──────────────────────────────
app.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ POS Backend running on http://localhost:${PORT}`);
    console.log(`📁 Data file: ${DATA_FILE}`);
    console.log(`🌐 Access from other devices: http://YOUR_IP:${PORT}`);
    console.log(`\n👤 Default users:`);
    console.log(`   Admin:    admin / admin123`);
    console.log(`   Cashier:  cashier / cash123`);
});