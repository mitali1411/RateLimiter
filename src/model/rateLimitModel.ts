import type mysql2 = require("mysql2");
const db = require('../config/db_config');

export interface RateLimitRecord {
    identifier: String;
    type: 'USER' | 'IP';
    request_count: number;
    window_start: number
}

// Find Record
const findRecord = async(identifier: string, type: "USER" | "IP"): Promise<RateLimitRecord | null> => {
    const [rows] = await db.execute(
        "SELECT * FROM rate_limits WHERE identifier = ? AND type = ?", 
        [identifier, type]
    ) as [RateLimitRecord[], any];
    return rows.length ? rows[0] : null;
}

// Create Record
const createRecord = async(identifier: string, type: "USER" | "IP", currentTime: number): Promise<void> => {
    await db.execute(
        "INSERT INTO rate_limits (identifier, type, request_count, window_start) VALUES (?, ?, ?, ?)",
    [identifier, type, 1, currentTime]
    ) as [mysql2.ResultSetHeader, any];
}

// Reset Record
const resetRecord = async(identifier: string, type: 'USER' | "IP", currentTime:number): Promise<void> => {
    await db.execute(
        "UPDATE rate_limits SET request_count = ?, window_start = ? WHERE identifier = ? AND type = ?",
        [1, currentTime, identifier, type]
    ) as [mysql2.ResultSetHeader, any];
}

// Increment Request Conuter
const incrementRecord = async(identifier: string, type: 'USER' | "IP", currentTime:number):Promise<void> => {
    await db.execute(
        "UPDATE rate_limits SET request_count = request_count + 1 WHERE identifier = ? AND type = ?",
        [identifier, type]
    ) as [mysql2.ResultSetHeader, any];
}

module.exports = {findRecord, createRecord, resetRecord, incrementRecord}   
