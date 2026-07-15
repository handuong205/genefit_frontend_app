import { axiosClient } from '@/api/axios';

export const setEnableReminderService = async (reminderId: number, enabled: boolean) => {
  try {
    const response = await axiosClient.patch(`/api/meal-reminders/${reminderId}/toggle`, {
      enabled,
    });
    return response.data;
  } catch (error) {
    console.error('Error in setEnableReminderService:', error);
    throw new Error('An error occurred while updating the reminder. Please try again later.');
  }
};
