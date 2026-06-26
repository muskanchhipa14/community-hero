import { Complaint, UserProfile, LeaderboardEntry } from '../types';

export interface ReportComplaintInput {
  title: string;
  description: string;
  category: string;
  latitude: number;
  longitude: number;
  address: string;
  reportedBy: string;
  reportedByEmail: string;
  image?: string | null; // Base64 or Firebase Storage URL
}

export interface ReportComplaintResult {
  merged: boolean;
  complaint: Complaint;
  message: string;
  userProfile: UserProfile;
}

export interface DashboardStats {
  total: number;
  resolved: number;
  pending: number;
  verified: number;
  inProgress: number;
  reportedOnly: number;
  categoryStats: { name: string; value: number }[];
  severityStats: { name: string; value: number }[];
}

export const apiService = {
  // 1. Get all complaints
  async getComplaints(): Promise<Complaint[]> {
    const res = await fetch('/api/complaints');
    if (!res.ok) throw new Error('Failed to retrieve complaints');
    return res.json();
  },

  // 2. Get a single complaint
  async getComplaintById(id: string): Promise<Complaint> {
    const res = await fetch(`/api/complaints/${id}`);
    if (!res.ok) throw new Error('Complaint not found');
    return res.json();
  },

  // 3. Citizen Report Issue (New Complaint)
  async reportComplaint(input: ReportComplaintInput): Promise<ReportComplaintResult> {
    const res = await fetch('/api/complaints', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Failed to submit community report');
    }
    return res.json();
  },

  // 4. Upvote / Confirm an issue
  async upvoteComplaint(id: string, userEmail: string, userName?: string): Promise<{ complaint: Complaint; userProfile: UserProfile }> {
    const res = await fetch(`/api/complaints/${id}/upvote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userEmail, userName }),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Failed to upvote complaint');
    }
    return res.json();
  },

  // 5. Citizen Physical Verification
  async verifyComplaint(id: string, userEmail: string, userName: string, notes: string): Promise<{ complaint: Complaint; userProfile: UserProfile }> {
    const res = await fetch(`/api/complaints/${id}/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userEmail, userName, notes }),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Failed to submit physical verification');
    }
    return res.json();
  },

  // 6. Admin Update Status
  async updateComplaintStatus(id: string, status: string, adminName: string, notes?: string): Promise<Complaint> {
    const res = await fetch(`/api/complaints/${id}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, adminName, notes }),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Failed to update complaint status');
    }
    return res.json();
  },

  // 7. Get Leaderboard
  async getLeaderboard(): Promise<LeaderboardEntry[]> {
    const res = await fetch('/api/leaderboard');
    if (!res.ok) throw new Error('Failed to retrieve leaderboard');
    return res.json();
  },

  // 8. Get User Profile
  async getUserProfile(email: string, name?: string): Promise<UserProfile> {
    const nameParam = name ? `?name=${encodeURIComponent(name)}` : '';
    const res = await fetch(`/api/users/${email}${nameParam}`);
    if (!res.ok) throw new Error('Failed to retrieve user profile');
    return res.json();
  },

  // 9. Get Stats
  async getStats(): Promise<DashboardStats> {
    const res = await fetch('/api/stats');
    if (!res.ok) throw new Error('Failed to retrieve impact stats');
    return res.json();
  }
};
