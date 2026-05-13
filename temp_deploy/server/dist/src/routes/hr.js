"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const hr_controller_1 = require("../controllers/hr.controller");
const router = (0, express_1.Router)();
router.use(auth_1.authenticateJWT);
// Stats
router.get('/stats', hr_controller_1.getHRStats);
// Employees
router.get('/employees', hr_controller_1.getAllEmployees);
router.get('/employees/:id', hr_controller_1.getEmployeeById);
router.post('/employees', hr_controller_1.createEmployee);
router.put('/employees/:id', hr_controller_1.updateEmployee);
// Absences
router.get('/absences', hr_controller_1.getAbsences);
router.post('/absences', hr_controller_1.createAbsence);
router.put('/absences/review', hr_controller_1.reviewAbsenceRequest);
// Training
router.get('/training/catalog', hr_controller_1.getTrainingCatalog);
router.get('/training/requests', hr_controller_1.getTrainingRequests);
router.post('/training/requests', hr_controller_1.createTrainingRequest);
router.put('/training/requests/:id/review', hr_controller_1.reviewTrainingRequest);
// Interviews
router.get('/interviews', hr_controller_1.getInterviews);
router.post('/interviews', hr_controller_1.createInterview);
router.put('/interviews/:id', hr_controller_1.updateInterview);
// Competencies & Schedules
router.get('/competencies', hr_controller_1.getCompetencies);
router.get('/schedules', hr_controller_1.getSchedules);
exports.default = router;
