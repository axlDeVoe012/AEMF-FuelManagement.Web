import axios from "axios";

// Create axios instance
const api = axios.create({
  baseURL: "https://localhost:7096/api", // backend base URL
  withCredentials: true, // send cookies (refresh token)
});

// Notification API calls
export const getAllNotifications = () => api.get("/notifications");
export const getUnreadNotifications = () => api.get("/notifications/unread");
export const markNotificationAsRead = (id) => api.put(`/notifications/${id}/read`);


export default api;
