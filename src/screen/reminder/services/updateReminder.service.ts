import { axiosClient } from "@/api/axios";
import { updateReminderBody } from "../models/updateReminder.mode";

export const updateReminder = async (reminderId: number, body: updateReminderBody) => {
    try {
        const res = await axiosClient.put(`/api/meal-reminders/${reminderId}`, body);
        if(res.status === 200) {
            return res.data
        }
    } catch (error) {
        console.error('Error in updateReminder:', error);
        throw new Error(
            'An error occurred while updating the reminder. Please try again later.'
        );
    }
};