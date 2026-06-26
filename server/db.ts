import fs from 'fs';
import path from 'path';
import { Complaint, UserProfile } from '../src/types';

const DB_FILE = path.join(process.cwd(), 'db.json');

interface DatabaseSchema {
  complaints: Complaint[];
  users: Record<string, UserProfile>;
}

// Initial seed data to make the app look lively immediately
const SEED_DATA: DatabaseSchema = {
  complaints: [
    {
      id: 'comp-001',
      title: 'Major Potholes near Panch Batti, MI Road',
      description: 'Several deep potholes have formed on MI Road near the Panch Batti intersection. It is causing severe traffic bottlenecks, especially during peak hours. Some bikers have slipped due to loose gravel.',
      category: 'Roads & Sidewalks',
      imageUrl: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=600',
      latitude: 26.9152,
      longitude: 75.8115,
      address: 'Panch Batti, M.I. Road, Jaipur, Rajasthan 302001',
      reportedBy: 'Aarav Sharma',
      reportedByEmail: 'aarav@example.com',
      reportedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
      status: 'In Progress',
      priorityScore: 84,
      duplicateCount: 3,
      duplicateOf: null,
      severity: 'High',
      urgencyScore: 8,
      department: 'Jaipur Development Authority (JDA)',
      recommendedAction: 'Apply immediate cold mix asphalt patch and schedule full resurfacing for this block.',
      estimatedResolutionTime: '2 days',
      upvotes: ['priya@example.com', 'amit@example.com', 'neha@example.com'],
      verificationsCount: 3,
      history: [
        {
          status: 'Reported',
          updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          updatedBy: 'Aarav Sharma',
          notes: 'Initial citizen report.'
        },
        {
          status: 'Verified',
          updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
          updatedBy: 'AI Duplicate Agent',
          notes: 'Verified by system. Merged 2 duplicate reports from nearby locations. Priority boosted.'
        },
        {
          status: 'In Progress',
          updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          updatedBy: 'Admin - Municipal Roads Team',
          notes: 'Work order #9928 dispatched to field repair crew.'
        }
      ]
    },
    {
      id: 'comp-002',
      title: 'Non-functional Streetlights on Janpath, C-Scheme',
      description: 'The streetlights along Janpath near the Udai Path crossing have been non-functional for over a week. The dark stretch is highly unsafe for pedestrians and residents walking at night.',
      category: 'Public Utilities',
      imageUrl: 'https://images.unsplash.com/photo-1509024644558-2f56ce76c490?auto=format&fit=crop&q=80&w=600',
      latitude: 26.9076,
      longitude: 75.8034,
      address: 'Janpath, C-Scheme, Jaipur, Rajasthan 302005',
      reportedBy: 'Priya Patel',
      reportedByEmail: 'priya@example.com',
      reportedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
      status: 'Verified',
      priorityScore: 65,
      duplicateCount: 1,
      duplicateOf: null,
      severity: 'Medium',
      urgencyScore: 6,
      department: 'Jaipur Nagar Nigam (JNN)',
      recommendedAction: 'Replace standard high-pressure sodium bulb with new energy-efficient LED fixture.',
      estimatedResolutionTime: '5 days',
      upvotes: ['aarav@example.com'],
      verificationsCount: 1,
      history: [
        {
          status: 'Reported',
          updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          updatedBy: 'Priya Patel',
          notes: 'Initial citizen report.'
        },
        {
          status: 'Verified',
          updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          updatedBy: 'Admin - Dispatcher',
          notes: 'AI severity and department assessment verified by dispatcher.'
        }
      ]
    },
    {
      id: 'comp-003',
      title: 'Water Pipeline Leakage near GT Mall, Malviya Nagar',
      description: 'Main supply water pipeline has burst on the service road near Gaurav Tower (GT). Thousands of liters of drinking water are being wasted and water pressure in the block is extremely low.',
      category: 'Water & Sanitation',
      imageUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600',
      latitude: 26.8532,
      longitude: 75.8045,
      address: 'Gaurav Tower Marg, Malviya Nagar, Jaipur, Rajasthan 302017',
      reportedBy: 'Amit Verma',
      reportedByEmail: 'amit@example.com',
      reportedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // 12 hours ago
      status: 'Reported',
      priorityScore: 95,
      duplicateCount: 1,
      duplicateOf: null,
      severity: 'Critical',
      urgencyScore: 10,
      department: 'Public Health Engineering Department (PHED)',
      recommendedAction: 'Urgent main valve isolation, excavation, and section pipe replacement to stem massive water loss.',
      estimatedResolutionTime: '12 hours',
      upvotes: ['neha@example.com', 'aarav@example.com'],
      verificationsCount: 2,
      history: [
        {
          status: 'Reported',
          updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
          updatedBy: 'Amit Verma',
          notes: 'Burst pipe reported with high flow. Flooding risk.'
        }
      ]
    },
    {
      id: 'comp-004',
      title: 'Accumulated Garbage Pile near Hawa Mahal Entrance',
      description: 'A large pile of tourist waste and plastic bags has accumulated near the main bazaar road close to Hawa Mahal entrance. It is creating a bad smell and ruining the aesthetic of this heritage site.',
      category: 'Garbage & Sanitation',
      imageUrl: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=600',
      latitude: 26.9239,
      longitude: 75.8267,
      address: 'Hawa Mahal Road, Badi Choupad, Pink City, Jaipur, Rajasthan 302002',
      reportedBy: 'Neha Gupta',
      reportedByEmail: 'neha@example.com',
      reportedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(), // 8 days ago
      status: 'Resolved',
      priorityScore: 70,
      duplicateCount: 1,
      duplicateOf: null,
      severity: 'Medium',
      urgencyScore: 5,
      department: 'Jaipur Nagar Nigam (Heritage)',
      recommendedAction: 'Dispatch bulky trash truck for clearance, sweep alleyway, and post illegal dumping fine warnings.',
      estimatedResolutionTime: '3 days',
      upvotes: ['priya@example.com', 'amit@example.com'],
      verificationsCount: 2,
      history: [
        {
          status: 'Reported',
          updatedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
          updatedBy: 'Neha Gupta',
          notes: 'Reported bulk pile dumping.'
        },
        {
          status: 'Verified',
          updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          updatedBy: 'Admin',
          notes: 'Cleared for pickup.'
        },
        {
          status: 'In Progress',
          updatedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
          updatedBy: 'Sanitation Crew #12',
          notes: 'Truck dispatched and waste removal in progress.'
        },
        {
          status: 'Resolved',
          updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          updatedBy: 'Sanitation Crew #12',
          notes: 'Alleyway completely cleared and sanitized. Pictures uploaded of resolved site.'
        }
      ]
    }
  ],
  users: {
    'aarav@example.com': {
      email: 'aarav@example.com',
      name: 'Aarav Sharma',
      points: 250,
      badges: ['First Responder', 'Pothole Patrol', 'Community Sentinel'],
      level: 3
    },
    'priya@example.com': {
      email: 'priya@example.com',
      name: 'Priya Patel',
      points: 180,
      badges: ['First Responder', 'Eco Guardian'],
      level: 2
    },
    'amit@example.com': {
      email: 'amit@example.com',
      name: 'Amit Verma',
      points: 120,
      badges: ['Utility Watchdog'],
      level: 1
    },
    'neha@example.com': {
      email: 'neha@example.com',
      name: 'Neha Gupta',
      points: 340,
      badges: ['First Responder', 'Eco Guardian', 'Silver Civic Hero'],
      level: 4
    }
  }
};

// Helper to load or write database
function initDatabase(): DatabaseSchema {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(SEED_DATA, null, 2), 'utf-8');
      return SEED_DATA;
    }
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    console.error('Error reading/initializing database file:', error);
    return SEED_DATA;
  }
}

let db = initDatabase();

function saveDatabase(): void {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing database file:', error);
  }
}

export const dbService = {
  getComplaints(): Complaint[] {
    return db.complaints;
  },

  getComplaintById(id: string): Complaint | undefined {
    return db.complaints.find((c) => c.id === id);
  },

  createComplaint(complaint: Complaint): Complaint {
    db.complaints.push(complaint);
    saveDatabase();
    return complaint;
  },

  updateComplaint(id: string, updates: Partial<Complaint>): Complaint | null {
    const index = db.complaints.findIndex((c) => c.id === id);
    if (index === -1) return null;
    db.complaints[index] = { ...db.complaints[index], ...updates };
    saveDatabase();
    return db.complaints[index];
  },

  getUserProfile(email: string, name: string = 'New Citizen'): UserProfile {
    if (!db.users[email]) {
      db.users[email] = {
        email,
        name,
        points: 0,
        badges: [],
        level: 1
      };
      saveDatabase();
    }
    return db.users[email];
  },

  addPoints(email: string, name: string, points: number): UserProfile {
    const profile = this.getUserProfile(email, name);
    profile.points += points;
    
    // Check level up (every 100 points = 1 level)
    profile.level = Math.max(1, Math.floor(profile.points / 100) + 1);

    // Update badges automatically based on points
    const currentBadges = new Set(profile.badges);
    if (profile.points >= 50 && !currentBadges.has('First Responder')) {
      profile.badges.push('First Responder');
    }
    if (profile.points >= 150 && !currentBadges.has('Community Sentinel')) {
      profile.badges.push('Community Sentinel');
    }
    if (profile.points >= 300 && !currentBadges.has('Silver Civic Hero')) {
      profile.badges.push('Silver Civic Hero');
    }
    if (profile.points >= 500 && !currentBadges.has('Gold Civic Hero')) {
      profile.badges.push('Gold Civic Hero');
    }

    db.users[email] = profile;
    saveDatabase();
    return profile;
  },

  getLeaderboard() {
    return Object.values(db.users)
      .sort((a, b) => b.points - a.points)
      .map((u) => ({
        email: u.email,
        name: u.name,
        points: u.points,
        level: u.level,
        badgesCount: u.badges.length
      }));
  }
};
