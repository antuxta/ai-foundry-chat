import type { AgentResponse } from '../types/chat';

const AZURE_ENDPOINT = import.meta.env.VITE_AZURE_AI_ENDPOINT;
const API_KEY = import.meta.env.VITE_AZURE_AI_API_KEY;
const AGENT_ID = import.meta.env.VITE_AZURE_AI_AGENT_ID;

interface ThreadMessage {
  role: 'user' | 'assistant';
  content: string;
}

// Create a new thread for conversation
export async function createThread(): Promise<string> {
  const response = await fetch(`${AZURE_ENDPOINT}/agents/threads?api-version=2024-12-01-preview`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-key': API_KEY,
    },
    body: JSON.stringify({}),
  });

  if (!response.ok) {
    throw new Error(`Failed to create thread: ${response.statusText}`);
  }

  const data = await response.json();
  return data.id;
}

// Add a message to the thread
async function addMessage(threadId: string, content: string): Promise<void> {
  const response = await fetch(
    `${AZURE_ENDPOINT}/agents/threads/${threadId}/messages?api-version=2024-12-01-preview`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': API_KEY,
      },
      body: JSON.stringify({
        role: 'user',
        content,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to add message: ${response.statusText}`);
  }
}

// Create a run and wait for completion
async function createAndWaitForRun(threadId: string): Promise<string> {
  // Create run
  const createResponse = await fetch(
    `${AZURE_ENDPOINT}/agents/threads/${threadId}/runs?api-version=2024-12-01-preview`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': API_KEY,
      },
      body: JSON.stringify({
        assistant_id: AGENT_ID,
      }),
    }
  );

  if (!createResponse.ok) {
    throw new Error(`Failed to create run: ${createResponse.statusText}`);
  }

  const run = await createResponse.json();
  const runId = run.id;

  // Poll for completion
  let status = run.status;
  while (status === 'queued' || status === 'in_progress') {
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const statusResponse = await fetch(
      `${AZURE_ENDPOINT}/agents/threads/${threadId}/runs/${runId}?api-version=2024-12-01-preview`,
      {
        headers: {
          'api-key': API_KEY,
        },
      }
    );

    if (!statusResponse.ok) {
      throw new Error(`Failed to get run status: ${statusResponse.statusText}`);
    }

    const statusData = await statusResponse.json();
    status = statusData.status;

    if (status === 'failed' || status === 'cancelled' || status === 'expired') {
      throw new Error(`Run ${status}: ${statusData.last_error?.message || 'Unknown error'}`);
    }
  }

  return runId;
}

// Get the latest assistant message
async function getLatestAssistantMessage(threadId: string): Promise<string> {
  const response = await fetch(
    `${AZURE_ENDPOINT}/agents/threads/${threadId}/messages?api-version=2024-12-01-preview&order=desc&limit=1`,
    {
      headers: {
        'api-key': API_KEY,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to get messages: ${response.statusText}`);
  }

  const data = await response.json();
  const messages: ThreadMessage[] = data.data || [];
  
  const assistantMessage = messages.find((m) => m.role === 'assistant');
  if (!assistantMessage) {
    throw new Error('No assistant response found');
  }

  // Handle content array structure
  const content = assistantMessage.content;
  if (Array.isArray(content)) {
    return content
      .filter((c: { type: string }) => c.type === 'text')
      .map((c: { text: { value: string } }) => c.text?.value || '')
      .join('\n');
  }

  return String(content);
}

// Main function to send a message and get response
export async function sendMessage(
  content: string,
  threadId: string | null
): Promise<AgentResponse> {
  // Create thread if needed
  const currentThreadId = threadId || (await createThread());

  // Add user message
  await addMessage(currentThreadId, content);

  // Run the agent
  await createAndWaitForRun(currentThreadId);

  // Get response
  const responseContent = await getLatestAssistantMessage(currentThreadId);

  return {
    id: crypto.randomUUID(),
    content: responseContent,
    threadId: currentThreadId,
  };
}

// Check if configuration is valid
export function isConfigured(): boolean {
  return Boolean(AZURE_ENDPOINT && API_KEY && AGENT_ID);
}

export function getMissingConfig(): string[] {
  const missing: string[] = [];
  if (!AZURE_ENDPOINT) missing.push('VITE_AZURE_AI_ENDPOINT');
  if (!API_KEY) missing.push('VITE_AZURE_AI_API_KEY');
  if (!AGENT_ID) missing.push('VITE_AZURE_AI_AGENT_ID');
  return missing;
}
