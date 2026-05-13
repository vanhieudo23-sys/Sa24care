"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const logDir = path_1.default.join(process.cwd(), 'logs');
if (!fs_1.default.existsSync(logDir)) {
    fs_1.default.mkdirSync(logDir);
}
const logFile = path_1.default.join(logDir, 'server.log');
exports.logger = {
    info: (message) => {
        const log = `[${new Date().toISOString()}] INFO: ${message}\n`;
        console.log(log.trim());
        fs_1.default.appendFileSync(logFile, log);
    },
    error: (message, stack) => {
        const log = `[${new Date().toISOString()}] ERROR: ${message}${stack ? '\n' + stack : ''}\n`;
        console.error(log.trim());
        fs_1.default.appendFileSync(logFile, log);
    },
    warn: (message) => {
        const log = `[${new Date().toISOString()}] WARN: ${message}\n`;
        console.warn(log.trim());
        fs_1.default.appendFileSync(logFile, log);
    }
};
