// src/services/ai/claudeService.ts
// All AI interactions are routed through Cloud Functions — the Claude API key
// is NEVER exposed to the client.  This module is a thin HTTP client that
// calls the Firebase Cloud Function endpoints.
import { AIGenerationRequest, AIGenerationResponse } from '@shared/types';

const CLOUD_FUNCTIONS_BASE_URL =
  process.env.EXPO_PUBLIC_CLOUD_FUNCTIONS_URL ?? '';

async function callCloudFunction<TReq, TRes>(
  endpoint: string,
  payload: TReq,
): Promise<TRes> {
  const url = `${CLOUD_FUNCTIONS_BASE_URL}/${endpoint}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Cloud Function "${endpoint}" failed (${response.status}): ${errorText}`,
    );
  }

  return (await response.json()) as TRes;
}

/**
 * Generate a full multi-day trip itinerary via the Cloud Function that calls
 * Claude-sonnet-4.5.  The AI System Prompt ("The Tribe v3") is applied
 * server-side and enforces:
 *  - totalBudget === sum(dayBudgets)
 *  - Special Circumstances constraints (autism / sensory / wheelchair / etc.)
 *  - Strict JSON contract for DayPlan[]
 */
export async function generateTrip(
  request: AIGenerationRequest,
): Promise<AIGenerationResponse> {
  return callCloudFunction<AIGenerationRequest, AIGenerationResponse>(
    'generateTrip',
    request,
  );
}

/**
 * Request alternative activities for a specific time slot.
 * Returns ScheduleItem[] that can be shown in the AlternativePicker
 * bottom sheet.
 */
export async function getAlternatives(
  request: AIGenerationRequest,
): Promise<AIGenerationResponse> {
  return callCloudFunction<AIGenerationRequest, AIGenerationResponse>(
    'getAlternatives',
    request,
  );
}

/**
 * Re-plan part of a trip for a specific scenario (rain / late / ahead /
 * emergency).
 */
export async function replanTrip(
  request: AIGenerationRequest,
): Promise<AIGenerationResponse> {
  return callCloudFunction<AIGenerationRequest, AIGenerationResponse>(
    'replanTrip',
    request,
  );
}
