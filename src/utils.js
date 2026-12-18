export const logout = () => { localStorage.removeItem("nd_admin_session"); window.location.assign("/admin/"); };
