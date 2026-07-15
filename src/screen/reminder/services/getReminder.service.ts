import { axiosClient } from "@/api/axios";

export const getReminderService = async () => {
    try {
        const res = await axiosClient.get(`/api/meal-reminders`);
        if(res.data) {
            return res.data
        }
    } catch (error) {
        console.error('Error in getReminderService:', error);
        throw new Error(
            'An error occurred while fetching the reminder data. Please try again later.'
        );
    }
};