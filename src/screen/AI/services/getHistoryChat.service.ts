import { axiosClient } from "@/api/axios";

export type HistoryChatParams = {
    cursor: number;
    pageSize: number;
}

export const getHistoryChatService = async (userId: string, params: HistoryChatParams) => {
    try {
        const res = await axiosClient.get(`/api/chat/history/${userId}`, {
            params: { ...params, userId }
        });
        if(res.status === 200){
            return res.data;
        }
        
    } catch (error) {
        console.error('Error fetching history chat:', error);
        throw error;
    }
};