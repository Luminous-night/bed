document.addEventListener("DOMContentLoaded", function () {
  const currentUrl = getCurrentUrl();
  const token = localStorage.getItem("token");
  const guildName = document.getElementById("guildName");
  const guildRank = document.getElementById("guildRank");
  const promoteBtn = document.getElementById("promoteBtn");
  const promoteMessage = document.getElementById("promoteMessage");
  const guildMembers = document.getElementById("guildMembers");

  let userId = null;
  let guildId = null;
  let userRankBefore = null;

  if (!token) {
    alert("Please log in to view your guild.");
    window.location.href = "login.html";
    return;
  }

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    userId = payload.userId;
    console.log("[Token] Decoded userId:", userId);
  } catch (err) {
    console.error("[Token Error]", err);
    alert("Invalid session. Please log in again.");
    localStorage.removeItem("token");
    window.location.href = "login.html";
    return;
  }

  const userCallback = (status, user) => {
    console.log("[User Fetch] Status:", status);
    if (status !== 200) {
      alert("Failed to load user profile.");
      return;
    }

    guildId = user.guild_id;
    userRankBefore = user.rank_name;
    guildName.textContent = user.guild_name || "None";
    guildRank.textContent = user.rank_name || "Unranked";

    if (!guildId) {
      promoteBtn.disabled = true;
      console.log("[Guild] User not in a guild");
      return;
    }

    const guildUsersCallback = (status, users) => {
      console.log("[Guild Users] Status:", status);
      if (status === 200) {
        guildMembers.innerHTML = "";
        users.forEach((u) => {
          const li = document.createElement("li");
          li.className = "list-group-item";
          li.textContent = `${u.username} - ${u.rank_name || "Unranked"}`;
          guildMembers.appendChild(li);
        });
      }
    };

    fetchMethod(`${currentUrl}/api/guilds/${guildId}/users`, guildUsersCallback, "GET", null, token);
  };

  fetchMethod(`${currentUrl}/api/users/me`, userCallback, "GET", null, token);

  promoteBtn.addEventListener("click", function () {
    const promoteCallback = (status, response) => {
      console.log("[Promote] Status:", status);
      promoteMessage.classList.remove("d-none", "alert-success", "alert-danger");

      if (status === 200 && response.new_rank_name) {
        promoteMessage.classList.add("alert-success");
        promoteMessage.textContent = response.message || "Promoted!";
        guildRank.textContent = response.new_rank_name;

        // Refresh member list to reflect updated rank
        const guildUsersCallback = (status, users) => {
          if (status === 200) {
            guildMembers.innerHTML = "";
            users.forEach((u) => {
              const li = document.createElement("li");
              li.className = "list-group-item";
              li.textContent = `${u.username} - ${u.rank_name || "Unranked"}`;
              guildMembers.appendChild(li);
            });
          }
        };
        fetchMethod(`${currentUrl}/api/guilds/${guildId}/users`, guildUsersCallback, "GET", null, token);
      } else {
        promoteMessage.classList.add("alert-danger");
        promoteMessage.textContent = response.message || "Promotion failed.";
      }
    };

    fetchMethod(`${currentUrl}/api/guilds/ranks/promote`, promoteCallback, "POST", { user_id: userId }, token);
  });
});
