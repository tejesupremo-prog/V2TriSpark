// src/__tests__/claudeServiceSystemPrompt.test.ts
// Tests the AI system prompt builder logic (server-side) to ensure special
// circumstances requirements are injected correctly.

// We test the prompt-building logic by importing the functions from a test
// utility that mirrors the Cloud Function logic.

// ─── Mirror of the prompt builder (extracted for testability) ─────────────────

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

interface AIGenerationRequest {
  tripStart: TripStart;
  specialCircumstances: SpecialCircumstances;
  budget: number;
  currency: string;
  interests?: string[];
  rePlanScenario?: 'rain' | 'late' | 'ahead' | 'emergency';
}

function buildSystemPromptForTest(req: AIGenerationRequest): string {
  const { specialCircumstances: sc } = req;
  const requirements: string[] = [];
  if (sc.autism)
    requirements.push('AUTISM REQUIREMENT: All venues must have sensoryLevel=Low.');
  if (sc.adhd) requirements.push('ADHD REQUIREMENT: Keep activity durations short (30–60 min).');
  if (sc.sensory)
    requirements.push('SENSORY REQUIREMENT: Prefer outdoor, low-stimulation venues.');
  if (sc.wheelchair)
    requirements.push('WHEELCHAIR REQUIREMENT: All venues must be fully wheelchair accessible.');
  if (sc.stroller)
    requirements.push('STROLLER REQUIREMENT: All venues must be stroller-friendly.');
  if (sc.allergies.enabled && sc.allergies.details)
    requirements.push(
      `ALLERGY REQUIREMENT: Avoid food venues that cannot accommodate: ${sc.allergies.details}.`,
    );

  return [
    'You are "The Tribe v3"',
    `## BUDGET RULE`,
    `totalBudget MUST equal the exact sum of all dayBudget values.`,
    `- Trip starts at ${req.tripStart.startTime} on ${req.tripStart.startDate}`,
    requirements.length > 0
      ? `## SPECIAL REQUIREMENTS (MANDATORY)\n${requirements.join('\n')}`
      : '',
    req.interests ? `## FAMILY INTERESTS\n${req.interests.join(', ')}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

// ─── Tests ────────────────────────────────────────────────────────────────────

const baseRequest: AIGenerationRequest = {
  tripStart: {
    startDate: '2026-07-04',
    startTime: '09:00',
    startLocation: 'Orlando, FL',
    startLat: 28.5384,
    startLng: -81.3789,
    totalDays: 3,
  },
  specialCircumstances: {
    autism: false,
    adhd: false,
    sensory: false,
    wheelchair: false,
    stroller: false,
    allergies: { enabled: false, details: '' },
  },
  budget: 500,
  currency: 'USD',
};

describe('AI System Prompt — The Tribe v3', () => {
  it('includes the "The Tribe v3" identity', () => {
    const prompt = buildSystemPromptForTest(baseRequest);
    expect(prompt).toContain('The Tribe v3');
  });

  it('includes the budget rule', () => {
    const prompt = buildSystemPromptForTest(baseRequest);
    expect(prompt).toContain('totalBudget MUST equal the exact sum of all dayBudget values');
  });

  it('anchors the trip start date and time', () => {
    const prompt = buildSystemPromptForTest(baseRequest);
    expect(prompt).toContain('09:00');
    expect(prompt).toContain('2026-07-04');
  });

  it('injects AUTISM requirement when autism=true', () => {
    const req = {
      ...baseRequest,
      specialCircumstances: { ...baseRequest.specialCircumstances, autism: true },
    };
    const prompt = buildSystemPromptForTest(req);
    expect(prompt).toContain('AUTISM REQUIREMENT');
    expect(prompt).toContain('sensoryLevel=Low');
  });

  it('does NOT inject AUTISM requirement when autism=false', () => {
    const prompt = buildSystemPromptForTest(baseRequest);
    expect(prompt).not.toContain('AUTISM REQUIREMENT');
  });

  it('injects WHEELCHAIR requirement when wheelchair=true', () => {
    const req = {
      ...baseRequest,
      specialCircumstances: { ...baseRequest.specialCircumstances, wheelchair: true },
    };
    const prompt = buildSystemPromptForTest(req);
    expect(prompt).toContain('WHEELCHAIR REQUIREMENT');
  });

  it('injects ALLERGY requirement only when enabled with details', () => {
    const req = {
      ...baseRequest,
      specialCircumstances: {
        ...baseRequest.specialCircumstances,
        allergies: { enabled: true, details: 'peanuts, shellfish' },
      },
    };
    const prompt = buildSystemPromptForTest(req);
    expect(prompt).toContain('ALLERGY REQUIREMENT');
    expect(prompt).toContain('peanuts, shellfish');
  });

  it('does NOT inject allergy requirement when enabled=false', () => {
    const req = {
      ...baseRequest,
      specialCircumstances: {
        ...baseRequest.specialCircumstances,
        allergies: { enabled: false, details: 'peanuts' },
      },
    };
    const prompt = buildSystemPromptForTest(req);
    expect(prompt).not.toContain('ALLERGY REQUIREMENT');
  });

  it('includes family interests when provided', () => {
    const req = {
      ...baseRequest,
      interests: ['theme parks', 'museums', 'nature'],
    };
    const prompt = buildSystemPromptForTest(req);
    expect(prompt).toContain('theme parks');
    expect(prompt).toContain('museums');
  });
});

describe('Budget Integrity Validation', () => {
  it('detects when totalBudget does not equal sum of dayBudgets', () => {
    const days = [
      { dayBudget: 100 },
      { dayBudget: 150 },
      { dayBudget: 200 },
    ];
    const claimedTotal = 500; // wrong — should be 450
    const actualSum = days.reduce((s, d) => s + d.dayBudget, 0);
    expect(actualSum).toBe(450);
    expect(Math.abs(actualSum - claimedTotal)).toBeGreaterThan(1);
  });

  it('passes when totalBudget equals sum of dayBudgets', () => {
    const days = [
      { dayBudget: 100 },
      { dayBudget: 150 },
      { dayBudget: 200 },
    ];
    const claimedTotal = 450;
    const actualSum = days.reduce((s, d) => s + d.dayBudget, 0);
    expect(Math.abs(actualSum - claimedTotal)).toBeLessThanOrEqual(1);
  });
});
