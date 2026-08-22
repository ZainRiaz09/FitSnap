export const ADMIN_SESSION_KEY = "fitsnap_admin_session";

export const isAdminSessionActive = () => localStorage.getItem(ADMIN_SESSION_KEY) === "ok";
