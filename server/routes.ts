import { Router, Request, Response } from 'express';
import { dbService } from './db';
import { analyzeIssueAgent, detectDuplicateAgent, calculatePriorityScore } from './agents';
import { Complaint, StatusHistoryEntry } from '../src/types';

export const apiRouter = Router();

// 1. Get all complaints
apiRouter.get('/complaints', (req: Request, res: Response) => {
  try {
    const complaints = dbService.getComplaints();
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve complaints' });
  }
});

// 2. Get single complaint
apiRouter.get('/complaints/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const complaint = dbService.getComplaintById(id);
    if (!complaint) {
      res.status(404).json({ error: 'Complaint not found' });
      return;
    }
    res.json(complaint);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve complaint' });
  }
});

// 3. Citizen Report Issue (New Complaint)
// Body: { title, description, category, latitude, longitude, address, reportedBy, reportedByEmail, image (base64 option) }
apiRouter.post('/complaints', async (req: Request, res: Response) => {
  const {
    title,
    description,
    category,
    latitude,
    longitude,
    address,
    reportedBy,
    reportedByEmail,
    image, // base64 encoded string, e.g. "data:image/jpeg;base64,..."
  } = req.body;

  if (!title || !description || !category || !latitude || !longitude || !address || !reportedBy || !reportedByEmail) {
    res.status(400).json({ error: 'Missing required fields' });
    return;
  }

  try {
    // Acknowledge the image if uploaded
    let base64Data: string | undefined;
    let mimeType: string = 'image/jpeg';
    if (image && image.includes('base64,')) {
      const parts = image.split('base64,');
      base64Data = parts[1];
      const match = parts[0].match(/data:(.*?);/);
      if (match) mimeType = match[1];
    }

    // Agent Step 1: AI analysis & inspection of the complaint
    console.log(`[AI Agent]: Analyzing report "${title}" via Gemini...`);
    const analysis = await analyzeIssueAgent(
      undefined, // url (unused)
      base64Data,
      mimeType,
      `${title}. Detailed description: ${description}`,
      category
    );

    const allComplaints = dbService.getComplaints();
    const newLat = parseFloat(latitude);
    const newLng = parseFloat(longitude);

    const newComplaintDraft = {
      title,
      description,
      latitude: newLat,
      longitude: newLng,
    };

    // Agent Step 2: Run Deduplication check
    console.log('[AI Agent]: Scanning for duplicate reports nearby...');
    const duplicateOfId = await detectDuplicateAgent(newComplaintDraft, allComplaints);

    if (duplicateOfId) {
      // It is a duplicate! Let's merge it into the existing parent complaint.
      const parent = dbService.getComplaintById(duplicateOfId);
      if (parent) {
        const updatedUpvotes = Array.from(new Set([...parent.upvotes, reportedByEmail]));
        const updatedDupCount = parent.duplicateCount + 1;
        const newPriority = calculatePriorityScore(
          parent.severity,
          parent.urgencyScore,
          updatedDupCount,
          parent.category
        );

        const updatedParent = dbService.updateComplaint(duplicateOfId, {
          duplicateCount: updatedDupCount,
          upvotes: updatedUpvotes,
          priorityScore: newPriority,
          history: [
            ...parent.history,
            {
              status: parent.status,
              updatedAt: new Date().toISOString(),
              updatedBy: 'AI System Integration',
              notes: `Linked duplicate report from citizen ${reportedBy} (${reportedByEmail}). Community priority increased.`
            }
          ]
        });

        // Award points to the citizen for verified feedback (duplicate submission)
        const profile = dbService.addPoints(reportedByEmail, reportedBy, 15); // 15 points for pointing out / verifying an active issue

        res.json({
          merged: true,
          complaint: updatedParent,
          message: 'Your report was flagged as a duplicate of an existing unresolved issue. It has been merged, the priority has been increased, and you earned 15 Civic Points!',
          userProfile: profile
        });
        return;
      }
    }

    // It is a unique report! Let's create it.
    const cleanId = `comp-${Date.now().toString().slice(-6)}`;
    const basePriority = calculatePriorityScore(
      analysis.severity,
      analysis.urgency_score,
      1,
      category
    );

    const newComplaint: Complaint = {
      id: cleanId,
      title,
      description: description, // retain human description but enrich with agent details
      category,
      imageUrl: image || 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600', // standard fallback if no image
      latitude: newLat,
      longitude: newLng,
      address,
      reportedBy,
      reportedByEmail,
      reportedAt: new Date().toISOString(),
      status: 'Reported',
      priorityScore: basePriority,
      duplicateCount: 1,
      duplicateOf: null,
      severity: analysis.severity,
      urgencyScore: analysis.urgency_score,
      department: analysis.department,
      recommendedAction: analysis.recommended_action,
      estimatedResolutionTime: analysis.estimated_resolution_time,
      upvotes: [reportedByEmail],
      verificationsCount: 0,
      history: [
        {
          status: 'Reported',
          updatedAt: new Date().toISOString(),
          updatedBy: reportedBy,
          notes: `Citizen submitted report. AI severity assessment: ${analysis.severity}, Urgency Score: ${analysis.urgency_score}/10, Assigned Dept: ${analysis.department}.`
        }
      ]
    };

    dbService.createComplaint(newComplaint);

    // Award 50 civic points for reporting a brand new valid community issue!
    const profile = dbService.addPoints(reportedByEmail, reportedBy, 50);

    res.json({
      merged: false,
      complaint: newComplaint,
      message: 'New issue reported successfully! Gemini analyzed and routed your complaint to the appropriate department. You earned 50 Civic Points!',
      userProfile: profile
    });
  } catch (error) {
    console.error('Error creating complaint:', error);
    res.status(500).json({ error: 'Failed to report complaint' });
  }
});

// 4. Upvote / Confirm an issue
apiRouter.post('/complaints/:id/upvote', (req: Request, res: Response) => {
  const { id } = req.params;
  const { userEmail, userName } = req.body;

  if (!userEmail) {
    res.status(400).json({ error: 'User email is required' });
    return;
  }

  try {
    const complaint = dbService.getComplaintById(id);
    if (!complaint) {
      res.status(404).json({ error: 'Complaint not found' });
      return;
    }

    if (complaint.upvotes.includes(userEmail)) {
      res.status(400).json({ error: 'You have already upvoted this complaint' });
      return;
    }

    const updatedUpvotes = [...complaint.upvotes, userEmail];
    const dupCount = complaint.duplicateCount + 1;
    const newPriority = calculatePriorityScore(
      complaint.severity,
      complaint.urgencyScore,
      dupCount,
      complaint.category
    );

    const updated = dbService.updateComplaint(id, {
      upvotes: updatedUpvotes,
      duplicateCount: dupCount,
      priorityScore: newPriority,
      history: [
        ...complaint.history,
        {
          status: complaint.status,
          updatedAt: new Date().toISOString(),
          updatedBy: userName || userEmail,
          notes: `Citizen upvoted / confirmed this issue.`
        }
      ]
    });

    // Give 10 points for participating in verification / upvoting
    const profile = dbService.addPoints(userEmail, userName || 'Citizen', 10);

    res.json({ complaint: updated, userProfile: profile });
  } catch (error) {
    res.status(500).json({ error: 'Failed to upvote' });
  }
});

// 5. Citizen Physical Verification
apiRouter.post('/complaints/:id/verify', (req: Request, res: Response) => {
  const { id } = req.params;
  const { userEmail, userName, notes } = req.body;

  if (!userEmail) {
    res.status(400).json({ error: 'User email is required' });
    return;
  }

  try {
    const complaint = dbService.getComplaintById(id);
    if (!complaint) {
      res.status(404).json({ error: 'Complaint not found' });
      return;
    }

    const newVerificationsCount = complaint.verificationsCount + 1;
    let nextStatus = complaint.status;
    
    // Automatically promote status from Reported -> Verified if we get 3 active verifications
    const historyEntries = [...complaint.history];
    if (complaint.status === 'Reported' && newVerificationsCount >= 3) {
      nextStatus = 'Verified';
      historyEntries.push({
        status: 'Verified',
        updatedAt: new Date().toISOString(),
        updatedBy: 'AI System Integration',
        notes: `Automatically verified after receiving ${newVerificationsCount} community physical verifications.`
      });
    } else {
      historyEntries.push({
        status: complaint.status,
        updatedAt: new Date().toISOString(),
        updatedBy: userName || userEmail,
        notes: `Physical Site Verification: "${notes || 'Issue verified visually at the location.'}"`
      });
    }

    const updated = dbService.updateComplaint(id, {
      verificationsCount: newVerificationsCount,
      status: nextStatus,
      history: historyEntries
    });

    // Give 25 civic points for physical site verifications! High effort civic contribution!
    const profile = dbService.addPoints(userEmail, userName || 'Citizen', 25);

    res.json({ complaint: updated, userProfile: profile });
  } catch (error) {
    res.status(500).json({ error: 'Failed to verify' });
  }
});

// 6. Admin Update Status
// Body: { status, adminName, notes }
apiRouter.post('/complaints/:id/status', (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, adminName, notes } = req.body;

  if (!status || !adminName) {
    res.status(400).json({ error: 'Missing status or adminName' });
    return;
  }

  try {
    const complaint = dbService.getComplaintById(id);
    if (!complaint) {
      res.status(404).json({ error: 'Complaint not found' });
      return;
    }

    const historyEntry: StatusHistoryEntry = {
      status,
      updatedAt: new Date().toISOString(),
      updatedBy: adminName,
      notes: notes || `Status updated to ${status} by authority ${adminName}.`
    };

    const updated = dbService.updateComplaint(id, {
      status,
      history: [...complaint.history, historyEntry]
    });

    // If resolved, give the original reporter an extra 100 civic bonus points!
    if (status === 'Resolved' && complaint.status !== 'Resolved') {
      dbService.addPoints(complaint.reportedByEmail, complaint.reportedBy, 100);
      console.log(`[Civic Reward]: Awarded 100 bonus points to ${complaint.reportedByEmail} for resolved issue!`);
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update status' });
  }
});

// 7. Get Leaderboard
apiRouter.get('/leaderboard', (req: Request, res: Response) => {
  try {
    const lb = dbService.getLeaderboard();
    res.json(lb);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve leaderboard' });
  }
});

// 8. Get User Profile
apiRouter.get('/users/:email', (req: Request, res: Response) => {
  const { email } = req.params;
  const { name } = req.query;
  try {
    const profile = dbService.getUserProfile(email, (name as string) || 'New Citizen');
    res.json(profile);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve user profile' });
  }
});

// 9. Get Stats
apiRouter.get('/stats', (req: Request, res: Response) => {
  try {
    const complaints = dbService.getComplaints().filter((c) => c.duplicateOf === null); // only unique issues in analytics
    
    const total = complaints.length;
    const resolved = complaints.filter((c) => c.status === 'Resolved').length;
    const pending = complaints.filter((c) => c.status !== 'Resolved').length;
    const verified = complaints.filter((c) => c.status === 'Verified').length;
    const inProgress = complaints.filter((c) => c.status === 'In Progress').length;
    const reportedOnly = complaints.filter((c) => c.status === 'Reported').length;

    // Category breakdown
    const categoryCounts: Record<string, number> = {};
    // Severity breakdown
    const severityCounts: Record<string, number> = { Low: 0, Medium: 0, High: 0, Critical: 0 };
    
    complaints.forEach((c) => {
      categoryCounts[c.category] = (categoryCounts[c.category] || 0) + 1;
      severityCounts[c.severity] = (severityCounts[c.severity] || 0) + 1;
    });

    const categoryStats = Object.keys(categoryCounts).map((key) => ({
      name: key,
      value: categoryCounts[key]
    }));

    const severityStats = Object.keys(severityCounts).map((key) => ({
      name: key,
      value: severityCounts[key]
    }));

    res.json({
      total,
      resolved,
      pending,
      verified,
      inProgress,
      reportedOnly,
      categoryStats,
      severityStats
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve dashboard stats' });
  }
});
