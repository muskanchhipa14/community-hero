import { GoogleGenAI, Type, Schema } from '@google/genai';
import { Complaint } from '../src/types';
import { dbService } from './db';

// Initialize the Gemini SDK
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface AnalysisResult {
  issue_type: string;
  description: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  urgency_score: number; // 1-10
  department: string;
  recommended_action: string;
  estimated_resolution_time: string;
}

// Haversine formula to compute distance between two coordinates in kilometers
function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * 1. AI Image & Issue Analysis Agent
 */
export async function analyzeIssueAgent(
  imageUrl: string | undefined,
  base64Image: string | undefined, // raw base64 data (without prefix)
  mimeType: string = 'image/jpeg',
  userInput: string,
  categoryHint: string
): Promise<AnalysisResult> {
  const systemInstruction = `You are an expert municipal infrastructure inspector and citizen grievance analyst.
Your job is to analyze community reports (image + description) and categorize them accurately, detect severity and urgency, identify the correct municipal department to handle it, and recommend immediate action.

You MUST respond strictly in JSON matching the following schema:
{
  "issue_type": "Specific sub-category name (e.g., Deep Pothole, Broken LED Streetlight, Sewer Overflow, Garbage Dumping)",
  "description": "A professionally formulated, clear, detailed complaint description summarizing the issue, its visual evidence, and potential risks.",
  "severity": "Low" | "Medium" | "High" | "Critical",
  "urgency_score": 1-10 (where 10 is absolute emergency like a burst water main or gas leak),
  "department": "The correct municipal branch (e.g., Department of Public Works, Bureau of Light & Power, Water Supply & Sanitation Board, Parks & Recreation, Sanitation & Waste Management)",
  "recommended_action": "Clear technical recommendation for field repair teams to resolve this issue.",
  "estimated_resolution_time": "A realistic timeline (e.g., '12 hours', '2 days', '5 days', '2 weeks')"
}

Select Severity based on these principles:
- Critical: Dangerous public threats (live electrical wires, large water main bursts flooding areas, collapsed buildings/bridges, chemical leaks).
- High: High-impact hazards (large potholes on busy main roads, missing manhole covers, dark busy crossroads, dead traffic signals, blocked drainage causing street flooding).
- Medium: General inconveniences or moderate hazards (broken streetlights on residential lanes, illegal bulk waste pile, overgrown public parks blocking visibility, broken sidewalk pavers).
- Low: Minor aesthetic or non-hazard issues (mild graffiti, minor littering, rusted public benches, weeds in sidewalks).`;

  const prompt = `User provided description: "${userInput}". Category selected by user: "${categoryHint}". Please inspect this issue and fill out the report structure perfectly.`;

  try {
    const contents: any[] = [prompt];
    
    if (base64Image) {
      contents.push({
        inlineData: {
          mimeType,
          data: base64Image
        }
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        // Define explicit response schema to prevent parsing errors
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            issue_type: { type: Type.STRING },
            description: { type: Type.STRING },
            severity: { 
              type: Type.STRING, 
              enum: ['Low', 'Medium', 'High', 'Critical'] 
            },
            urgency_score: { type: Type.INTEGER },
            department: { type: Type.STRING },
            recommended_action: { type: Type.STRING },
            estimated_resolution_time: { type: Type.STRING }
          },
          required: ['issue_type', 'description', 'severity', 'urgency_score', 'department', 'recommended_action', 'estimated_resolution_time']
        }
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error('Received empty response from Gemini API');
    }

    return JSON.parse(responseText) as AnalysisResult;
  } catch (error) {
    console.error('Error in analyzeIssueAgent:', error);
    // Dynamic rule-based fallback if the API fails or is not configured
    const mockSeverity = userInput.toLowerCase().includes('critical') || userInput.toLowerCase().includes('flood') || userInput.toLowerCase().includes('burst')
      ? 'Critical'
      : userInput.toLowerCase().includes('dangerous') || userInput.toLowerCase().includes('highway') || userInput.toLowerCase().includes('pothole')
      ? 'High'
      : 'Medium';

    return {
      issue_type: `${categoryHint} Issue`,
      description: userInput || `Reported ${categoryHint} complaint that requires inspection.`,
      severity: mockSeverity as any,
      urgency_score: mockSeverity === 'Critical' ? 9 : mockSeverity === 'High' ? 7 : 4,
      department: categoryHint === 'Roads & Sidewalks' ? 'Department of Public Works (DPW)' :
                  categoryHint === 'Public Utilities' ? 'Bureau of Light and Power' :
                  categoryHint === 'Water & Sanitation' ? 'Water Supply & Sewage Board' :
                  'Sanitation and Waste Management',
      recommended_action: 'Dispatch inspector to site to verify damage and schedule maintenance work.',
      estimated_resolution_time: mockSeverity === 'Critical' ? '24 hours' : '4 days'
    };
  }
}

/**
 * 2. AI Duplicate Detection Agent
 * Scans nearby complaints (within 300 meters) and asks Gemini to compare details.
 * Returns the parent complaint ID if it's a duplicate, or null if it's unique.
 */
export async function detectDuplicateAgent(
  newComplaint: { title: string; description: string; latitude: number; longitude: number },
  allComplaints: Complaint[]
): Promise<string | null> {
  // 1. Filter candidates by distance (within 300 meters = 0.3 km)
  const nearbyCandidates = allComplaints.filter((c) => {
    // Only check unresolved complaints to avoid merging with past issues
    if (c.status === 'Resolved' || c.duplicateOf !== null) return false;
    
    const distance = getDistanceKm(newComplaint.latitude, newComplaint.longitude, c.latitude, c.longitude);
    return distance <= 0.3; // Within 300m
  });

  if (nearbyCandidates.length === 0) {
    return null;
  }

  // 2. Ask Gemini to identify if the new report matches any of the nearby reports
  const systemInstruction = `You are a Municipal Data Deduplication Agent.
Your task is to analyze a newly reported city issue and compare it to existing unresolved reports nearby.
Determine if the new report is describing the EXACT SAME public infrastructure issue.

If the new report is indeed a duplicate of an existing report, you MUST return the existing complaint's ID in the JSON response.
If the new report is a unique, separate, or different issue (even if in the same area), return null.

You MUST respond strictly in JSON matching the following schema:
{
  "duplicate": boolean,
  "matched_complaint_id": string or null,
  "confidence_reasoning": "A brief explanation of why this is or is not a duplicate"
}`;

  const candidatesList = nearbyCandidates.map((c) => ({
    id: c.id,
    title: c.title,
    description: c.description,
    category: c.category,
    address: c.address
  }));

  const prompt = `New Complaint reported:
- Title: "${newComplaint.title}"
- Description: "${newComplaint.description}"

Existing Nearby Complaints:
${JSON.stringify(candidatesList, null, 2)}

Is the new complaint a duplicate of any of the nearby complaints? Give your assessment.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: [prompt],
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            duplicate: { type: Type.BOOLEAN },
            matched_complaint_id: { type: Type.STRING, nullable: true },
            confidence_reasoning: { type: Type.STRING }
          },
          required: ['duplicate', 'matched_complaint_id', 'confidence_reasoning']
        }
      }
    });

    const data = JSON.parse(response.text || '{}');
    if (data.duplicate && data.matched_complaint_id) {
      console.log(`[AI Duplicate Agent]: Duplicate detected! Merging with parent: ${data.matched_complaint_id}. Reason: ${data.confidence_reasoning}`);
      return data.matched_complaint_id;
    }
    return null;
  } catch (error) {
    console.error('Error in detectDuplicateAgent:', error);
    // Basic heuristic fallback if Gemini fails
    for (const candidate of nearbyCandidates) {
      const titleMatch = candidate.title.toLowerCase().split(' ').filter(word => word.length > 3 && newComplaint.title.toLowerCase().includes(word)).length >= 2;
      if (titleMatch) {
        console.log(`[Heuristic Fallback]: Duplicate detected with ${candidate.id}`);
        return candidate.id;
      }
    }
    return null;
  }
}

/**
 * 3. Priority Scoring Agent
 * Calculates dynamic priority score between 1 and 100 based on:
 * - Severity weight (Critical = 40, High = 30, Medium = 20, Low = 10)
 * - Urgency score multiplier (urgencyScore * 4 => max 40)
 * - Duplicate report boosters (+10 per citizen report up to +20)
 * - Public Impact / Location importance weight (max 10)
 */
export function calculatePriorityScore(
  severity: 'Low' | 'Medium' | 'High' | 'Critical',
  urgencyScore: number,
  duplicateCount: number,
  category: string
): number {
  let score = 0;

  // 1. Severity Contribution (Max 40)
  switch (severity) {
    case 'Critical':
      score += 40;
      break;
    case 'High':
      score += 30;
      break;
    case 'Medium':
      score += 20;
      break;
    case 'Low':
      score += 10;
      break;
  }

  // 2. AI Urgency Contribution (Max 40)
  // Ensure urgency is bounds checked to 1-10
  const cleanUrgency = Math.max(1, Math.min(10, urgencyScore));
  score += cleanUrgency * 4;

  // 3. Citizen Volume Booster (Max 20)
  // Each upvote or merged duplicate shows higher community impact.
  score += Math.min(20, duplicateCount * 10);

  // 4. Category-based Public Impact Weight (Max 10)
  let categoryWeight = 5;
  if (category === 'Water & Sanitation' || category === 'Public Utilities') {
    categoryWeight = 10; // High systemic impact
  } else if (category === 'Roads & Sidewalks') {
    categoryWeight = 8;  // Medium-high safety impact
  } else if (category === 'Garbage & Sanitation') {
    categoryWeight = 6;  // Medium hygiene impact
  }
  score += categoryWeight;

  // Final clamp to 1-100
  return Math.max(1, Math.min(100, score));
}
