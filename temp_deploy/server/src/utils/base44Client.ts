import { createClient } from '@base44/sdk';

// App ID fixe
const APP_ID = "6951d018b73caf48a0089bb5";

export const base44 = createClient({
  appId: APP_ID,
  requiresAuth: false,
});

/**
 * Helper pour appeler les fonctions backend directement via HTTP.
 * Passe l'app_id dans le header pour que `createClientFromRequest` puisse utiliser `asServiceRole`.
 *
 * @param functionName Nom de la fonction Deno à invoquer (ex : 'reassignPrestation')
 * @param payload      Object contenant les paramètres à envoyer dans le corps de la requête
 * @returns            Réponse JSON de la fonction backend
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
