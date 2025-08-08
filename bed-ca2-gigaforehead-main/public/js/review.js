document.addEventListener("DOMContentLoaded", function () {
  const currentUrl = getCurrentUrl();
  const token = localStorage.getItem("token");
  const reviewForm = document.getElementById("reviewForm");
  const reviewMessage = document.getElementById("reviewMessage");
  const reviewsContainer = document.getElementById("reviewsContainer");

  let userId = null;

  // Check login status
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      userId = payload.userId;
    } catch (err) {
      console.error("Invalid token:", err);
      localStorage.removeItem("token");
    }
  }

  // Hide review form if user is not logged in
  if (!userId && reviewForm) {
    reviewForm.classList.add("d-none");
  }

  // Load reviews for everyone
  fetch(currentUrl + "/api/reviews")
    .then((res) => res.json())
    .then((reviews) => {
      reviews.forEach((review) => {
        const div = document.createElement("div");
        div.className = "col-md-6";
        div.innerHTML = `
          <div class="card">
            <div class="card-body">
              <h5 class="card-title">${review.title}</h5>
              <h6 class="card-subtitle mb-2 text-muted">
                By ${review.username} – ${"⭐".repeat(review.rating)} (${review.rating}/5)
              </h6>
              <p class="card-text">${review.content}</p>
              <small class="text-muted">${new Date(review.created_at).toLocaleString()}</small>
            </div>
          </div>
        `;
        reviewsContainer.appendChild(div);
      });
    })
    .catch((err) => console.error("Error loading reviews:", err));

  // Submit form
  reviewForm?.addEventListener("submit", function (e) {
    e.preventDefault();

    if (!userId) {
      alert("Please log in to submit a review.");
      return;
    }

    const data = {
      title: document.getElementById("title").value.trim(),
      content: document.getElementById("content").value.trim(),
      rating: document.getElementById("rating").value,
    };

    const callback = (status, response) => {
      reviewMessage.classList.remove("d-none");
      reviewMessage.className = "mt-3 alert " + (status === 201 ? "alert-success" : "alert-danger");
      reviewMessage.textContent = response.message || "Submission failed.";

      if (status === 201) {
        reviewForm.reset();

        const div = document.createElement("div");
        div.className = "col-md-6";
        div.innerHTML = `
          <div class="card">
            <div class="card-body">
              <h5 class="card-title">${response.title}</h5>
              <h6 class="card-subtitle mb-2 text-muted">
                ${"⭐".repeat(response.rating)} (${response.rating}/5)
              </h6>
              <p class="card-text">${response.content}</p>
              <small class="text-muted">${new Date().toLocaleString()}</small>
            </div>
          </div>
        `;
        reviewsContainer.prepend(div);
      }
    };

    // Follow YOUR fetchMethod format
    fetchMethod(currentUrl + "/api/reviews", callback, "POST", data, token);
  });
});
