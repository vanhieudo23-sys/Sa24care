"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const prisma_1 = require("../utils/prisma");
const router = (0, express_1.Router)();
// Get all OPAS (catalog + plans summary)
router.get('/', auth_1.authenticateJWT, async (req, res) => {
    try {
        const [catalog, plans] = await Promise.all([
            prisma_1.prisma.prestationOPAS.findMany({ orderBy: { code: 'asc' } }),
            prisma_1.prisma.planOPASPatient.findMany({ orderBy: { dateDebut: 'desc' }, take: 50 })
        ]);
        res.json({ catalog, plans });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch OPAS data' });
    }
});
// Get OPAS Catalog
router.get('/catalog', auth_1.authenticateJWT, async (req, res) => {
    try {
        const prestations = await prisma_1.prisma.prestationOPAS.findMany({
            orderBy: { code: 'asc' }
        });
        res.json(prestations);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch OPAS catalog' });
    }
});
// Get OPAS Plans for a patient
router.get('/plans/:patientId', auth_1.authenticateJWT, async (req, res) => {
    try {
        const plans = await prisma_1.prisma.planOPASPatient.findMany({
            where: { patientId: req.params.patientId },
            orderBy: { dateDebut: 'desc' }
        });
        res.json(plans);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch OPAS plans' });
    }
});
// Create new OPAS prestation entry
router.post('/', auth_1.authenticateJWT, async (req, res) => {
    const { code, intitule, typeLamalCategorie, category, quantiteParPeriode, typePeriode, dureeMinutesEstimee, remarques } = req.body;
    try {
        const prestation = await prisma_1.prisma.prestationOPAS.create({
            data: {
                code: code || String(Date.now()).slice(-6),
                intitule: intitule || category || 'Nouvelle prestation',
                typeLamalCategorie: typeLamalCategorie || category || 'A',
                quantiteParPeriode: quantiteParPeriode || 1,
                typePeriode: typePeriode || 'semaine',
                dureeMinutesEstimee: dureeMinutesEstimee || 30,
                remarques: remarques || ''
            }
        });
        res.status(201).json(prestation);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to create OPAS prestation' });
    }
});
// Create/Update OPAS Plan
router.post('/plans', auth_1.authenticateJWT, async (req, res) => {
    const { patientId, dateDebut, dateFin, motif, status, prestations } = req.body;
    try {
        const plan = await prisma_1.prisma.planOPASPatient.create({
            data: {
                patientId,
                dateDebut: new Date(dateDebut),
                dateFin: new Date(dateFin),
                status: status || 'brouillon',
                prestations: JSON.stringify(prestations)
            }
        });
        res.status(201).json(plan);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to save OPAS plan' });
    }
});
// GET /stats-ofs — Precise clinical stats for OFS reporting
router.get('/stats-ofs', auth_1.authenticateJWT, async (req, res) => {
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const yearStart = new Date(year, 0, 1);
    const yearEnd = new Date(year, 11, 31, 23, 59, 59);
    try {
        // 1. Fetch catalog for category mapping
        const catalog = await prisma_1.prisma.prestationOPAS.findMany();
        const catMap = new Map(catalog.map(c => [c.code, c.typeLamalCategorie]));
        // 2. Fetch all plans overlapping the year
        const plans = await prisma_1.prisma.planOPASPatient.findMany({
            where: {
                dateDebut: { lte: yearEnd },
                dateFin: { gte: yearStart }
            },
            include: {
                patient: true
            }
        });
        const stats = {
            totalPatients: 0,
            male: 0,
            female: 0,
            minA: 0,
            minB: 0,
            minC: 0,
            ageGroups: {
                '0-4': { h: 0, f: 0, minA: 0, minB: 0, minC: 0 },
                '5-19': { h: 0, f: 0, minA: 0, minB: 0, minC: 0 },
                '20-64': { h: 0, f: 0, minA: 0, minB: 0, minC: 0 },
                '65-79': { h: 0, f: 0, minA: 0, minB: 0, minC: 0 },
                '80+': { h: 0, f: 0, minA: 0, minB: 0, minC: 0 },
            }
        };
        const seenPatients = new Set();
        plans.forEach(plan => {
            const p = plan.patient;
            if (!p)
                return;
            const isFirstVisitForPatient = !seenPatients.has(p.id);
            if (isFirstVisitForPatient) {
                seenPatients.add(p.id);
                stats.totalPatients++;
                if (p.gender === 'M' || p.gender === 'Masculin')
                    stats.male++;
                else if (p.gender === 'F' || p.gender === 'Féminin')
                    stats.female++;
            }
            // Calculate age and determine group
            const dob = p.dob ? new Date(p.dob) : null;
            let ageGroupKey = '20-64';
            if (dob) {
                const age = year - dob.getFullYear();
                if (age <= 4)
                    ageGroupKey = '0-4';
                else if (age <= 19)
                    ageGroupKey = '5-19';
                else if (age <= 64)
                    ageGroupKey = '20-64';
                else if (age <= 79)
                    ageGroupKey = '65-79';
                else
                    ageGroupKey = '80+';
            }
            if (isFirstVisitForPatient) {
                if (p.gender === 'M' || p.gender === 'Masculin')
                    stats.ageGroups[ageGroupKey].h++;
                else
                    stats.ageGroups[ageGroupKey].f++;
            }
            // Calculate active weeks in this year
            const overlapStart = plan.dateDebut > yearStart ? plan.dateDebut : yearStart;
            const overlapEnd = plan.dateFin < yearEnd ? plan.dateFin : yearEnd;
            const weeksActive = Math.max(0, (overlapEnd.getTime() - overlapStart.getTime()) / (1000 * 60 * 60 * 24 * 7));
            // Parse and sum minutes
            try {
                const prestations = JSON.parse(plan.prestations || '[]');
                prestations.forEach((pr) => {
                    const category = catMap.get(pr.code) || 'C';
                    const weeklyMin = pr.minutesPerWeek || pr.dureeMinutesEstimee || 0;
                    const totalMin = Math.round(weeklyMin * weeksActive);
                    if (category === 'A') {
                        stats.minA += totalMin;
                        stats.ageGroups[ageGroupKey].minA += totalMin;
                    }
                    else if (category === 'B') {
                        stats.minB += totalMin;
                        stats.ageGroups[ageGroupKey].minB += totalMin;
                    }
                    else {
                        stats.minC += totalMin;
                        stats.ageGroups[ageGroupKey].minC += totalMin;
                    }
                });
            }
            catch (e) {
                console.error('Error parsing prestations for plan', plan.id, e);
            }
        });
        res.json(stats);
    }
    catch (error) {
        console.error('OFS Stats Error:', error);
        res.status(500).json({ error: 'Failed to calculate OFS statistics' });
    }
});
exports.default = router;
