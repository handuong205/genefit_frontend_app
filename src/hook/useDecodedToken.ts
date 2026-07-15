// src/hooks/useDecodedToken.ts

import { useMemo } from "react";
import { jwtDecode } from "jwt-decode";
import { JwtPayload } from "@/model/auth/jwtPayload";

export const useDecodedToken = (
  token?: string | null
) => {
  return useMemo(() => {
    if (!token) return null;

    try {
      return jwtDecode<JwtPayload>(token);
    } catch (error) {
      console.error("Invalid token:", error);
      return null;
    }
  }, [token]);
};