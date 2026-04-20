import { getServerSession } from "next-auth/next";
import { authOptions } from "./auth-options";

export const getAuthSession = () => {
  return getServerSession(authOptions);
};
