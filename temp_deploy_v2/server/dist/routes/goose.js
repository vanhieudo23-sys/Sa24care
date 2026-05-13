"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const child_process_1 = require("child_process");
const config_1 = require("../config");
const validateGooseIntent_1 = __importDefault(require("../middleware/validateGooseIntent"));
const goosePromptBuilder_1 = require("../utils/goosePromptBuilder");
const router = express_1.default.Router();
router.post('/', validateGooseIntent_1.default, async (req, res) => {
    const { intent, params } = req.body;
    try {
        const prompt = (0, goosePromptBuilder_1.buildPrompt)(intent, params);
        (0, child_process_1.execFile)(config_1.GOOSE_BIN, ['--prompt', prompt], (error, stdout, stderr) => {
            if (error) {
                console.error('Goose execution error:', error);
                return res.status(500).json({ error: 'Goose execution failed', details: stderr });
            }
            res.json({ result: stdout.trim() });
        });
    }
    catch (e) {
        console.error(e);
        res.status(400).json({ error: 'Invalid request' });
    }
});
exports.default = router;
