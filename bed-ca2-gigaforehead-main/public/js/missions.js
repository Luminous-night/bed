document.addEventListener("DOMContentLoaded", function () {
    const currentUrl = getCurrentUrl();
    const token = localStorage.getItem("token");

    const missionList = document.getElementById("missionList");
    const missionMessage = document.getElementById("missionMessage");

    let userId;

    console.log("[Init] Token found:", token ? "Yes" : "No");

    if (!token) {
        alert("You must be logged in to access missions.");
        window.location.href = "login.html";
        return;
    }

    try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        userId = payload.userId;
        console.log("[Token] Decoded:", payload);
    } catch (err) {
        alert("Invalid session. Please log in again.");
        localStorage.removeItem("token");
        window.location.href = "login.html";
        return;
    }

    fetchMethod(
        currentUrl + "/api/guilds/missions",
        (status, missions) => {
            console.log("[Missions] Response status:", status);
            console.log("[Missions] Data:", missions);

            missionMessage.classList.remove("d-none");
            missionMessage.classList.remove("alert-success", "alert-info", "alert-danger");

            if (status !== 200 || !Array.isArray(missions)) {
                missionMessage.classList.add("alert", "alert-danger");
                missionMessage.textContent = "Failed to load missions.";
                return;
            }

            if (missions.length === 0) {
                missionMessage.classList.add("alert", "alert-danger");
                missionMessage.textContent = "No missions";
                return;
            }

            missionMessage.classList.add("d-none"); // hide alert since there are missions

            missions.forEach((mission) => {
                const col = document.createElement("div");
                col.className = "col-md-4";

                const card = document.createElement("div");
                card.className = "card h-100";

                const isCompleted = mission.completed;
                const buttonHtml = isCompleted
                    ? `<button class="btn btn-secondary" disabled>Achieved</button>`
                    : `<button class="btn btn-primary complete-btn" data-id="${mission.id}">Complete</button>`;

                card.innerHTML = `
                    <div class="card-body text-center">
                    <h5 class="card-title">${mission.name}</h5>
                    <p class="card-text">${mission.objective_type}</p>
                    <p class="card-text"><strong>Reward:</strong> ${mission.reward_points} pts</p>
                    ${buttonHtml}
                    </div>
                `;
                col.appendChild(card);
                missionList.appendChild(col);
            });

            document.querySelectorAll(".complete-btn").forEach((btn) => {
                btn.addEventListener("click", function () {
                    const missionId = this.getAttribute("data-id");

                    const data = {
                        user_id: userId,
                        mission_id: missionId,
                    };

                    fetchMethod(
                        currentUrl + "/api/guilds/missions/complete",
                        (status, response) => {
                            missionMessage.classList.remove("d-none", "alert-success", "alert-danger", "alert-info");

                            if (status === 200) {
                                if (response.message === "No mission rewards to collect.") {
                                    missionMessage.classList.add("alert", "alert-danger");
                                    missionMessage.textContent = response.message;
                                } else {
                                    missionMessage.classList.add("alert", "alert-success");
                                    missionMessage.textContent = response.message || "Mission completed!";

                                    // Replace the "Complete" button with "Achieved"
                                    const cardBody = this.closest(".card-body");
                                    if (cardBody) {
                                        this.remove(); // remove old button

                                        const achievedBtn = document.createElement("button");
                                        achievedBtn.className = "btn btn-secondary";
                                        achievedBtn.disabled = true;
                                        achievedBtn.textContent = "Achieved";

                                        cardBody.appendChild(achievedBtn);
                                    }
                                }
                            }
                            else {
                                missionMessage.classList.add("alert", "alert-danger");
                                missionMessage.textContent = response.message || "Mission completion failed.";
                            }
                        },
                        "POST",
                        data,
                        token
                    );
                });
            });
        },
        "GET",
        null,
        token
    );
});
