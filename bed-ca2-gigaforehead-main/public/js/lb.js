document.addEventListener("DOMContentLoaded", function () {
  const currentUrl = getCurrentUrl();
  const token = localStorage.getItem("token");

  const guildLeaderboard = document.getElementById("guildLeaderboard");
  const userLeaderboard = document.getElementById("userLeaderboard");

  // Load top guilds (via modified getAllGuilds)
  fetch(currentUrl + "/api/guilds")
    .then(res => res.json())
    .then(guilds => {
      const top10 = guilds.slice(0, 10);
      top10.forEach((guild, index) => {
        const card = document.createElement("div");
        card.className = "leaderboard-card";
        card.innerHTML = `
          <div class="rank">#${index + 1}</div>
          <div class="name">${guild.name}</div>
          <div class="score">${guild.total_reputation} REP</div>
        `;
        guildLeaderboard.appendChild(card);
      });
    })
    .catch(err => console.error("Error loading guild leaderboard:", err));

});
