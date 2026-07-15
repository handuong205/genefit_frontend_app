import { axiosClient } from "@/api/axios";
import { createReminderBody } from "../models/createReminder.model";

export const createReminderService = async (body: createReminderBody) => {
    try {
        const res = await axiosClient.post(`/api/meal-reminders`, body);
        if(res.status === 200) {
            return res.data
        }
    } catch (error) {
        console.error('Error in createReminderService:', error);
        throw new Error(
            'An error occurred while creating the reminder. Please try again later.'
        );
    }
};