"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPhrasesByCategory = exports.getPhraseCategories = exports.getLanguages = exports.translateMedical = exports.translate = void 0;
const medicalDictionary_1 = require("../data/medicalDictionary");
// Language code mapping: front-end BCP-47 → dictionary key
const langKeyMap = {
    'fr': 'fr', 'fr-FR': 'fr',
    'en': 'en', 'en-US': 'en', 'en-GB': 'en',
    'pt': 'pt', 'pt-PT': 'pt', 'pt-BR': 'pt',
    'es': 'es', 'es-ES': 'es',
    'de': 'de', 'de-DE': 'de',
    'it': 'it', 'it-IT': 'it',
    'uk': 'uk', 'uk-UA': 'uk',
    'ar': 'ar', 'ar-SA': 'ar',
    'sq': 'sq', 'sq-AL': 'sq',
};
const targetKeys = ['pt', 'en', 'es', 'de', 'it', 'uk', 'ar', 'sq'];
// ── Normalization ────────────────────────────────────
function normalize(text) {
    return text
        .toLowerCase()
        .replace(/[’']/g, "'")
        .replace(/[«»""]/g, '"')
        .replace(/\s+/g, ' ')
        .trim();
}
// ── Levenshtein distance for fuzzy matching ─────────
function levenshtein(a, b) {
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++)
        dp[i][0] = i;
    for (let j = 0; j <= n; j++)
        dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
        }
    }
    return dp[m][n];
}
// ── Exact Match ──────────────────────────────────────
function exactMatch(text, targetLang) {
    const normalized = normalize(text);
    for (const entry of medicalDictionary_1.medicalTerms) {
        if (normalize(entry.fr) === normalized) {
            return entry[targetLang];
        }
    }
    return null;
}
// ── Fuzzy Match ──────────────────────────────────────
function fuzzyMatch(text, targetLang, threshold = 0.3) {
    const normalized = normalize(text);
    let bestScore = Infinity;
    let bestMatch = null;
    const len = normalized.length;
    for (const entry of medicalDictionary_1.medicalTerms) {
        const entryNorm = normalize(entry.fr);
        const dist = levenshtein(normalized, entryNorm);
        const similarity = dist / Math.max(len, entryNorm.length);
        if (similarity < threshold && dist < bestScore) {
            bestScore = dist;
            bestMatch = entry[targetLang];
        }
    }
    return bestMatch;
}
// ── Word-by-Word Translation ─────────────────────────
function wordByWord(text, targetLang) {
    // Build a quick lookup: normalized French → target
    const lookup = new Map();
    for (const entry of medicalDictionary_1.medicalTerms) {
        const words = normalize(entry.fr).split(/\s+/);
        for (const w of words) {
            // Only add single words (2+ chars to avoid noise)
            if (w.length >= 2 && !lookup.has(w)) {
                lookup.set(w, entry[targetLang].split(/\s+/)[0] || entry[targetLang]);
            }
        }
    }
    // Also add multi-word chunks from short entries
    const shortEntries = medicalDictionary_1.medicalTerms.filter(e => normalize(e.fr).split(/\s+/).length <= 3);
    for (const entry of shortEntries) {
        lookup.set(normalize(entry.fr), entry[targetLang]);
    }
    return text.split(/\s+/).map(word => {
        const w = normalize(word).replace(/[.,!?;:()]/g, '');
        if (w.length < 2)
            return word;
        // Preserve punctuation
        const punct = word.match(/[.,!?;:()]+$/)?.[0] || '';
        const translated = lookup.get(w);
        return translated ? translated + punct : word;
    }).join(' ');
}
// ── Smart Translate: Multi-strategy ──────────────────
const translate = (text, sourceLang, targetLang) => {
    if (!text || !text.trim())
        return '';
    const targetKey = langKeyMap[targetLang] || langKeyMap[targetLang.split('-')[0]] || 'en';
    if (!targetKeys.includes(targetKey))
        return text;
    // Strategy 1: Exact phrase match
    const exact = exactMatch(text, targetKey);
    if (exact)
        return exact;
    // Strategy 2: Fuzzy match for longer phrases
    if (text.length > 15) {
        const fuzzy = fuzzyMatch(text, targetKey);
        if (fuzzy)
            return fuzzy;
    }
    // Strategy 3: Word-by-word with lookup
    return wordByWord(text, targetKey);
};
exports.translate = translate;
// ── Translate with dictionary context ────────────────
const translateMedical = (req, res) => {
    try {
        const { text, sourceLang, targetLang } = req.body;
        if (!text || !targetLang) {
            return res.status(400).json({ error: 'text and targetLang are required' });
        }
        const source = sourceLang || 'fr-FR';
        const result = (0, exports.translate)(text, source, targetLang);
        res.json({
            success: true,
            translation: result,
            source: text,
            sourceLang: source,
            targetLang,
        });
    }
    catch (error) {
        console.error('Translation error:', error);
        res.status(500).json({ error: 'Translation failed' });
    }
};
exports.translateMedical = translateMedical;
// ── Get supported languages ──────────────────────────
const getLanguages = (_req, res) => {
    res.json({
        success: true,
        languages: [
            { code: 'fr-FR', name: 'Français' },
            { code: 'en-US', name: 'English' },
            { code: 'pt-PT', name: 'Português' },
            { code: 'es-ES', name: 'Español' },
            { code: 'de-DE', name: 'Deutsch' },
            { code: 'it-IT', name: 'Italiano' },
            { code: 'uk-UA', name: 'Українська' },
            { code: 'ar-SA', name: 'العربية' },
            { code: 'sq-AL', name: 'Shqip' },
        ],
    });
};
exports.getLanguages = getLanguages;
// ── Get medical phrase categories ────────────────────
const getPhraseCategories = (_req, res) => {
    res.json({
        success: true,
        categories: [
            { id: 'greeting', name: 'Salutations', icon: 'MessageSquare' },
            { id: 'pain', name: 'Douleur', icon: 'Activity' },
            { id: 'vitals', name: 'Constantes vitales', icon: 'Heart' },
            { id: 'medication', name: 'Médicaments', icon: 'Pill' },
            { id: 'symptoms', name: 'Symptômes', icon: 'Thermometer' },
            { id: 'body', name: 'Parties du corps', icon: 'User' },
            { id: 'procedure', name: 'Soins & Procédures', icon: 'Stethoscope' },
            { id: 'conditions', name: 'Pathologies', icon: 'FileBadge' },
            { id: 'daily', name: 'Vie quotidienne', icon: 'Home' },
            { id: 'emergency', name: 'Urgences', icon: 'AlertCircle' },
            { id: 'history', name: 'Antécédents', icon: 'ClipboardList' },
        ],
    });
};
exports.getPhraseCategories = getPhraseCategories;
// ── Get phrases for a specific category ──────────────
const getPhrasesByCategory = (req, res) => {
    try {
        const category = String(req.params.category || '');
        const targetLangParam = String(req.params.targetLang || 'pt');
        const targetKey = (langKeyMap[targetLangParam] || langKeyMap[targetLangParam.split('-')[0]] || 'pt');
        const phrases = medicalDictionary_1.medicalPhraseCategories[category] || [];
        const result = phrases.map((entry) => ({
            fr: entry.fr,
            translation: entry[targetKey],
        }));
        res.json({ success: true, phrases: result });
    }
    catch (error) {
        console.error('Fetch phrases error:', error);
        res.status(500).json({ error: 'Failed to fetch phrases' });
    }
};
exports.getPhrasesByCategory = getPhrasesByCategory;
