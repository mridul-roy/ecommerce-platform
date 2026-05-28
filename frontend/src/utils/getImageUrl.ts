import { BACKEND_URL } from "@/services/api";

export const getImageUrl = (url?: string) => {
  if (!url) return "";

  if (url.startsWith("http")) return url;

  return `${BACKEND_URL}${url}`;
};