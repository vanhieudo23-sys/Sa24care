"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const auth_1 = __importDefault(require("./routes/auth"));
const patients_1 = __importDefault(require("./routes/patients"));
const planning_1 = __importDefault(require("./routes/planning"));
const billing_1 = __importDefault(require("./routes/billing"));
const staff_1 = __importDefault(require("./routes/staff"));
const accounting_1 = __importDefault(require("./routes/accounting"));
const opas_1 = __importDefault(require("./routes/opas"));
const users_1 = __importDefault(require("./routes/users"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Routes
app.use('/api/auth', auth_1.default);
app.use('/api/patients', patients_1.default);
app.use('/api/planning', planning_1.default);
app.use('/api/billing', billing_1.default);
app.use('/api/staff', staff_1.default);
app.use('/api/accounting', accounting_1.default);
app.use('/api/opas', opas_1.default);
app.use('/api/users', users_1.default);
// Basic health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
});
// Health check remains available at /health
// Error handling
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});
// Démarrage du serveur uniquement si lancé directement et non intégré
if (process.env.NODE_ENV !== 'production' && !process.env.INTEGRATED) {
    app.listen(PORT, () => {
        console.log(`🚀 Serveur de développement actif sur le port ${PORT}`);
    });
}
exports.default = app;
