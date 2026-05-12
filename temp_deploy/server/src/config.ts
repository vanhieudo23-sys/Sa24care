import dotenv from 'dotenv';

dotenv.config();

export const GOOSE_BIN = process.env.GOOSE_BIN || './goose/bin/Goose.exe';
