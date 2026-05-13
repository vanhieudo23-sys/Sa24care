"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSchedules = exports.getCompetencies = exports.getHRStats = exports.updateInterview = exports.createInterview = exports.getInterviews = exports.reviewTrainingRequest = exports.getTrainingRequests = exports.createTrainingRequest = exports.getTrainingCatalog = exports.reviewAbsenceRequest = exports.createAbsence = exports.getAbsences = exports.updateEmployee = exports.createEmployee = exports.getEmployeeById = exports.getAllEmployees = void 0;
const prisma_1 = require("../utils/prisma");
const ITEMS_PER_PAGE = 20;
// ==================== EMPLOYEES / STAFF ====================
const getAllEmployees = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || ITEMS_PER_PAGE;
        const search = req.query.search || '';
        const status = req.query.status;
        const role = req.query.role;
        const where = {};
        if (status)
            where.status = status;
        if (role)
            where.role = { contains: role };
        if (search) {
            where.OR = [
                { firstName: { contains: search } },
                { lastName: { contains: search } },
                { email: { contains: search } },
            ];
        }
        const [employees, total] = await Promise.all([
            prisma_1.prisma.staff.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { lastName: 'asc' },
                include: { absences: { where: { status: 'pending' }, select: { id: true } }, availabilities: { where: { date: { gte: new Date() } }, take: 5 } }
            }),
            prisma_1.prisma.staff.count({ where }),
        ]);
        res.json({ data: employees, total, page, totalPages: Math.ceil(total / limit) });
    }
    catch (error) {
        console.error('getAllEmployees error:', error);
        res.status(500).json({ error: 'Erreur lors du chargement des employés' });
    }
};
exports.getAllEmployees = getAllEmployees;
const getEmployeeById = async (req, res) => {
    try {
        const employee = await prisma_1.prisma.staff.findUnique({
            where: { id: req.params.id },
            include: {
                absences: { orderBy: { startDate: 'desc' }, take: 20 },
                appointments: { include: { patient: { select: { firstName: true, lastName: true } } }, orderBy: { date: 'desc' }, take: 30 },
                availabilities: { orderBy: { date: 'desc' }, take: 20 },
                shifts: { include: { tour: true }, orderBy: { date: 'desc' }, take: 20 },
                qualityAudits: true,
            },
        });
        if (!employee)
            return res.status(404).json({ error: 'Employé non trouvé' });
        res.json(employee);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors du chargement de l\'employé' });
    }
};
exports.getEmployeeById = getEmployeeById;
const createEmployee = async (req, res) => {
    try {
        const { firstName, lastName, email, phone, role, contractType, rate, baseSalary, entryDate, bankInfo } = req.body;
        if (!firstName || !lastName || !role) {
            return res.status(400).json({ error: 'Nom, prénom et rôle requis' });
        }
        const employee = await prisma_1.prisma.staff.create({
            data: { firstName, lastName, email, phone, role, contractType: contractType || 'CDI', rate: rate || 0, baseSalary: baseSalary || 0, entryDate: entryDate ? new Date(entryDate) : new Date(), bankInfo }
        });
        res.status(201).json(employee);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la création de l\'employé' });
    }
};
exports.createEmployee = createEmployee;
const updateEmployee = async (req, res) => {
    try {
        const employee = await prisma_1.prisma.staff.update({
            where: { id: req.params.id },
            data: req.body,
        });
        res.json(employee);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la mise à jour de l\'employé' });
    }
};
exports.updateEmployee = updateEmployee;
// ==================== ABSENCES ====================
const getAbsences = async (req, res) => {
    try {
        const { status, employeeId } = req.query;
        const where = {};
        if (status)
            where.status = status;
        if (employeeId)
            where.employeeId = employeeId;
        const absences = await prisma_1.prisma.absenceRequest.findMany({
            where,
            include: { employee: { select: { firstName: true, lastName: true, role: true } } },
            orderBy: { startDate: 'desc' },
        });
        res.json({ data: absences, total: absences.length });
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors du chargement des absences' });
    }
};
exports.getAbsences = getAbsences;
const createAbsence = async (req, res) => {
    try {
        const { employeeId, startDate, endDate, absenceType, reason, daysCount, medicalCertificateUrl } = req.body;
        if (!employeeId || !startDate || !endDate || !absenceType) {
            return res.status(400).json({ error: 'Champs obligatoires manquants' });
        }
        const absence = await prisma_1.prisma.absenceRequest.create({
            data: {
                employeeId, startDate: new Date(startDate), endDate: new Date(endDate),
                absenceType, reason, daysCount: daysCount || null, medicalCertificateUrl,
                status: 'pending',
            },
        });
        res.status(201).json(absence);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la création de l\'absence' });
    }
};
exports.createAbsence = createAbsence;
const reviewAbsenceRequest = async (req, res) => {
    try {
        const { request_id, status, admin_id, admin_name, admin_comment } = req.body;
        if (!request_id || !status || !admin_id) {
            return res.status(400).json({ error: 'Champs obligatoires manquants' });
        }
        const updateData = { status, approvedById: admin_id, approvalDate: new Date() };
        if (admin_comment)
            updateData.rejectionReason = admin_comment;
        const absence = await prisma_1.prisma.absenceRequest.update({
            where: { id: request_id },
            data: updateData,
        });
        if (status === 'approved') {
            await prisma_1.prisma.availability.create({
                data: {
                    employeeId: absence.employeeId,
                    date: absence.startDate,
                    reason: absence.absenceType,
                    isFullDay: true,
                    type: absence.absenceType === 'maladie' ? 'M' : absence.absenceType === 'vacances' ? 'V' : absence.absenceType === 'formation' ? 'F' : 'A',
                },
            });
        }
        res.json({ success: true, message: `Demande ${status === 'approved' ? 'approuvée' : 'refusée'}`, absence });
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors du traitement de l\'absence' });
    }
};
exports.reviewAbsenceRequest = reviewAbsenceRequest;
// ==================== TRAINING ====================
const getTrainingCatalog = async (req, res) => {
    try {
        const catalog = await prisma_1.prisma.trainingCatalog.findMany({ where: { isActive: true }, orderBy: { title: 'asc' } });
        res.json(catalog);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors du chargement du catalogue de formations' });
    }
};
exports.getTrainingCatalog = getTrainingCatalog;
const createTrainingRequest = async (req, res) => {
    try {
        const { employeeId, employeeName, catalogId, trainingTitle, category, provider, desiredDate, durationHours, costChf, justification, budgetYear } = req.body;
        if (!employeeId || !trainingTitle)
            return res.status(400).json({ error: 'Employé et titre requis' });
        const training = await prisma_1.prisma.trainingRequest.create({
            data: { employeeId, employeeName, catalogId, trainingTitle, category, provider, desiredDate: desiredDate ? new Date(desiredDate) : null, durationHours, costChf, justification, budgetYear, status: 'soumise' }
        });
        res.status(201).json(training);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la demande de formation' });
    }
};
exports.createTrainingRequest = createTrainingRequest;
const getTrainingRequests = async (req, res) => {
    try {
        const { status, employeeId } = req.query;
        const where = {};
        if (status)
            where.status = status;
        if (employeeId)
            where.employeeId = employeeId;
        const trainings = await prisma_1.prisma.trainingRequest.findMany({ where, orderBy: { id: 'desc' } });
        res.json(trainings);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors du chargement des demandes de formation' });
    }
};
exports.getTrainingRequests = getTrainingRequests;
const reviewTrainingRequest = async (req, res) => {
    try {
        const id = req.params.id;
        const { status, adminNotes, reviewedBy, approvedCostChf } = req.body;
        const training = await prisma_1.prisma.trainingRequest.update({
            where: { id },
            data: { status, adminNotes, reviewedBy, reviewedDate: new Date(), approvedCostChf },
        });
        res.json(training);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la révision de la demande de formation' });
    }
};
exports.reviewTrainingRequest = reviewTrainingRequest;
// ==================== INTERVIEWS ====================
const getInterviews = async (req, res) => {
    try {
        const { staffId, status } = req.query;
        const where = {};
        if (staffId)
            where.staffId = staffId;
        if (status)
            where.status = status;
        const audits = await prisma_1.prisma.qualityAudit.findMany({
            where: { ...where, type: 'INTERVIEW' },
            include: { staff: { select: { firstName: true, lastName: true, role: true } } },
            orderBy: { date: 'desc' },
        });
        res.json(audits);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors du chargement des entretiens' });
    }
};
exports.getInterviews = getInterviews;
const createInterview = async (req, res) => {
    try {
        const { staffId, title, description, findings, date } = req.body;
        if (!staffId || !title)
            return res.status(400).json({ error: 'Employé et titre requis' });
        const interview = await prisma_1.prisma.qualityAudit.create({
            data: { staffId, title, type: 'INTERVIEW', status: 'PLAN', description, findings, date: date ? new Date(date) : new Date() },
        });
        res.status(201).json(interview);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la création de l\'entretien' });
    }
};
exports.createInterview = createInterview;
const updateInterview = async (req, res) => {
    try {
        const interview = await prisma_1.prisma.qualityAudit.update({
            where: { id: req.params.id },
            data: req.body,
        });
        res.json(interview);
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors de la mise à jour de l\'entretien' });
    }
};
exports.updateInterview = updateInterview;
// ==================== HR STATS ====================
const getHRStats = async (req, res) => {
    try {
        const [totalStaff, activeStaff, pendingAbsences, ongoingTrainings, pendingRequests] = await Promise.all([
            prisma_1.prisma.staff.count(),
            prisma_1.prisma.staff.count({ where: { status: 'ACTIVE' } }),
            prisma_1.prisma.absenceRequest.count({ where: { status: 'pending' } }),
            prisma_1.prisma.trainingRequest.count({ where: { status: 'approuvee' } }),
            prisma_1.prisma.absenceRequest.count({ where: { status: 'pending' } }),
        ]);
        const absencesToday = await prisma_1.prisma.availability.count({
            where: { date: { gte: new Date(new Date().setHours(0, 0, 0, 0)) }, type: 'M' },
        });
        res.json({
            totalStaff, activeStaff, pendingAbsences, ongoingTrainings,
            pendingRequests, absencesToday,
        });
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors du chargement des statistiques RH' });
    }
};
exports.getHRStats = getHRStats;
// ==================== COMPETENCIES ====================
const getCompetencies = async (req, res) => {
    try {
        const staff = await prisma_1.prisma.staff.findMany({
            select: { id: true, firstName: true, lastName: true, role: true },
            orderBy: { lastName: 'asc' },
        });
        // Competences are stored in audits of type 'COMPETENCY'
        const competencies = await prisma_1.prisma.qualityAudit.findMany({
            where: { type: 'COMPETENCY' },
            include: { staff: true },
            orderBy: { date: 'desc' },
        });
        res.json({ staff, competencies });
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors du chargement des compétences' });
    }
};
exports.getCompetencies = getCompetencies;
// ==================== SCHEDULES ====================
const getSchedules = async (req, res) => {
    try {
        const { year, month } = req.query;
        const startDate = new Date(parseInt(year) || new Date().getFullYear(), parseInt(month) - 1 || new Date().getMonth(), 1);
        const endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0);
        const shifts = await prisma_1.prisma.shift.findMany({
            where: { date: { gte: startDate, lte: endDate } },
            include: { staff: true, tour: true },
            orderBy: { date: 'asc' },
        });
        const availabilities = await prisma_1.prisma.availability.findMany({
            where: { date: { gte: startDate, lte: endDate } },
            include: { employee: true },
        });
        res.json({ shifts, availabilities });
    }
    catch (error) {
        res.status(500).json({ error: 'Erreur lors du chargement des horaires' });
    }
};
exports.getSchedules = getSchedules;
