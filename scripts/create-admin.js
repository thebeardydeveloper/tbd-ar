const { createHash, randomUUID } = require('crypto');
const path = require('path');
const fs = require('fs');

// Simple script to create an admin user
const username = process.argv[2] || 'admin';
const password = process.argv[3] || 'admin123';

const hashedPassword = createHash('sha256').update(password).digest('hex');
const userId = randomUUID();
const now = new Date().toISOString();

const dataDir = path.join(__dirname, '..', 'data');
const jsonFile = path.join(dataDir, 'app.json');

// Ensure data directory exists
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Read existing data
let data;
try {
  const raw = fs.readFileSync(jsonFile, 'utf8');
  data = JSON.parse(raw);
} catch {
  data = { posts: [], comments: [], users: [] };
}

// Check if user already exists
const existingUser = data.users?.find(u => u.username === username);
if (existingUser) {
  console.log(`User '${username}' already exists!`);
  process.exit(1);
}

// Add users array if it doesn't exist
if (!data.users) {
  data.users = [];
}

// Add the user
data.users.push({
  id: userId,
  username,
  password: hashedPassword,
  createdAt: now
});

// Write back to file
fs.writeFileSync(jsonFile, JSON.stringify(data, null, 2));

console.log(`Admin user created successfully!`);
console.log(`Username: ${username}`);
console.log(`Password: ${password}`);
console.log(`You can now login at /admin/login`);