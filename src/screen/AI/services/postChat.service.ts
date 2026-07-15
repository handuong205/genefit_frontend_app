import { axiosClient } from "@/api/axios";
import { ChatBody } from "../model/ChatBody.model";

export const postChatService = async (userId: string, body: ChatBody) => {
    try{
        const res = await axiosClient.post(`/api/chat/message/${userId}`, body);
        if(res.status === 200){
            return res.data;
        }
    } catch (error) {
        console.error('Error posting chat message:', error);
        throw error;
    }
}