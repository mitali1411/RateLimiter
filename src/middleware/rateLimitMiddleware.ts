import {Request, Response, NextFunction} from 'express'
const {findRecord, createRecord, resetRecord, incrementRecord} = require('../model/rateLimitModel');

const USER_LIMIT = 5;
const IP_LIMIT = 20;
const WINDOW_TIME = 60 * 1000;

// Check Limit
const checkLimit = async(identifier: string, type: 'USER' | "IP", limit: number, currentTime:number) => {
    const record = await findRecord(identifier, type);

    // If no record : create new
    if(!record){
        return await createRecord(identifier, type, currentTime);
    }

    // Time Difference
    const timeDifference = currentTime - record.window_start;

    if(timeDifference > WINDOW_TIME){
        return await resetRecord(identifier, type, currentTime);
    }

    if(record.request_count >= limit){  
        throw new Error(`${type} limit exceeded`)
    }

    // Otherwise Increment
    await incrementRecord(identifier, type)
}

const rateLimiter = async(
    req: Request, 
    res: Response, 
    next: NextFunction
) => {
    try {
        const userId = req.headers["userid"] as string;

        if(!userId){
           return res.status(400).json({msg: "UserId header required"})
        }

         // IP
        const ip = (req.headers["x-forwarded-for"] as string)?.split(',')[0] || req.socket.remoteAddress;

        // Current Time
        const currentTime = Date.now()

        // CHECK USER LIMIT
        await checkLimit(userId, "USER", USER_LIMIT, currentTime);

        // Check IP
        if(ip){
            await checkLimit(ip, "IP", IP_LIMIT, currentTime);
        }

        next();
    } catch (error: any) {
        if(error.message.includes("USER")){
            return res.status(429).json({msg: "User rate limit exceeded"})
        }

        if(error.message.includes("IP")){
            return res.status(429).json({msg: "IP rate limit exceeded"})
        }

        return res.status(500).json({msg: "Internal Server Error", error: error.message})
    }
};

module.exports = {rateLimiter}