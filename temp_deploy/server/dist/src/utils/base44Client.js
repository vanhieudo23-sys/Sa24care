"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.base44 = void 0;
exports.invokeFunction = invokeFunction;
// App ID fixe
const APP_ID = "6951d018b73caf48a0089bb5";
// Mock client if SDK is missing during build
exports.base44 = {
    appId: APP_ID,
};
/**
 * Helper pour appeler les fonctions backend directement via HTTP.
 * Passe l'app_id dans le header pour que `createClientFromRequest` puisse utiliser `asServiceRole`.
 *
 * @param functionName Nom de la fonction Deno à invoquer (ex : 'reassignPrestation')
 * @param payload      Object contenant les paramètres à envoyer dans le corps de la requête
 * @returns            Réponse JSON de la fonction backend
 */
async function invokeFunction(functionName, payload = {}) {
    // Use a fallback for the base URL in Node.js environment
    const base = process.env.API_BASE_URL || 'http://localhost:5000';
    const url = `${base}/functions/${functionName}`;
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-base44-app-id': APP_ID,
        },
        body: JSON.stringify(payload),
    });
    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err?.error || err?.message || `HTTP ${response.status}`);
    }
    return response.json();
}
