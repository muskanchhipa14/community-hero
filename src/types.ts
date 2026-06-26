export interface StatusHistoryEntry {
  status: 'Reported' | 'Verified' | 'In Progress' | 'Resolved';
  updatedAt: string;
  updatedBy: string;
  notes?: string;
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: string;
  imageUrl?: string;
  latitude: number;
  longitude: number;
  address: string;
  reportedBy: string;
  reportedByEmail: string;
  reportedAt: string;
  status: 'Reported' | 'Verified' | 'In Progress' | 'Resolved';
  priorityScore: number; // 1-100
  duplicateCount: number;
  duplicateOf: string | null; // ID of parent complaint if it is a duplicate
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  urgencyScore: number; // 1-10
  department: string;
  recommendedAction: string;
  estimatedResolutionTime: string;
  upvotes: string[]; // List of user emails who upvoted / confirmed
  verificationsCount: number;
  history: StatusHistoryEntry[];
}

export interface UserProfile {
  email: string;
  name: string;
  points: number;
  badges: string[];
  level: number;
}

export interface LeaderboardEntry {
  email: string;
  name: string;
  points: number;
  level: number;
  badgesCount: number;
}
