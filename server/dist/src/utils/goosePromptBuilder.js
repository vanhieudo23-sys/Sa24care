"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildPrompt = void 0;
const buildPrompt = (intent, params) => {
    switch (intent) {
        case 'invoice_preparation':
            return `Generate a JSON invoice for client ${params.clientId} for month ${params.month}.
Return fields: invoiceId, total, lines[{description, qty, unitPrice, amount}].`;
        case 'monthly_planning':
            return `Create a monthly planning JSON for ${params.month} including all scheduled OPAS and private prestations. Include patient name, date, service type, and duration.`;
        case 'salary_preparation':
            return `Generate a payroll JSON for the month ${params.month}. Include employeeId, baseSalary, bonuses, deductions, and netSalary.`;
        case 'hiring_document':
            return `Create a hiring agreement document (JSON) for new employee ${params.employeeName} starting on ${params.startDate}. Include role, salary, probation period, and benefits.`;
        default:
            return '';
    }
};
exports.buildPrompt = buildPrompt;
