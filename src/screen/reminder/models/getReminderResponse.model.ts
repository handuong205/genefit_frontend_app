
export type MealTime = 'BREAKFAST' | 'LUNCH' | 'DINNER';

export type Reminder = {
    reminderId: number;
    userId: number;
    mealTime: MealTime;
    reminderTime: string; // hh:mm format
    enabled: boolean;
    createdAt: string;
    updatedAt: string;
};

