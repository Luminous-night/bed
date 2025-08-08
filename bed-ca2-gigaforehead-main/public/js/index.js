document.addEventListener("DOMContentLoaded", function () {
  const currentUrl = getCurrentUrl();
  const token = localStorage.getItem("token");

  const joinGuildForm = document.getElementById("joinGuildForm");
  const guildSelect = document.getElementById("guildSelect");
  const joinGuildMessage = document.getElementById("joinGuildMessage");
  const joinGuildContainer = document.querySelector(".join-guild-container");
  const exploreSection = document.getElementById("explore");

  let userId = null;

  console.log("[Init] Token found:", token ? "Yes" : "No");

  // Always populate guild dropdown
  fetch(currentUrl + "/api/guilds")
    .then((res) => res.json())
    .then((guilds) => {
      console.log("[Guilds] Loaded:", guilds);
      guildSelect.innerHTML = `<option value="">Select a guild</option>`;
      guilds.forEach((guild) => {
        const option = document.createElement("option");
        option.value = guild.id;
        option.textContent = guild.name;
        guildSelect.appendChild(option);
      });
    })
    .catch((err) => {
      console.error("[Guilds] Error loading guilds:", err);
    });

  // Check login and fetch actual user data
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      userId = payload.userId;
      console.log("[Token] Decoded:", payload);

      fetch(currentUrl + `/api/users/${userId}`, {
        headers: {
          Authorization: "Bearer " + token,
        },
      })
        .then((res) => {
          console.log("[User Fetch] Response status:", res.status);
          return res.json();
        })
        .then((user) => {
          console.log("[User Fetch] User data from backend:", user);

          if (user.guild_id) {
            console.log("[User Status] User is in a guild");
            console.log("[Guild Name]", user.guild_name);
            if (exploreSection) exploreSection.classList.remove("d-none");
            if (joinGuildContainer) joinGuildContainer.classList.add("d-none");

              const guildHeading = document.getElementById("guildHeading");
              if (guildHeading && user.guild_name) {
                  guildHeading.textContent = `Explore your guild: ${user.guild_name}`;
              }
          } else {
            console.log("[User Status] 🚫 User NOT in a guild");
            if (exploreSection) exploreSection.classList.add("d-none");
            if (joinGuildContainer) joinGuildContainer.classList.remove("d-none");
          }
        })
        .catch((err) => {
          console.error("[User Fetch] Error:", err);
          localStorage.removeItem("token");
        });
    } catch (err) {
      console.error("[Token] Invalid token:", err);
      localStorage.removeItem("token");
    }
  } else {
    console.log("[User Status] 👤 Not logged in");
    if (exploreSection) exploreSection.classList.add("d-none");
    if (joinGuildContainer) joinGuildContainer.classList.remove("d-none");
  }

  // Handle join form submission
  joinGuildForm.addEventListener("submit", function (e) {
    e.preventDefault();

    console.log("[Join Guild] Form submitted");

    if (!token) {
      alert("You must be logged in to join a guild.");
      window.location.href = "login.html";
      return;
    }

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      userId = payload.userId;
      console.log("[Join Guild] Using user ID:", userId);
    } catch (err) {
      console.error("[Join Guild] Invalid token:", err);
      alert("Invalid login. Please log in again.");
      localStorage.removeItem("token");
      window.location.href = "login.html";
      return;
    }

    const selectedGuildId = guildSelect.value;
    console.log("[Join Guild] Selected Guild ID:", selectedGuildId);

    const callback = (status, response) => {
      console.log("[Join Guild] Response status:", status);
      console.log("[Join Guild] Response data:", response);

      joinGuildMessage.classList.remove("d-none");
      joinGuildMessage.className = "mt-3 alert " + (status === 200 ? "alert-success" : "alert-danger");
      joinGuildMessage.textContent = response.message || "Failed to join guild.";

      if (status === 200) {
        joinGuildForm.reset();
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
    };

    fetchMethod(currentUrl + `/api/guilds/${userId}/join-guild/${selectedGuildId}`, callback, "POST", null, token);
  });
});
