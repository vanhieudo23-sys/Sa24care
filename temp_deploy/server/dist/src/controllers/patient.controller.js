"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mergeDuplicatePatients = void 0;
const prisma_1 = require("../utils/prisma");
const logger_1 = require("../utils/logger");
const mergeDuplicatePatients = async (req, res) => {
    try {
        const { duplicateGroups, dryRun = true } = req.body;
        if (!duplicateGroups || !Array.isArray(duplicateGroups)) {
            return res.status(400).json({ error: 'duplicateGroups array is required' });
        }
        const results = [];
        await prisma_1.prisma.$transaction(async (tx) => {
            for (let i = 0; i < duplicateGroups.length; i++) {
                const group = duplicateGroups[i];
                if (!group.sourceId || !group.targetId) {
                    results.push({ groupIndex: i, sourceId: group.sourceId || '', targetId: group.targetId || '', merged: [], skipped: ['Invalid group data'] });
                    continue;
                }
                const source = await tx.patient.findUnique({ where: { id: group.sourceId } });
                const target = await tx.patient.findUnique({ where: { id: group.targetId } });
                if (!source || !target) {
                    results.push({ groupIndex: i, sourceId: group.sourceId, targetId: group.targetId, merged: [], skipped: ['Source or target patient not found'] });
                    continue;
                }
                if (dryRun) {
                    results.push({
                        groupIndex: i,
                        sourceId: group.sourceId,
                        targetId: group.targetId,
                        merged: [`Would merge ${source.firstName} ${source.lastName} into ${target.firstName} ${target.lastName}`],
                        skipped: [],
                    });
                    continue;
                }
                const mergedEntities = [];
                // Move medications
                const medsUpdated = await tx.medication.updateMany({
                    where: { patientId: group.sourceId },
                    data: { patientId: group.targetId },
                });
                if (medsUpdated.count > 0)
                    mergedEntities.push(`medications (${medsUpdated.count})`);
                // Move observations
                const obsUpdated = await tx.observation.updateMany({
                    where: { patientId: group.sourceId },
                    data: { patientId: group.targetId },
                });
                if (obsUpdated.count > 0)
                    mergedEntities.push(`observations (${obsUpdated.count})`);
                // Move vital signs
                const vitalsUpdated = await tx.vitalSign.updateMany({
                    where: { patientId: group.sourceId },
                    data: { patientId: group.targetId },
                });
                if (vitalsUpdated.count > 0)
                    mergedEntities.push(`vital signs (${vitalsUpdated.count})`);
                // Move appointments
                const apptUpdated = await tx.appointment.updateMany({
                    where: { patientId: group.sourceId },
                    data: { patientId: group.targetId },
                });
                if (apptUpdated.count > 0)
                    mergedEntities.push(`appointments (${apptUpdated.count})`);
                // Move invoices
                const invUpdated = await tx.invoice.updateMany({
                    where: { patientId: group.sourceId },
                    data: { patientId: group.targetId },
                });
                if (invUpdated.count > 0)
                    mergedEntities.push(`invoices (${invUpdated.count})`);
                // Move care contracts
                const contractsUpdated = await tx.careContract.updateMany({
                    where: { patientId: group.sourceId },
                    data: { patientId: group.targetId },
                });
                if (contractsUpdated.count > 0)
                    mergedEntities.push(`contracts (${contractsUpdated.count})`);
                // Move medical files
                const filesUpdated = await tx.medicalFile.updateMany({
                    where: { patientId: group.sourceId },
                    data: { patientId: group.targetId },
                });
                if (filesUpdated.count > 0)
                    mergedEntities.push(`medical files (${filesUpdated.count})`);
                // Mark source as inactive
                await tx.patient.update({
                    where: { id: group.sourceId },
                    data: { status: 'INACTIVE', notes: `Merged into patient ${group.targetId} (${target.firstName} ${target.lastName})` },
                });
                results.push({
                    groupIndex: i,
                    sourceId: group.sourceId,
                    targetId: group.targetId,
                    merged: mergedEntities,
                    skipped: [],
                });
                logger_1.logger.info(`Merged patient ${group.sourceId} into ${group.targetId}: ${mergedEntities.join(', ')}`);
            }
        });
        const summary = {
            success: true,
            dryRun,
            totalGroups: duplicateGroups.length,
            totalMerged: results.filter(r => r.merged.length > 0).length,
            results,
        };
        res.status(200).json(summary);
    }
    catch (error) {
        const msg = error instanceof Error ? error.message : 'Unknown error';
        logger_1.logger.error(`mergeDuplicatePatients error: ${msg}`);
        res.status(500).json({ error: 'Failed to merge patients', message: msg });
    }
};
exports.mergeDuplicatePatients = mergeDuplicatePatients;
