import { Request, Response } from "express";

const getData = async(req: Request, res: Response) => {
    try {
        const data = {
            id: 1,
            name: "Sample Data",
            timestamp: Date.now()
        };
        res.status(200).json({
        success: true,
        message: "Here is your data!",
        data: data
    })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Internal Server Error"
        })
    }
}
export {getData};

