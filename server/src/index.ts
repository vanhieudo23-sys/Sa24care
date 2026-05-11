import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import patientRoutes from './routes/patients';
import planningRoutes from './routes/planning';
import billingRoutes from './routes/billing';
import staffRoutes from './routes/staff';
import accountingRoutes from './routes/accounting';
import opasRoutes from './routes/opas';
import userRoutes from './routes/users';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/planning', planningRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/accounting', accountingRoutes);
app.use('/api/opas', opasRoutes);
app.use('/api/users', userRoutes);

// Basic health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Health check remains available at /health

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Démarrage du serveur uniquement si lancé directement et non intégré
if (process.env.NODE_ENV !== 'production' && !process.env.INTEGRATED) {
  app.listen(PORT, () => {
    console.log(`🚀 Serveur de développement actif sur le port ${PORT}`);
  });
}

export default app;
