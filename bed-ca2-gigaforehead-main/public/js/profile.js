document.addEventListener("DOMContentLoaded", function () {
  const token = localStorage.getItem("token");
  const warningDiv = document.getElementById("profileWarning");
  const currentUrl = getCurrentUrl();

  if (!token) {
    window.location.href = "login.html";
    return;
  }

  const callback = (status, response) => {
    if (status === 200) {
      document.getElementById("displayUsername").innerText = "Username: " + response.username;
      document.getElementById("displayEmail").innerText = "Email: " + response.email;
      document.getElementById("displayReputation").innerText = "Reputation: " + response.reputation;
    } else {
      warningDiv.classList.remove("d-none");
      warningDiv.innerText = response.message || "Failed to load profile.";
    }
  };

  fetchMethod(currentUrl + "/api/users/me", callback, "GET", null, token);
});
