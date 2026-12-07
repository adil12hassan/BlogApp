import { apiRequest } from "../../services/apiClient.js";
const recorded = new Set();
export function recordReadingOnce(userId, blogId) {
  const key = `${userId}:${blogId}`;
  if (recorded.has(key)) return;
  recorded.add(key);
  apiRequest(`/users/me/history/${blogId}`, { method: "POST" }).catch(() =>
    recorded.delete(key),
  );
}
