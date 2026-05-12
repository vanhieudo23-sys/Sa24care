"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.base44 = void 0;
exports.invokeFunction = invokeFunction;
let base44 = {
    call: async () => ({ error: 'Base44 SDK missing' })
};
exports.base44 = base44;
try {
    const { createClient } = require('@base44/sdk');
    exports.base44 = base44 = createClient({
        appId: "6951d018b73caf48a0089bb5",
        requiresAuth: false,
    });
}
catch (e) {
    console.warn('⚠️ Base44 SDK not available, using fallback mock.');
}
const APP_ID = "6951d018b73caf48a0089bb5";
async function invokeFunction(functionName, payload = {}) {
    // En backend, on n'a pas de 'window'. On utilise une URL absolue ou relative selon la config.
    const base = process.env.BACKEND_URL || 'http://localhost:8080';
    const url = `${base}/functions/${functionName}`;
    try {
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
            throw new Error(err.error || err.message || `HTTP ${response.status}`);
        }
        return response.json();
    }
    catch (error) {
        console.error(`❌ Error invoking function ${functionName}:`, error.message);
        throw error;
    }
}
