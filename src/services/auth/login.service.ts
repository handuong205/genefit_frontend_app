import { axiosClient } from "@/api/axios";

export const LoginService = async (data: { username: string; password: string }) => {
  try {
    const response = await axiosClient.post("/api/auth/login", data);
    if(response){
        return response.data.data;
    }
  } catch (error) {
    console.error("Login error:", error);
    throw new Error("An error occurred during get profile. Please try again later.");
  }
};

export const GoogleLoginService = async (idToken: string) => {
  const response = await axiosClient.post('/api/auth/google', {
    idToken,
  });

  return response.data.data;
};