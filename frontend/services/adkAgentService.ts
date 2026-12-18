/**
 * Vertex AI Reasoning Engine & Agent Development Kit (ADK) Integration Service
 * Conforms to projects/{project_id}/locations/{location_id}/reasoningEngines/{agent_id}
 */

export interface AdkAgentConfig {
  agentId: string; // projects/{project_id}/locations/{location_id}/reasoningEngines/{agent_id}
  enabled: boolean;
}

export interface AdkSessionResponse {
  id: string;
  app_name?: string;
  userId?: string;
  events?: any[];
  lastUpdateTime?: string;
}

export interface ExtractedJobEntities {
  title: string;
  organization: string;
  location: string;
  salaryRange: string;
  keyRequirements: string[];
  industry: string;
  cleanedJobDescription: string;
  hiringManagerName: string;
  hiringManagerTitle: string;
  recruiterName: string;
  recruiterTitle: string;
  portal: 'LinkedIn' | 'Indeed' | 'Company Careers' | 'Referral' | 'Other';
  sourceUrl: string;
}

// Default storage key for custom ADK Agent ID
const ADK_CONFIG_KEY = 'careerflow_adk_agent_config';

export function getAdkConfig(): AdkAgentConfig {
  try {
    const saved = localStorage.getItem(ADK_CONFIG_KEY);
    if (saved) return JSON.parse(saved);
  } catch {}
  return {
    agentId: '',
    enabled: false
  };
}

export function saveAdkConfig(config: AdkAgentConfig) {
  try {
    localStorage.setItem(ADK_CONFIG_KEY, JSON.stringify(config));
  } catch {}
}

/**
 * Parses location_id and reasoning engine name from full Agent ID string:
 * projects/{project_id}/locations/{location_id}/reasoningEngines/{agent_id}
 */
export function parseAgentEndpoint(agentId: string) {
  const match = agentId.match(/projects\/([^/]+)\/locations\/([^/]+)\/reasoningEngines\/([^/]+)/);
  if (!match) return null;
  const [, projectId, locationId, engineId] = match;
  return {
    projectId,
    locationId,
    engineId,
    queryEndpoint: `https://${locationId}-aiplatform.googleapis.com/v1/${agentId}:query`,
    streamQueryEndpoint: `https://${locationId}-aiplatform.googleapis.com/v1/${agentId}:streamQuery`
  };
}

/**
 * ADK Step 1: Create an Agent Session
 */
export async function createAdkSession(agentId: string, userId: string): Promise<string> {
  const endpoint = parseAgentEndpoint(agentId);
  if (!endpoint) throw new Error('Invalid ADK Agent ID format.');

  const res = await fetch(endpoint.queryEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      classMethod: 'async_create_session',
      input: { user_id: userId }
    })
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`ADK create session failed (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const sessionId = data.output?.id || data.id;
  if (!sessionId) throw new Error('No session ID returned by ADK agent.');
  return sessionId;
}

/**
 * ADK Step 2: Query ADK Agent with session
 */
export async function queryAdkAgent(
  agentId: string,
  userId: string,
  sessionId: string,
  message: string
): Promise<string> {
  const endpoint = parseAgentEndpoint(agentId);
  if (!endpoint) throw new Error('Invalid ADK Agent ID format.');

  const res = await fetch(endpoint.queryEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      classMethod: 'async_query',
      input: {
        user_id: userId,
        session_id: sessionId,
        message: message
      }
    })
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`ADK query failed (${res.status}): ${errText}`);
  }

  const data = await res.json();
  return typeof data.output === 'string' ? data.output : JSON.stringify(data.output);
}
