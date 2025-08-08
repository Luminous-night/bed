document.addEventListener("DOMContentLoaded", () => {
  // Get the token from localStorage
  const token = localStorage.getItem("token");

  // Get navbar buttons by ID
  const loginBtn = document.getElementById("loginButton");
  const registerBtn = document.getElementById("registerButton");
  const logoutBtn = document.getElementById("logoutButton");
  const profileBtn = document.getElementById("profileButton");

  // Toggle visibility based on login status
  if (token) {
    // Logged in: hide login/register, show logout/profile
    if (logoutBtn) logoutBtn.classList.remove("d-none");
    if (profileBtn) profileBtn.classList.remove("d-none");
    if (loginBtn) loginBtn.classList.add("d-none");
    if (registerBtn) registerBtn.classList.add("d-none");
  } else {
    // Not logged in: show login/register, hide logout/profile
    if (logoutBtn) logoutBtn.classList.add("d-none");
    if (profileBtn) profileBtn.classList.add("d-none");
    if (loginBtn) loginBtn.classList.remove("d-none");
    if (registerBtn) registerBtn.classList.remove("d-none");
  }

  // Logout functionality
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      // Remove token from storage
      localStorage.removeItem("token");
      // Redirect to login page
      window.location.href = "login.html";
    });
  }
});
