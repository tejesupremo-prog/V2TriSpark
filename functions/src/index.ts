// functions/src/index.ts
// Firebase Cloud Functions — server-side AI calls via Claude API
// The Tribe v3 AI System Prompt is applied here so the API key is NEVER
// exposed to the client.
import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import Anthropic from '@anthropic-ai/sdk';

admin.initializeApp();

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const MODEL = 'claude-sonnet-4-5';

// ─── Shared types (mirrored from client) ─────────────────────────────────────

interface SpecialCircumstances {
  autism: boolean;
  adhd: boolean;
  sensory: boolean;
  wheelchair: boolean;
  stroller: boolean;
  allergies: { enabled: boolean; details: string };
}

interface TripStart {
  startDate: string;
  startTime: string;
  startLocation: string;
  startLat: number;
  startLng: number;
  totalDays: number;
}

interface ScheduleItem {
  id: string;
  dayNumber: number;
  time: string;
  endTime?: string;
  name: string;
  cost: number;
  type: 'transport' | 'activity' | 'food' | 'lodging' | 'break';
  sensory?: 'Low' | 'Medium' | 'High';
  autismCertified?: boolean;
  isCustom?: boolean;
  alternatives?: ScheduleItem[];
}

interface DayPlan {
  dayNumber: number;
  date: string;
  items: ScheduleItem[];
  dayBudget: number;
  isComplete: boolean;
}

interface AIGenerationRequest {
  tripStart: TripStart;
  specialCircumstances: SpecialCircumstances;
  budget: number;
  currency: string;
  interests?: string[];
  existingItems?: ScheduleItem[];
  rePlanScenario?: 'rain' | 'late' | 'ahead' | 'emergency';
}

interface AIGenerationResponse {
  days: DayPlan[];
  totalBudget: number;
  generationNotes?: string;
}

// ─── The Tribe v3 — AI System Prompt ─────────────────────────────────────────

function buildSystemPrompt(req: AIGenerationRequest): string {
  const { specialCircumstances: sc } = req;

  const specialRequirements: string[] = [];
  if (sc.autism) {
    specialRequirements.push(
      'AUTISM REQUIREMENT: All venues must have sensoryLevel=Low. ' +
        'Mark autismCertified=true only for venues with official certification. ' +
        'Avoid loud, unpredictable, or crowded environments.',
    );
  }
  if (sc.adhd) {
    specialRequirements.push(
      'ADHD REQUIREMENT: Keep activity durations short (30–60 min). ' +
        'Include regular breaks. Avoid long wait times.',
    );
  }
  if (sc.sensory) {
    specialRequirements.push(
      'SENSORY REQUIREMENT: Prefer outdoor, low-stimulation venues. ' +
        'sensoryLevel must be Low or Medium only.',
    );
  }
  if (sc.wheelchair) {
    specialRequirements.push(
      'WHEELCHAIR REQUIREMENT: All venues must be fully wheelchair accessible. ' +
        'Include accessible transport options.',
    );
  }
  if (sc.stroller) {
    specialRequirements.push(
      'STROLLER REQUIREMENT: All venues must be stroller-friendly. ' +
        'Avoid stairs, cobblestones, or narrow pathways.',
    );
  }
  if (sc.allergies.enabled && sc.allergies.details) {
    specialRequirements.push(
      `ALLERGY REQUIREMENT: Avoid food venues that cannot accommodate: ${sc.allergies.details}.`,
    );
  }

  return `You are "The Tribe v3", an expert family travel planner for TripSpark.

Your job is to generate a detailed, day-by-day trip itinerary as a valid JSON object.

## STRICT JSON CONTRACT
You MUST respond with ONLY valid JSON matching this schema — no markdown, no commentary:
{
  "days": DayPlan[],
  "totalBudget": number,
  "generationNotes": string
}

Where DayPlan is:
{
  "dayNumber": number,
  "date": "YYYY-MM-DD",
  "items": ScheduleItem[],
  "dayBudget": number,
  "isComplete": true
}

Where ScheduleItem is:
{
  "id": "uuid-v4",
  "dayNumber": number,
  "time": "HH:MM",
  "endTime": "HH:MM",
  "name": "string",
  "cost": number,
  "type": "transport" | "activity" | "food" | "lodging" | "break",
  "sensory": "Low" | "Medium" | "High",
  "autismCertified": boolean
}

## BUDGET RULE
totalBudget MUST equal the exact sum of all dayBudget values.
Each dayBudget MUST equal the exact sum of cost values for that day's items.

## SCHEDULING RULES
- Trip starts at ${req.tripStart.startTime} on ${req.tripStart.startDate} from ${req.tripStart.startLocation}
- Plan for ${req.tripStart.totalDays} day(s)
- Always include breakfast, lunch, and dinner food items
- Always include transport items for getting between locations
- Activities should be age-appropriate for families with children
- Total currency: ${req.currency}
- Maximum total budget: ${req.budget} ${req.currency}

${specialRequirements.length > 0 ? `## SPECIAL REQUIREMENTS (MANDATORY)\n${specialRequirements.join('\n')}` : ''}

${req.interests && req.interests.length > 0 ? `## FAMILY INTERESTS\n${req.interests.join(', ')}` : ''}`;
}

function buildRePlanSystemPrompt(req: AIGenerationRequest): string {
  const basePrompt = buildSystemPrompt(req);
  const scenarioInstructions: Record<string, string> = {
    rain: 'RAIN MODE: Replace all outdoor activities with indoor alternatives of similar cost and interest level.',
    late: 'RUNNING LATE MODE: Compress or remove activities to get back on schedule. Prioritize must-see items.',
    ahead:
      'AHEAD OF SCHEDULE MODE: Add bonus activities or extend current activities. Stay within budget.',
    emergency:
      'EMERGENCY MODE: Cancel all remaining activities and find the quickest safe route to accommodation or home.',
  };

  const scenario = req.rePlanScenario ?? 'rain';
  return `${basePrompt}\n\n## RE-PLAN MODE\n${scenarioInstructions[scenario]}`;
}

// ─── Helper: parse and validate AI response ───────────────────────────────────

function parseAndValidateResponse(
  content: string,
  requestedBudget: number,
): AIGenerationResponse {
  let parsed: AIGenerationResponse;
  try {
    parsed = JSON.parse(content) as AIGenerationResponse;
  } catch {
    throw new functions.https.HttpsError(
      'internal',
      'AI returned invalid JSON',
    );
  }

  // Validate budget integrity: totalBudget must equal sum of dayBudgets
  const dayBudgetSum = parsed.days.reduce((sum, d) => sum + d.dayBudget, 0);
  if (Math.abs(dayBudgetSum - parsed.totalBudget) > 1) {
    // Auto-correct minor floating point drift
    parsed.totalBudget = dayBudgetSum;
  }

  if (parsed.totalBudget > requestedBudget * 1.05) {
    throw new functions.https.HttpsError(
      'out-of-range',
      `AI-generated budget (${parsed.totalBudget}) exceeds requested budget (${requestedBudget})`,
    );
  }

  return parsed;
}

// ─── Cloud Functions ──────────────────────────────────────────────────────────

/**
 * generateTrip — full itinerary generation using The Tribe v3 prompt.
 */
export const generateTrip = functions.https.onCall(
  async (data: AIGenerationRequest) => {
    const systemPrompt = buildSystemPrompt(data);

    const message = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 8192,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: `Generate a ${data.tripStart.totalDays}-day family trip itinerary starting from ${data.tripStart.startLocation} on ${data.tripStart.startDate}. Budget: ${data.budget} ${data.currency}.`,
        },
      ],
    });

    const content =
      message.content[0].type === 'text' ? message.content[0].text : '';
    return parseAndValidateResponse(content, data.budget);
  },
);

/**
 * getAlternatives — suggest alternative activities for a specific time slot.
 */
export const getAlternatives = functions.https.onCall(
  async (data: AIGenerationRequest) => {
    const systemPrompt = buildSystemPrompt(data);
    const existingSummary = (data.existingItems ?? [])
      .map((i) => `${i.time}: ${i.name} (${i.type}, $${i.cost})`)
      .join('\n');

    const message = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 2048,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: `Suggest 3 alternative activities for the following time slot. Current schedule:\n${existingSummary}\n\nProvide alternatives as a JSON array of ScheduleItem objects only.`,
        },
      ],
    });

    const content =
      message.content[0].type === 'text' ? message.content[0].text : '[]';

    let alternatives: ScheduleItem[];
    try {
      alternatives = JSON.parse(content) as ScheduleItem[];
    } catch {
      alternatives = [];
    }

    return {
      days: [],
      totalBudget: 0,
      alternatives,
    };
  },
);

/**
 * replanTrip — re-plan for rain, late, ahead, or emergency scenarios.
 */
export const replanTrip = functions.https.onCall(
  async (data: AIGenerationRequest) => {
    const systemPrompt = buildRePlanSystemPrompt(data);

    const message = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 8192,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: `Re-plan the trip for scenario: ${data.rePlanScenario}. Adjust the itinerary accordingly and return the full updated JSON.`,
        },
      ],
    });

    const content =
      message.content[0].type === 'text' ? message.content[0].text : '';
    return parseAndValidateResponse(content, data.budget);
  },
);
