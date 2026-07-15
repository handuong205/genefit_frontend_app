import { JwtPayload } from "@/model/auth/jwtPayload";
import { jwtDecode } from "jwt-decode";

export const decodeToken = (
  token: string
): JwtPayload => {
  return jwtDecode<JwtPayload>(token);
};