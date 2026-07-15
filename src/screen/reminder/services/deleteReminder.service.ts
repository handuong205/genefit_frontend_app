import { axiosClient } from "@/api/axios";

export const deleteReminderService = async (reminderId: number) => {
    try {
        const res = await axiosClient.delete(`/api/meal-reminders/${reminderId}`);
        if(res.status === 200) {
            return res.data
        }
    } catch (error) {
        console.error('Error in deleteReminderService:', error);
        throw new Error(
            'An error occurred while deleting the reminder. Please try again later.'
        );
    }
};