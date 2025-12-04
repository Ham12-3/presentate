// Persistent JSON file storage for MVP (replace with database later)

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface UserData {
  id: string;
  email: string;
  password: string;
  name: string;
  createdAt: string;
}

const USERS_FILE = path.join(__dirname, '../../data/users.json');

// Ensure data directory exists
const dataDir = path.dirname(USERS_FILE);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Load users from file
function loadUsers(): UserData[] {
  try {
    if (fs.existsSync(USERS_FILE)) {
      const data = fs.readFileSync(USERS_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading users:', error);
  }
  return [];
}

// Save users to file
function saveUsers(users: UserData[]): void {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
  } catch (error) {
    console.error('Error saving users:', error);
  }
}

let users: UserData[] = loadUsers();

// Save users on process exit
process.on('beforeExit', () => {
  saveUsers(users);
});

export const User = {
  async findByEmail(email: string): Promise<UserData | undefined> {
    return users.find(u => u.email.toLowerCase() === email.toLowerCase());
  },
  
  async findById(id: string): Promise<UserData | undefined> {
    return users.find(u => u.id === id);
  },
  
  async create(userData: Omit<UserData, 'id' | 'createdAt'>): Promise<UserData> {
    const user: UserData = {
      id: Date.now().toString(),
      ...userData,
      createdAt: new Date().toISOString()
    };
    users.push(user);
    saveUsers(users); // Persist to file
    return user;
  }
};

