document.addEventListener("DOMContentLoaded", function () {
  const reportForm = document.getElementById("reportForm");
  const statusForm = document.getElementById("updateStatusForm");
  const vulnSelect = document.getElementById("vulnSelect");
  const reportSelect = document.getElementById("reportSelect");
  const reportStatus = document.getElementById("reportStatus");
  const updateStatusMsg = document.getElementById("updateStatusMsg");

  const currentUrl = getCurrentUrl();
  const token = localStorage.getItem("token");

  if (!token) {
    alert("You must be logged in to access this page.");
    window.location.href = "login.html";
    return;
  }

  let userId;
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    userId = payload.userId;
  } catch (err) {
    console.error("Invalid token:", err);
    alert("Invalid login. Please log in again.");
    localStorage.removeItem("token");
    window.location.href = "login.html";
    return;
  }

  const vulnMap = {};

  fetch(currentUrl + "/api/vulnerabilities")
    .then((res) => res.json())
    .then((vulnerabilities) => {
      vulnerabilities.forEach((vul) => {
        const option = document.createElement("option");
        option.value = vul.id;
        option.textContent = `${vul.type} (${vul.points} pts)`;
        vulnSelect.appendChild(option);
        vulnMap[vul.id] = vul.type;
      });
    })
    .catch((err) => {
      console.error("Error fetching vulnerabilities:", err);
      reportStatus.className = "alert alert-danger mt-3";
      reportStatus.textContent = "Failed to load vulnerabilities.";
      reportStatus.classList.remove("d-none");
    });

  fetch(currentUrl + "/api/users/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
    .then((res) => res.json())
    .then((user) => {
      userId = user.id;
      return fetch(currentUrl + "/api/reports", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    })
    .then((res) => res.json())
    .then((reports) => {
      reports.forEach((report) => {
        if (report.status === 0) { // Only show open reports
          const option = document.createElement("option");
          option.value = report.id;
          option.textContent = `${report.vulnerability_type} by ${report.username}`;
          reportSelect.appendChild(option);
        }
      });
    })
    .catch((err) => {
      console.error("Error fetching reports:", err);
    });

  reportForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const vulnerabilityId = parseInt(vulnSelect.value);
    const data = {
      user_id: userId,
      vulnerability_id: vulnerabilityId,
    };

    const callback = (status, response) => {
      if (status === 201) {
        reportStatus.className = "alert alert-success mt-3";
        reportStatus.textContent = "Report submitted successfully!";

        //Instantly add to update status dropdown
        const newOption = document.createElement("option");
        newOption.value = response.id;
        newOption.textContent = `${vulnMap[vulnerabilityId]} by You`;
        reportSelect.appendChild(newOption);
      } else {
        reportStatus.className = "alert alert-danger mt-3";
        reportStatus.textContent = response.message || "Failed to submit report.";
      }
      reportStatus.classList.remove("d-none");
    };

    fetchMethod(currentUrl + "/api/reports", callback, "POST", data, token);
  });

  statusForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const reportId = parseInt(reportSelect.value);
  const newStatus = document.getElementById("statusSelect").value;

  const data = {
    report_id: reportId,
    status: newStatus,
    user_id: userId
  };

    const callback = (status, response) => {
      if (status === 200) {
        updateStatusMsg.className = "alert alert-success mt-3";
        updateStatusMsg.textContent = "Report status updated successfully!";

        const selectedOption = reportSelect.querySelector(`option[value="${reportId}"]`);
        if (selectedOption) {
          selectedOption.remove();
        }
      } else {
        updateStatusMsg.className = "alert alert-danger mt-3";
        updateStatusMsg.textContent = response.message || "Failed to update status.";
      }
      updateStatusMsg.classList.remove("d-none");
    };

    fetchMethod(currentUrl + `/api/reports/${reportId}`, callback, "PUT", data, token);
  });

});
