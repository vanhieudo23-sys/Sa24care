import fs from 'fs';
import path from 'path';

const logDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir);
}

const logFile = path.join(logDir, 'server.log');

export const logger = {
  info: (message: string) => {
    const log = `[${new Date().toISOString()}] INFO: ${message}\n`;
    console.log(log.trim());
    fs.appendFileSync(logFile, log);
  },
  error: (message: string, stack?: string) => {
    const log = `[${new Date().toISOString()}] ERROR: ${message}${stack ? '\n' + stack : ''}\n`;
    console.error(log.trim());
    fs.appendFileSync(logFile, log);
  },
  warn: (message: string) => {
    const log = `[${new Date().toISOString()}] WARN: ${message}\n`;
    console.warn(log.trim());
    fs.appendFileSync(logFile, log);
  }
};
