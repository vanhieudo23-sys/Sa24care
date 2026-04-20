import { createClient } from '@base44/sdk';

// App ID fixe – même que celui utilisé côté serveur
const APP_ID = "6951d018b73caf48a0089bb5";

export const base44 = createClient({
  appId: APP_ID,
  requiresAuth: false,
});

/**
 * Helper pour invoquer les fonctions backend via HTTP.
 * Utilise le même en‑tête `x-base44-app-id` attendu par le serveur.
 */
export async function invokeFunction(functionName: string, payload: Record<string, unknown> = {}): Promise<unknown> {
  const base = typeof window !== 'undefined' ? window.location.origin : '';
  const url = `${base}/functions/${functionName}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-base44-app-id': APP_ID,
    },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || err.message || `HTTP ${response.status}`);
  }
  return response.json();
}
