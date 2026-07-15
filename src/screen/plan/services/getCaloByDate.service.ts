import { axiosClient } from "@/api/axios";


export const getCaloByDateService = async (date: string) => {
    try{
        const response = await axiosClient.get(`/api/daily-logs`, { params: { date } });
        // console.log("response", response);
        if(response.status === 200){
            // console.log(date);
            return response.data.data;
        }
    }catch(error: any){
        console.log("ERROR", error);
        console.log("STATUS", error?.response?.status);
        console.log("DATA", error?.response?.data);
        // throw error;
    }
};
