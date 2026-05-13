"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.submitSupplyOrderCtrl = exports.getAdvancesCtrl = exports.saveAdvanceCtrl = exports.saveParkingCtrl = exports.saveKMCtrl = exports.getStaffTrackingCtrl = exports.saveTransferCtrl = exports.saveObservationCtrl = exports.saveTracking = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const saveTracking = async (req, res) => {
    try {
        const { prestationId, patientId, actualStartTime, actualEndTime, actualDuration, vitalSigns, observation, status, notes, photo } = req.body;
        let trackingRecord = await prisma.travelTracking.findFirst({
            where: { prestationId },
        });
        if (trackingRecord) {
            await prisma.travelTracking.update({
                where: { id: trackingRecord.id },
                data: {
                    status: status || 'active',
                    startTime: actualStartTime ? new Date(`2026-01-01T${actualStartTime}:00`) : undefined,
                    endTime: actualEndTime ? new Date(`2026-01-01T${actualEndTime}:00`) : undefined,
                    durationMinutes: actualDuration || undefined,
                    notes: notes || observation || undefined,
                },
            });
        }
        else {
            await prisma.travelTracking.create({
                data: {
                    employeeId: req.user?.userId || 'unknown',
                    prestationId,
                    patientId: patientId || null,
                    patientName: null,
                    status: status || 'active',
                    startTime: actualStartTime ? new Date(`2026-01-01T${actualStartTime}:00`) : new Date(),
                    endTime: actualEndTime ? new Date(`2026-01-01T${actualEndTime}:00`) : null,
                    durationMinutes: actualDuration || null,
                    notes: notes || observation || null,
                },
            });
        }
        if (vitalSigns && patientId) {
            const vitals = [];
            if (vitalSigns.temperature)
                vitals.push({ type: 'TEMP', value: `${vitalSigns.temperature}°C`, patientId, date: new Date() });
            if (vitalSigns.bloodPressure)
                vitals.push({ type: 'BP', value: vitalSigns.bloodPressure, patientId, date: new Date() });
            if (vitalSigns.heartRate)
                vitals.push({ type: 'PULSE', value: `${vitalSigns.heartRate} bpm`, patientId, date: new Date() });
            if (vitalSigns.oxygenSaturation)
                vitals.push({ type: 'SPO2', value: `${vitalSigns.oxygenSaturation}%`, patientId, date: new Date() });
            if (vitalSigns.weight)
                vitals.push({ type: 'WEIGHT', value: `${vitalSigns.weight} kg`, patientId, date: new Date() });
            for (const v of vitals) {
                await prisma.vitalSign.create({ data: v });
            }
        }
        if (observation && patientId) {
            await prisma.observation.create({
                data: {
                    content: observation,
                    author: req.user?.name || 'Soignant',
                    patientId,
                },
            });
        }
        if (observation || vitalSigns) {
            await prisma.clinicalObservation.create({
                data: {
                    patientId: patientId || '',
                    observedById: req.user?.userId || 'unknown',
                    date: new Date(),
                    category: 'daily_visit',
                    observation: observation || 'Signes vitaux relevés',
                    severity: 'normal',
                    attachments: photo || undefined,
                },
            });
        }
        res.status(200).json({ success: true, message: 'Tracking saved' });
    }
    catch (error) {
        console.error('Error saving tracking:', error);
        res.status(500).json({ error: 'Failed to save tracking data' });
    }
};
exports.saveTracking = saveTracking;
const saveObservationCtrl = async (req, res) => {
    try {
        const { prestationId, patientId, vitalSigns, observation, photo } = req.body;
        if (vitalSigns && patientId) {
            const vitals = [];
            if (vitalSigns.temperature)
                vitals.push({ type: 'TEMP', value: `${vitalSigns.temperature}°C`, patientId, date: new Date() });
            if (vitalSigns.bloodPressure)
                vitals.push({ type: 'BP', value: vitalSigns.bloodPressure, patientId, date: new Date() });
            if (vitalSigns.heartRate)
                vitals.push({ type: 'PULSE', value: `${vitalSigns.heartRate} bpm`, patientId, date: new Date() });
            if (vitalSigns.oxygenSaturation)
                vitals.push({ type: 'SPO2', value: `${vitalSigns.oxygenSaturation}%`, patientId, date: new Date() });
            if (vitalSigns.weight)
                vitals.push({ type: 'WEIGHT', value: `${vitalSigns.weight} kg`, patientId, date: new Date() });
            for (const v of vitals) {
                await prisma.vitalSign.create({ data: v });
            }
        }
        if (observation && patientId) {
            await prisma.observation.create({
                data: { content: observation, author: req.user?.name || 'Soignant', patientId },
            });
        }
        if ((observation || vitalSigns) && patientId) {
            await prisma.clinicalObservation.create({
                data: {
                    patientId,
                    observedById: req.user?.userId || 'unknown',
                    date: new Date(),
                    category: 'daily_visit',
                    observation: observation || 'Signes vitaux relevés',
                    severity: 'normal',
                    attachments: photo || undefined,
                },
            });
        }
        const trackingRecord = await prisma.travelTracking.findFirst({ where: { prestationId } });
        if (trackingRecord) {
            await prisma.travelTracking.update({
                where: { id: trackingRecord.id },
                data: { status: 'validated' },
            });
        }
        res.status(200).json({ success: true, message: 'Observation saved' });
    }
    catch (error) {
        console.error('Error saving observation:', error);
        res.status(500).json({ error: 'Failed to save observation' });
    }
};
exports.saveObservationCtrl = saveObservationCtrl;
const saveTransferCtrl = async (req, res) => {
    try {
        const { prestationId, patientId, targetCaregiverId, targetCaregiverName, notes } = req.body;
        if (patientId) {
            await prisma.observation.create({
                data: {
                    content: `[TRANSFERT] Prestation transférée à ${targetCaregiverName}${notes ? ` — ${notes}` : ''}`,
                    author: req.user?.name || 'Soignant',
                    patientId,
                },
            });
        }
        res.status(200).json({ success: true, message: 'Transfer saved' });
    }
    catch (error) {
        console.error('Error saving transfer:', error);
        res.status(500).json({ error: 'Failed to save transfer' });
    }
};
exports.saveTransferCtrl = saveTransferCtrl;
const getStaffTrackingCtrl = async (req, res) => {
    try {
        const { staffId } = req.params;
        const { date } = req.query;
        const records = await prisma.travelTracking.findMany({
            where: { employeeId: staffId, ...(date ? { startTime: { gte: new Date(date) } } : {}) },
            orderBy: { startTime: 'asc' },
        });
        res.status(200).json(records);
    }
    catch (error) {
        console.error('Error fetching tracking:', error);
        res.status(500).json({ error: 'Failed to fetch tracking data' });
    }
};
exports.getStaffTrackingCtrl = getStaffTrackingCtrl;
const saveKMCtrl = async (req, res) => {
    try {
        const { employeeId, employeeName, date, distanceKm, comment, patientId, patientName } = req.body;
        const record = await prisma.travelTracking.create({
            data: {
                employeeId,
                employeeName: employeeName || null,
                patientId: patientId || null,
                patientName: patientName || null,
                status: 'completed',
                startTime: new Date(date),
                endTime: new Date(date),
                distanceKm,
                notes: comment || null,
            },
        });
        res.status(201).json({ success: true, record });
    }
    catch (error) {
        console.error('Error saving KM:', error);
        res.status(500).json({ error: 'Failed to save KM data' });
    }
};
exports.saveKMCtrl = saveKMCtrl;
const saveParkingCtrl = async (req, res) => {
    try {
        const { employeeId, employeeName, date, amount, photo, comment } = req.body;
        const record = await prisma.avanceArgentPatient.create({
            data: {
                employeeId,
                patientId: employeeId,
                date: new Date(date),
                categorie: 'parking',
                montant: amount,
                ticketPhotoUrl: photo || null,
                commentaires: comment || null,
                status: 'en_attente',
            },
        });
        res.status(201).json({ success: true, record });
    }
    catch (error) {
        console.error('Error saving parking:', error);
        res.status(500).json({ error: 'Failed to save parking data' });
    }
};
exports.saveParkingCtrl = saveParkingCtrl;
const saveAdvanceCtrl = async (req, res) => {
    try {
        const { employeeId, patientId, patientName, date, categorie, montant, ticketPhotoUrl, commentaires } = req.body;
        const record = await prisma.avanceArgentPatient.create({
            data: {
                employeeId,
                patientId: patientId || employeeId,
                date: new Date(date),
                categorie: categorie || 'divers',
                montant,
                ticketPhotoUrl: ticketPhotoUrl || null,
                commentaires: commentaires || null,
                status: 'en_attente',
            },
        });
        res.status(201).json({ success: true, record });
    }
    catch (error) {
        console.error('Error saving advance:', error);
        res.status(500).json({ error: 'Failed to save advance data' });
    }
};
exports.saveAdvanceCtrl = saveAdvanceCtrl;
const getAdvancesCtrl = async (req, res) => {
    try {
        const { employeeId, startDate, endDate } = req.query;
        const where = {};
        if (employeeId)
            where.employeeId = employeeId;
        if (startDate || endDate) {
            where.date = {};
            if (startDate)
                where.date.gte = new Date(startDate);
            if (endDate)
                where.date.lte = new Date(endDate);
        }
        const records = await prisma.avanceArgentPatient.findMany({
            where,
            orderBy: { date: 'desc' },
        });
        res.json(records);
    }
    catch (error) {
        console.error('Error fetching advances:', error);
        res.status(500).json({ error: 'Failed to fetch advances' });
    }
};
exports.getAdvancesCtrl = getAdvancesCtrl;
const submitSupplyOrderCtrl = async (req, res) => {
    try {
        const { patientId, patientName, employeeId, employeeName, items, notes } = req.body;
        // Create the supply order
        const order = await prisma.supplyOrder.create({
            data: {
                patientId,
                patientName: patientName || null,
                orderedByEmployeeId: employeeId,
                orderedByEmployeeName: employeeName || null,
                orderDate: new Date(),
                deliveryDateRequested: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                status: 'draft',
                notes: notes || null,
            },
        });
        // Create items
        for (const item of items) {
            await prisma.supplyOrderItem.create({
                data: {
                    supplyOrderId: order.id,
                    productName: item.productName,
                    productType: item.productType || 'consommable',
                    quantity: item.quantity,
                    unit: item.unit || 'pièce',
                    comments: item.comments || null,
                },
            });
        }
        res.status(201).json({ success: true, order });
    }
    catch (error) {
        console.error('Error creating supply order:', error);
        res.status(500).json({ error: 'Failed to create supply order' });
    }
};
exports.submitSupplyOrderCtrl = submitSupplyOrderCtrl;
