document.addEventListener("DOMContentLoaded", function () {
  const loginForm = document.getElementById("loginForm");
  const warningCard = document.getElementById("warningCard");
  const warningText = document.getElementById("warningText");
  const currentUrl = getCurrentUrl();

  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    const data = {
      username: username,
      password: password,
    };

    const callback = (responseStatus, responseData) => {
      console.log("responseStatus:", responseStatus);
      console.log("responseData:", responseData);

      if (responseStatus === 200 && responseData.token) {
        // Save JWT token
        localStorage.setItem("token", responseData.token);

        // Redirect to profile page
        window.location.href = "profile.html";
      } else {
        // Show error message
        warningCard.classList.remove("d-none");
        warningText.innerText = responseData.message || "Login failed";
      }
    };

    // Send login request
    fetchMethod(currentUrl + "/api/users/login", callback, "POST", data);
  });
});
