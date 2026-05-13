"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const translation_controller_1 = require("../controllers/translation.controller");
const router = (0, express_1.Router)();
// POST /api/translation/translate — translate text
router.post('/translate', auth_1.authenticateJWT, translation_controller_1.translateMedical);
// GET /api/translation/languages — list supported languages
router.get('/languages', auth_1.authenticateJWT, translation_controller_1.getLanguages);
// GET /api/translation/categories — list phrase categories
router.get('/categories', auth_1.authenticateJWT, translation_controller_1.getPhraseCategories);
// GET /api/translation/phrases/:category/:targetLang — get phrases for category
router.get('/phrases/:category/:targetLang', auth_1.authenticateJWT, translation_controller_1.getPhrasesByCategory);
exports.default = router;
