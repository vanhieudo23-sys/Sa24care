"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const prisma_1 = require("./utils/prisma");
const logger_1 = require("./utils/logger");
// Routes
const auth_1 = __importDefault(require("./routes/auth"));
const patients_1 = __importDefault(require("./routes/patients"));
const planning_1 = __importDefault(require("./routes/planning"));
const billing_1 = __importDefault(require("./routes/billing"));
const staff_1 = __importDefault(require("./routes/staff"));
const accounting_1 = __importDefault(require("./routes/accounting"));
const opas_1 = __importDefault(require("./routes/opas"));
const goose_1 = __importDefault(require("./routes/goose"));
const dashboard_1 = __importDefault(require("./routes/dashboard"));
const prestations_1 = __importDefault(require("./routes/prestations"));
const messages_1 = __importDefault(require("./routes/messages"));
const observations_1 = __importDefault(require("./routes/observations"));
const vitals_1 = __importDefault(require("./routes/vitals"));
const availability_1 = __importDefault(require("./routes/availability"));
const invoices_1 = __importDefault(require("./routes/invoices"));
const partners_1 = __importDefault(require("./routes/partners"));
const hr_1 = __importDefault(require("./routes/hr"));
const payroll_1 = __importDefault(require("./routes/payroll"));
const pdca_1 = __importDefault(require("./routes/pdca"));
const medications_1 = __importDefault(require("./routes/medications"));
const timesheets_1 = __importDefault(require("./routes/timesheets"));
const guardian_1 = __importDefault(require("./routes/guardian"));
const translation_1 = __importDefault(require("./routes/translation"));
const stocks_1 = __importDefault(require("./routes/stocks"));
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Request logging middleware
app.use((req, res, next) => {
    logger_1.logger.info(`${req.method} ${req.url}`);
    next();
});
// Routes
app.use('/api/auth', auth_1.default);
app.use('/api/patients', patients_1.default);
app.use('/api/planning', planning_1.default);
app.use('/api/billing', billing_1.default);
app.use('/api/staff', staff_1.default);
app.use('/api/accounting', accounting_1.default);
app.use('/api/opas', opas_1.default);
app.use('/api/goose', goose_1.default);
app.use('/api/dashboard', dashboard_1.default);
app.use('/api/prestations', prestations_1.default);
app.use('/api/messages', messages_1.default);
app.use('/api/observations', observations_1.default);
app.use('/api/vitals', vitals_1.default);
app.use('/api/availability', availability_1.default);
app.use('/api/invoices', invoices_1.default);
app.use('/api/partners', partners_1.default);
app.use('/api/hr', hr_1.default);
app.use('/api/payroll', payroll_1.default);
app.use('/api/pdca', pdca_1.default);
app.use('/api', medications_1.default);
app.use('/api/timesheets', timesheets_1.default);
app.use('/api/guardian', guardian_1.default);
app.use('/api/translation', translation_1.default);
app.use('/api/stocks', stocks_1.default);
// Enhanced health check with DB verification
app.get('/health', async (req, res) => {
    try {
        await prisma_1.prisma.$queryRaw `SELECT 1`;
        res.json({
            status: 'ok',
            database: 'connected',
            time: new Date().toISOString(),
            uptime: process.uptime()
        });
    }
    catch (error) {
        const msg = error instanceof Error ? error.message : 'Unknown error';
        logger_1.logger.error(`Health check failed: ${msg}`);
        res.status(503).json({
            status: 'error',
            database: 'disconnected',
            error: msg
        });
    }
});
app.get('/', (req, res) => {
    res.send('CareFlow API is running (Stable Version)');
});
// Global Error Handling
app.use((err, req, res, _next) => {
    const statusCode = 'statusCode' in err ? err.statusCode : 500;
    logger_1.logger.error(`SERVER ERROR on ${req.method} ${req.url}`, err.stack);
    res.status(statusCode || 500).json({
        error: 'Internal Server Error',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Une erreur inattendue est survenue.'
    });
});
// Graceful shutdown
process.on('SIGTERM', async () => {
    logger_1.logger.info('SIGTERM received. Shutting down gracefully...');
    await prisma_1.prisma.$disconnect();
    process.exit(0);
});
if (require.main === module) {
    app.listen(PORT, () => {
        logger_1.logger.info(`Server started on port ${PORT}`);
        console.log(`
      🚀 Server is running!
      📡 Port: ${PORT}
      🔗 URL: http://localhost:${PORT}
      🛠️ Health: http://localhost:${PORT}/health
      `);
    });
}
module.exports = app;
