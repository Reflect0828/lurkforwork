// Main JavaScript file for LurkForWork

// API URL from config.js
// Make sure BACKEND_PORT is defined in config.js and loaded before this file
const API_URL = `http://localhost:${BACKEND_PORT}`;
console.log("API URL set to:", API_URL);

// DOM Elements
const loginScreen = document.getElementById("login-screen");
const registerScreen = document.getElementById("register-screen");
const homeScreen = document.getElementById("home-screen");
const errorPopup = document.getElementById("error-popup");
const errorMessage = document.getElementById("error-message");
const closeBtn = document.querySelector(".close-btn");

const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const logoutBtn = document.getElementById("logout-btn");

const showRegisterLink = document.getElementById("show-register");
const showLoginLink = document.getElementById("show-login");

// DOM Elements for Feed
const jobFeed = document.getElementById("job-feed");
const paginationControls = document.getElementById("pagination-controls");
const prevPageBtn = document.getElementById("prev-page");
const nextPageBtn = document.getElementById("next-page");

// DOM Elements for Comment Modal
const commentModal = document.getElementById("comment-modal");
const commentForm = document.getElementById("comment-form");
const commentText = document.getElementById("comment-text");
const commentJobId = document.getElementById("comment-job-id");
const closeModalBtn = document.querySelector(".close-modal");

// DOM Elements for Profile Screen
const profileScreen = document.getElementById("profile-screen");
const backToFeedBtn = document.getElementById("back-to-feed");
const profileLogoutBtn = document.getElementById("profile-logout-btn");

const profileImage = document.getElementById("profile-image");
const profileName = document.getElementById("profile-name");
const profileEmail = document.getElementById("profile-email");
const profileActions = document.getElementById("profile-actions");

const watchedCount = document.getElementById("watched-count");
const watchedByList = document.getElementById("watched-by-list");
const profileJobFeed = document.getElementById("profile-job-feed");

// DOM Elements for Edit Profile Modal
const editProfileModal = document.getElementById("edit-profile-modal");
const editProfileForm = document.getElementById("edit-profile-form");
const editName = document.getElementById("edit-name");
const editEmail = document.getElementById("edit-email");
const editPassword = document.getElementById("edit-password");
const editImage = document.getElementById("edit-image");
const closeEditModal = document.querySelector(".close-edit-modal");

// DOM Elements for Watch User Modal
const watchUserModal = document.getElementById("watch-user-modal");
const watchUserForm = document.getElementById("watch-user-form");
const watchEmail = document.getElementById("watch-email");
const closeWatchModal = document.querySelector(".close-watch-modal");

// DOM Elements for Add Job Modal
const addJobBtn = document.getElementById("add-job-btn");
const addJobModal = document.getElementById("add-job-modal");
const addJobForm = document.getElementById("add-job-form");
const jobTitle = document.getElementById("job-title");
const jobStartDate = document.getElementById("job-start-date");
const jobDescription = document.getElementById("job-description");
const jobImage = document.getElementById("job-image");
const closeAddJobModal = document.querySelector(".close-add-job-modal");

// DOM Elements for Update Job Modal
const updateJobModal = document.getElementById("update-job-modal");
const updateJobForm = document.getElementById("update-job-form");
const updateJobId = document.getElementById("update-job-id");
const updateJobTitle = document.getElementById("update-job-title");
const updateJobStartDate = document.getElementById("update-job-start-date");
const updateJobDescription = document.getElementById("update-job-description");
const updateJobImage = document.getElementById("update-job-image");
const closeUpdateJobModal = document.querySelector(".close-update-job-modal");

// Feed State
let currentFeedData = [];
let currentStartIndex = 0;
const jobsPerPage = 5;

// Helper Functions
const showError = (message) => {
  errorMessage.textContent = message;
  errorPopup.classList.remove("hidden");
};

const hideError = () => {
  errorPopup.classList.add("hidden");
};

const switchToRegister = () => {
  loginScreen.classList.add("hidden");
  registerScreen.classList.remove("hidden");
};

const switchToLogin = () => {
  registerScreen.classList.add("hidden");
  loginScreen.classList.remove("hidden");
};

const switchToHome = () => {
  loginScreen.classList.add("hidden");
  registerScreen.classList.add("hidden");
  homeScreen.classList.remove("hidden");
  profileScreen.classList.add("hidden");

  // Load feed when switching to home
  loadFeed();
};

const switchToProfile = () => {
  // Hide other screens
  loginScreen.classList.add("hidden");
  registerScreen.classList.add("hidden");
  homeScreen.classList.add("hidden");

  // Show profile screen
  profileScreen.classList.remove("hidden");
};

const logout = () => {
  // Clear the token from localStorage
  localStorage.removeItem("token");
  localStorage.removeItem("userId");

  // Return to login screen
  homeScreen.classList.add("hidden");
  profileScreen.classList.add("hidden");
  loginScreen.classList.remove("hidden");
};

// Set default date for job start date (today)
const setDefaultDate = () => {
  const today = new Date();
  const formattedDate = today.toISOString().substr(0, 10);
  jobStartDate.value = formattedDate;
  jobStartDate.min = formattedDate;
};

// API Functions
const loginUser = (email, password) => {
  console.log("Attempting to login with:", { email, password: "****" });

  return fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    credentials: "omit",
    body: JSON.stringify({ email, password }),
  })
    .then((response) => {
      console.log("Login response status:", response.status);
      if (!response.ok) {
        if (response.status === 400) {
          throw new Error("Invalid email or password. Please try again.");
        } else {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
      }
      return response.json().catch((err) => {
        console.error("Error parsing JSON:", err);
        throw new Error("Failed to parse server response");
      });
    })
    .then((data) => {
      console.log("Login response data:", data);
      if (!data || !data.token || !data.userId) {
        throw new Error(
          "Invalid response from server. Missing token or userId."
        );
      }
      return data;
    })
    .catch((error) => {
      console.error("Login error:", error);
      throw error;
    });
};

const registerUser = (email, name, password) => {
  console.log("Attempting to register with:", {
    email,
    name,
    password: "****",
  });
  console.log("Request URL:", `${API_URL}/auth/register`);

  return fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    credentials: "omit",
    body: JSON.stringify({ email, name, password }),
  })
    .then((response) => {
      console.log("Register response status:", response.status);

      // Check if the response is successful
      if (!response.ok) {
        if (response.status === 400) {
          throw new Error(
            "Email already exists. Please use a different email address."
          );
        } else {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
      }

      return response.json().catch((err) => {
        console.error("Error parsing JSON:", err);
        throw new Error("Failed to parse server response");
      });
    })
    .then((data) => {
      console.log("Register response data:", data);

      // Check if data contains token and userId
      if (!data || !data.token || !data.userId) {
        throw new Error(
          "Invalid response from server. Missing token or userId."
        );
      }

      return data;
    })
    .catch((error) => {
      console.error("Registration error:", error);
      throw error;
    });
};

// API Function to get user information
const fetchUserInfo = (userId) => {
  const token = localStorage.getItem("token");

  if (!token) {
    console.error("No token found, user must login");
    switchToLogin();
    return Promise.reject("Not authenticated");
  }

  console.log(`Fetching user info for ID: ${userId} (${typeof userId})`);

  console.log(
    "Current user data from localStorage:",
    localStorage.getItem("userData")
  );

  if (!userId || userId === "null" || userId === "undefined") {
    console.warn(`Invalid userId: ${userId}`);
    return Promise.resolve({ id: userId, name: `Unknown User` });
  }

  return fetch(`${API_URL}/user?userId=${userId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  })
    .then((response) => {
      if (!response.ok) {
        if (response.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("userId");
          switchToLogin();
          throw new Error("Session expired. Please login again.");
        } else {
          console.error(
            `Failed to fetch user ${userId} with status ${response.status}`
          );
          return { id: userId, name: `User ${userId}` };
        }
      }
      return response.json();
    })
    .then((userData) => {
      console.log(`User data for ID ${userId}:`, userData);

      if (!userData.name) {
        console.warn(`User ${userId} has no name in the response`);
        userData.name = `User ${userId}`;
      }

      return userData;
    })
    .catch((error) => {
      console.error(`Error fetching user info for ID ${userId}:`, error);
      return { id: userId, name: `User ${userId}` };
    });
};

// Fetch a user's profile
const fetchUserProfile = (userId) => {
  const token = localStorage.getItem("token");

  if (!token) {
    console.error("No token found, user must login");
    switchToLogin();
    return Promise.reject("Not authenticated");
  }

  return fetch(`${API_URL}/user?userId=${userId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  })
    .then((response) => {
      if (!response.ok) {
        if (response.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("userId");
          switchToLogin();
          throw new Error("Session expired. Please login again.");
        } else {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
      }

      return response.json();
    })
    .catch((error) => {
      console.error("Error fetching user profile:", error);
      throw error;
    });
};

function updateWatchersList(userData) {
  watchedByList.innerHTML = "";

  if (
    userData.usersWhoWatchMeUserIds &&
    userData.usersWhoWatchMeUserIds.length > 0
  ) {
    // Update count
    watchedCount.textContent = userData.usersWhoWatchMeUserIds.length;

    // Just display placeholder names since these aren't valid user IDs
    watchedByList.innerHTML = "";

    userData.usersWhoWatchMeUserIds.forEach((item, index) => {
      const listItem = document.createElement("li");
      listItem.innerHTML = `<span class="watcher-name">Watcher ${
        index + 1
      }</span>`;
      watchedByList.appendChild(listItem);
    });
  } else {
    watchedCount.textContent = "0";
    const listItem = document.createElement("li");
    listItem.textContent = "No watchers yet";
    watchedByList.appendChild(listItem);
  }
}

// Update user's profile
const updateUserProfile = (userData) => {
  const token = localStorage.getItem("token");

  if (!token) {
    console.error("No token found, user must login");
    switchToLogin();
    return Promise.reject("Not authenticated");
  }

  console.log("Sending profile update with data:", userData);

  return fetch(`${API_URL}/user`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(userData),
  })
    .then((response) => {
      if (!response.ok) {
        if (response.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("userId");
          switchToLogin();
          throw new Error("Session expired. Please login again.");
        } else {
          return response
            .json()
            .then((data) => {
              console.error("Error response data:", data);
              throw new Error(
                data.error || `HTTP error! Status: ${response.status}`
              );
            })
            .catch((err) => {
              throw new Error(`HTTP error! Status: ${response.status}`);
            });
        }
      }

      return response.json();
    })
    .catch((error) => {
      console.error("Error updating user profile:", error);
      throw error;
    });
};

// Watch/Unwatch a user
const watchUser = (email, turnon = true) => {
  const token = localStorage.getItem("token");

  if (!token) {
    console.error("No token found, user must login");
    switchToLogin();
    return Promise.reject("Not authenticated");
  }

  console.log(`Calling watch API with email: ${email}, turnon: ${turnon}`);

  return fetch(`${API_URL}/user/watch`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      email: email,
      turnon: turnon,
    }),
  })
    .then((response) => {
      console.log("Watch API response status:", response.status);

      if (!response.ok) {
        if (response.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("userId");
          switchToLogin();
          throw new Error("Session expired. Please login again.");
        } else if (response.status === 400) {
          return response.json().then((data) => {
            console.error("Watch API error:", data);
            throw new Error(data.error || "Bad request");
          });
        } else {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
      }

      return response.json();
    })
    .then((data) => {
      console.log("Watch API success response:", data);
      return data;
    })
    .catch((error) => {
      console.error("Error watching/unwatching user:", error);
      throw error;
    });
};

// API Function for Feed
const fetchFeed = (start = 0) => {
  const token = localStorage.getItem("token");

  if (!token) {
    console.error("No token found, user must login");
    switchToLogin();
    return Promise.reject("Not authenticated");
  }

  console.log("Fetching feed with start index:", start);

  return fetch(`${API_URL}/job/feed?start=${start}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  })
    .then((response) => {
      console.log("Feed response status:", response.status);

      if (!response.ok) {
        if (response.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("userId");
          switchToLogin();
          throw new Error("Session expired. Please login again.");
        } else {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
      }

      return response.json();
    })
    .then((data) => {
      console.log("Feed data received:", data);
      currentFeedData = data;
      return data;
    })
    .catch((error) => {
      console.error("Error fetching feed:", error);
      throw error;
    });
};

// Like/Unlike a job
const likeJob = (jobId, turnon = true) => {
  const token = localStorage.getItem("token");

  if (!token) {
    showError("You must be logged in to like jobs");
    return Promise.reject("Not authenticated");
  }

  return fetch(`${API_URL}/job/like`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      id: jobId,
      turnon: turnon,
    }),
  })
    .then((response) => {
      if (!response.ok) {
        if (response.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("userId");
          switchToLogin();
          throw new Error("Session expired. Please login again.");
        } else {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
      }

      return response.json();
    })
    .catch((error) => {
      console.error("Error liking job:", error);
      throw error;
    });
};

// Comment on a job
const commentOnJob = (jobId, comment) => {
  const token = localStorage.getItem("token");

  if (!token) {
    showError("You must be logged in to comment on jobs");
    return Promise.reject("Not authenticated");
  }

  return fetch(`${API_URL}/job/comment`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      id: jobId,
      comment: comment,
    }),
  })
    .then((response) => {
      if (!response.ok) {
        if (response.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("userId");
          switchToLogin();
          throw new Error("Session expired. Please login again.");
        } else {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
      }

      return response.json();
    })
    .catch((error) => {
      console.error("Error commenting on job:", error);
      throw error;
    });
};

// API Functions for Jobs

// Add a new job
const addJob = (jobData) => {
  const token = localStorage.getItem("token");

  if (!token) {
    console.error("No token found, user must login");
    switchToLogin();
    return Promise.reject("Not authenticated");
  }

  return fetch(`${API_URL}/job`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(jobData),
  })
    .then((response) => {
      if (!response.ok) {
        if (response.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("userId");
          switchToLogin();
          throw new Error("Session expired. Please login again.");
        } else {
          return response.json().then((data) => {
            throw new Error(
              data.error || `HTTP error! Status: ${response.status}`
            );
          });
        }
      }

      return response.json();
    })
    .catch((error) => {
      console.error("Error adding job:", error);
      throw error;
    });
};

// Update a job
const updateJob = (jobData) => {
  const token = localStorage.getItem("token");

  if (!token) {
    console.error("No token found, user must login");
    switchToLogin();
    return Promise.reject("Not authenticated");
  }

  return fetch(`${API_URL}/job`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(jobData),
  })
    .then((response) => {
      if (!response.ok) {
        if (response.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("userId");
          switchToLogin();
          throw new Error("Session expired. Please login again.");
        } else {
          return response.json().then((data) => {
            throw new Error(
              data.error || `HTTP error! Status: ${response.status}`
            );
          });
        }
      }

      return response.json();
    })
    .catch((error) => {
      console.error("Error updating job:", error);
      throw error;
    });
};

// Delete a job
const deleteJob = (jobId) => {
  const token = localStorage.getItem("token");

  if (!token) {
    console.error("No token found, user must login");
    switchToLogin();
    return Promise.reject("Not authenticated");
  }

  return fetch(`${API_URL}/job`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ id: jobId }),
  })
    .then((response) => {
      if (!response.ok) {
        if (response.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("userId");
          switchToLogin();
          throw new Error("Session expired. Please login again.");
        } else {
          return response.json().then((data) => {
            throw new Error(
              data.error || `HTTP error! Status: ${response.status}`
            );
          });
        }
      }

      return response.json();
    })
    .catch((error) => {
      console.error("Error deleting job:", error);
      throw error;
    });
};

// Helper Functions for Advanced Feed

// Show the comment modal for a specific job
const showCommentModal = (jobId) => {
  commentJobId.value = jobId;
  commentText.value = "";
  commentModal.classList.remove("hidden");
};

// Hide the comment modal
const hideCommentModal = () => {
  commentModal.classList.add("hidden");
};

// Show edit profile modal
const showEditProfileModal = () => {
  const userId = localStorage.getItem("userId");

  if (!userId) {
    showError("User ID not found. Please login again.");
    return;
  }

  // Clear form first
  editProfileForm.reset();

  fetchUserProfile(userId)
    .then((userData) => {
      console.log("Fetched user data for editing:", userData);

      // Set form values
      editName.value = userData.name || "";
      editEmail.value = userData.email || "";
      editPassword.value = ""; // Always clear password field

      // Show modal
      editProfileModal.classList.remove("hidden");
    })
    .catch((error) => {
      console.error("Failed to load user data:", error);
      showError(`Failed to load user data: ${error.message}`);
    });
};

// Hide edit profile modal
const hideEditProfileModal = () => {
  editProfileModal.classList.add("hidden");
};

// Show watch user modal
const showWatchUserModal = () => {
  watchEmail.value = "";
  watchUserModal.classList.remove("hidden");
};

// Hide watch user modal
const hideWatchUserModal = () => {
  watchUserModal.classList.add("hidden");
};

// Show add job modal
const showAddJobModal = () => {
  // Clear form
  addJobForm.reset();

  // Set default date
  setDefaultDate();

  // Show modal
  addJobModal.classList.remove("hidden");
};

// Hide add job modal
const hideAddJobModal = () => {
  addJobModal.classList.add("hidden");
};

// Show update job modal with pre-filled data
const showUpdateJobModal = (job) => {
  // Set job ID in hidden field
  updateJobId.value = job.id;

  // Pre-fill form with job data
  updateJobTitle.value = job.title;

  // Format date for input (YYYY-MM-DD)
  const startDate = new Date(job.start);
  const formattedDate = startDate.toISOString().substr(0, 10);
  updateJobStartDate.value = formattedDate;

  updateJobDescription.value = job.description;

  // Show modal
  updateJobModal.classList.remove("hidden");
};

// Hide update job modal
const hideUpdateJobModal = () => {
  updateJobModal.classList.add("hidden");
};

// Show delete confirmation dialog
const showDeleteConfirmation = (jobId) => {
  // Create confirmation dialog
  const confirmDialog = document.createElement("div");
  confirmDialog.className = "confirm-dialog";
  confirmDialog.innerHTML = `
          <div class="confirm-dialog-content">
              <div class="confirm-dialog-text">
                  Are you sure you want to delete this job posting?
              </div>
              <div class="confirm-dialog-buttons">
                  <button class="btn-confirm">Yes, Delete</button>
                  <button class="btn-cancel">Cancel</button>
              </div>
          </div>
      `;

  // Add dialog to the body
  document.body.appendChild(confirmDialog);

  // Add event listeners
  const confirmBtn = confirmDialog.querySelector(".btn-confirm");
  const cancelBtn = confirmDialog.querySelector(".btn-cancel");

  confirmBtn.addEventListener("click", () => {
    // Delete job
    deleteJob(jobId)
      .then(() => {
        console.log(`Job ${jobId} deleted successfully`);

        // Remove dialog
        document.body.removeChild(confirmDialog);

        // Refresh feed to update the UI
        loadFeed();
      })
      .catch((error) => {
        showError(`Failed to delete job: ${error.message}`);

        // Remove dialog
        document.body.removeChild(confirmDialog);
      });
  });

  cancelBtn.addEventListener("click", () => {
    // Just remove the dialog
    document.body.removeChild(confirmDialog);
  });

  // Close when clicking outside the dialog content
  confirmDialog.addEventListener("click", (e) => {
    if (e.target === confirmDialog) {
      document.body.removeChild(confirmDialog);
    }
  });
};

// Toggle likes panel visibility
const toggleLikesPanel = (jobCard) => {
  const likesPanel = jobCard.querySelector(".likes-panel");
  const likesToggle = jobCard.querySelector(".likes-toggle");

  if (likesPanel.classList.contains("hidden")) {
    likesPanel.classList.remove("hidden");
    likesToggle.textContent = "Hide likes";
  } else {
    likesPanel.classList.add("hidden");
    likesToggle.textContent = "Show likes";
  }
};

// Toggle comments panel visibility
const toggleCommentsPanel = (jobCard) => {
  const commentsPanel = jobCard.querySelector(".comments-panel");
  const commentsToggle = jobCard.querySelector(".comments-toggle");

  if (commentsPanel.classList.contains("hidden")) {
    commentsPanel.classList.remove("hidden");
    commentsToggle.textContent = "Hide comments";
  } else {
    commentsPanel.classList.add("hidden");
    commentsToggle.textContent = "Show comments";
  }
};

// Check if current user has liked a job
const hasUserLikedJob = (job) => {
  const userId = localStorage.getItem("userId");

  if (!userId || !job.likes) {
    return false;
  }

  return job.likes.some((like) => like.userId.toString() === userId);
};

// Handler for profile image upload
const handleProfileImageUpload = (file) => {
  return new Promise((resolve, reject) => {
    if (!file) {
      console.log("No file selected for upload");
      resolve(null);
      return;
    }

    console.log(
      "Processing image file:",
      file.name,
      "Type:",
      file.type,
      "Size:",
      file.size
    );

    // Check file type
    if (!["image/jpeg", "image/png", "image/jpg"].includes(file.type)) {
      reject(new Error("Please select a valid image file (JPEG or PNG)"));
      return;
    }

    // Check file size (limit to 5MB)
    if (file.size > 5 * 1024 * 1024) {
      reject(
        new Error(
          "Image file is too large. Please select a file smaller than 5MB."
        )
      );
      return;
    }

    // Convert to base64
    fileToDataUrl(file)
      .then((base64Image) => {
        console.log("Image converted to base64 successfully");
        resolve(base64Image);
      })
      .catch((error) => {
        console.error("Error converting image to base64:", error);
        reject(error);
      });
  });
};

// Add profile buttons to home screen
const addProfileButtons = () => {
  if (!document.querySelector("#watch-user-btn")) {
    const watchUserBtn = document.createElement("button");
    watchUserBtn.id = "watch-user-btn";
    watchUserBtn.className = "btn-watch-user";
    watchUserBtn.textContent = "Watch User";
    watchUserBtn.addEventListener("click", showWatchUserModal);

    const feedContainer = document.getElementById("feed-container");
    if (feedContainer) {
      feedContainer.insertBefore(watchUserBtn, feedContainer.firstChild);
    }
  }
};

// Modify the createJobCard function to add update/delete buttons for job owner
const addJobOwnerActions = (jobCard, job) => {
  const currentUserId = localStorage.getItem("userId");

  // Only add owner actions if the current user is the job creator
  if (currentUserId && job.creatorId.toString() === currentUserId) {
    // Create owner actions container
    const ownerActions = document.createElement("div");
    ownerActions.className = "job-owner-actions";

    // Update button
    const updateButton = document.createElement("button");
    updateButton.className = "btn-update-job";
    updateButton.textContent = "Update Job";
    updateButton.addEventListener("click", () => {
      showUpdateJobModal(job);
    });

    // Delete button
    const deleteButton = document.createElement("button");
    deleteButton.className = "btn-delete-job";
    deleteButton.textContent = "Delete Job";
    deleteButton.addEventListener("click", () => {
      showDeleteConfirmation(job.id);
    });

    // Add buttons to container
    ownerActions.appendChild(updateButton);
    ownerActions.appendChild(deleteButton);

    // Add container to job card (after the footer)
    const jobFooter = jobCard.querySelector(".job-footer");
    jobFooter.parentNode.insertBefore(ownerActions, jobFooter.nextSibling);
  }
};

// Rendering Functions
const createJobCard = (job) => {
  const jobCard = document.createElement("div");
  jobCard.className = "job-card";
  jobCard.dataset.id = job.id;

  console.log("Creating job card for:", job);

  // Format the date for display
  const postedDate = new Date(job.createdAt);
  const now = new Date();
  const diffMs = now - postedDate;
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

  let timeDisplay;
  if (diffHours < 24) {
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    timeDisplay = `${diffHours} hour${
      diffHours !== 1 ? "s" : ""
    } and ${diffMinutes} minute${diffMinutes !== 1 ? "s" : ""} ago`;
  } else {
    const day = postedDate.getDate().toString().padStart(2, "0");
    const month = (postedDate.getMonth() + 1).toString().padStart(2, "0");
    const year = postedDate.getFullYear();
    timeDisplay = `${day}/${month}/${year}`;
  }

  // Convert job start date to DD/MM/YYYY format
  const startDate = new Date(job.start);
  const formattedStartDate = `${startDate
    .getDate()
    .toString()
    .padStart(2, "0")}/${(startDate.getMonth() + 1)
    .toString()
    .padStart(2, "0")}/${startDate.getFullYear()}`;

  // Process image with debug logging
  console.log("Job image data:", job.image);

  let imageHtml = "";
  if (job.image && typeof job.image === "string") {
    if (job.image.startsWith("data:image")) {
      imageHtml = `<img src="${job.image}" alt="Job Image" class="job-image" 
                           onerror="console.error('Image failed to load:', this.src); this.src='https://via.placeholder.com/300x200?text=Image+Error'; this.onerror=null;">`;
    } else {
      const fullImageSrc = `data:image/jpeg;base64,${job.image}`;
      console.log("Trying with prefix:", fullImageSrc);
      imageHtml = `<img src="${fullImageSrc}" alt="Job Image" class="job-image"
                           onerror="console.error('Image failed to load:', this.src); this.src='https://via.placeholder.com/300x200?text=Image+Error'; this.onerror=null;">`;
    }
  } else {
    imageHtml = `<div class="no-image">No image available</div>`;
    console.log("No image data available for this job");
  }

  // Initial creator name
  const creatorName = "Loading...";

  // Check if current user has liked this job
  const isLiked = hasUserLikedJob(job);
  const likeButtonClass = isLiked ? "btn-like liked" : "btn-like";
  const likeButtonText = isLiked ? "Unlike" : "Like";

  // Build job card HTML
  jobCard.innerHTML = `
            <div class="job-header">
                <span class="job-creator" data-creator-id="${
                  job.creatorId
                }">${creatorName}</span>
                <span class="job-time">${timeDisplay}</span>
            </div>
            <div class="job-content">
                <div class="job-image-container">
                    ${imageHtml}
                </div>
                <h3 class="job-title">${job.title}</h3>
                <div class="job-details">
                    <span>Starting: ${formattedStartDate}</span>
                </div>
                <p class="job-description">${job.description}</p>
            </div>
            <div class="job-footer">
                <div class="job-stats">
                    <div class="job-likes">
                        <span class="likes-count">${job.likes.length} like${
    job.likes.length !== 1 ? "s" : ""
  }</span>
                        ${
                          job.likes.length > 0
                            ? `<button class="likes-toggle">Show likes</button>`
                            : ""
                        }
                    </div>
                    <div class="job-comments">
                        <span class="comments-count">${
                          job.comments.length
                        } comment${job.comments.length !== 1 ? "s" : ""}</span>
                        ${
                          job.comments.length > 0
                            ? `<button class="comments-toggle">Show comments</button>`
                            : ""
                        }
                    </div>
                </div>
                <div class="job-actions">
                    <button class="${likeButtonClass}" data-job-id="${
    job.id
  }">${likeButtonText}</button>
                    <button class="btn-comment" data-job-id="${
                      job.id
                    }">Comment</button>
                </div>
            </div>
            <div class="likes-panel hidden">
                <h4>Likes</h4>
                <ul class="likes-list">
                    ${job.likes
                      .map(
                        (like) => `
                        <li data-user-id="${like.userId}">
                            <span class="like-user">${
                              like.userName || "Loading..."
                            }</span>
                        </li>
                    `
                      )
                      .join("")}
                </ul>
            </div>
            <div class="comments-panel hidden">
                <h4>Comments</h4>
                <ul class="comments-list">
                    ${job.comments
                      .map(
                        (comment) => `
                        <li data-user-id="${comment.userId}">
                            <span class="comment-user">${
                              comment.userName || "Loading..."
                            }</span>
                            <span class="comment-text">${comment.comment}</span>
                        </li>
                    `
                      )
                      .join("")}
                </ul>
            </div>
        `;

  // Fetch and update creator name
  if (job.creatorId) {
    fetchUserInfo(job.creatorId)
      .then((userData) => {
        console.log("User data for job creator:", userData);
        const creatorElement = jobCard.querySelector(".job-creator");
        if (creatorElement) {
          creatorElement.textContent = userData.name || `User ${job.creatorId}`;

          // Add click event to creator name
          creatorElement.addEventListener("click", () => {
            showUserProfile(job.creatorId);
          });
        }
      })
      .catch((error) => {
        console.error(
          `Error fetching user info for ID ${job.creatorId}:`,
          error
        );
      });
  }

  // Fetch and update names for likes and comments
  job.likes.forEach((like) => {
    if (like.userId && !like.userName) {
      fetchUserInfo(like.userId)
        .then((userData) => {
          const likeElements = jobCard.querySelectorAll(
            `.likes-list li[data-user-id="${like.userId}"] .like-user`
          );
          likeElements.forEach((element) => {
            element.textContent = userData.name || `User ${like.userId}`;

            // Add click event to like user
            element.addEventListener("click", () => {
              showUserProfile(like.userId);
            });
          });
        })
        .catch((error) => {
          console.error(
            `Error fetching user info for like with user ID ${like.userId}:`,
            error
          );
        });
    }
  });

  job.comments.forEach((comment) => {
    if (comment.userId && !comment.userName) {
      fetchUserInfo(comment.userId)
        .then((userData) => {
          const commentElements = jobCard.querySelectorAll(
            `.comments-list li[data-user-id="${comment.userId}"] .comment-user`
          );
          commentElements.forEach((element) => {
            element.textContent = userData.name || `User ${comment.userId}`;

            // Add click event to comment user
            element.addEventListener("click", () => {
              showUserProfile(comment.userId);
            });
          });
        })
        .catch((error) => {
          console.error(
            `Error fetching user info for comment with user ID ${comment.userId}:`,
            error
          );
        });
    }
  });

  // Add event listeners

  // Like button
  const likeButton = jobCard.querySelector(".btn-like");
  if (likeButton) {
    likeButton.addEventListener("click", () => {
      const jobId = likeButton.dataset.jobId;
      const isCurrentlyLiked = likeButton.classList.contains("liked");

      // Optimistic UI update
      likeButton.classList.toggle("liked");
      likeButton.textContent = isCurrentlyLiked ? "Like" : "Unlike";

      const likesCountElement = jobCard.querySelector(".likes-count");
      let likesCount = parseInt(likesCountElement.textContent.split(" ")[0]);
      likesCount = isCurrentlyLiked ? likesCount - 1 : likesCount + 1;
      likesCountElement.textContent = `${likesCount} like${
        likesCount !== 1 ? "s" : ""
      }`;

      // Update the likes panel if it exists
      const likesToggle = jobCard.querySelector(".likes-toggle");
      if (!likesToggle && likesCount > 0) {
        // Add the toggle button if it doesn't exist
        const likesDiv = jobCard.querySelector(".job-likes");
        const newToggle = document.createElement("button");
        newToggle.className = "likes-toggle";
        newToggle.textContent = "Show likes";
        newToggle.addEventListener("click", () => toggleLikesPanel(jobCard));
        likesDiv.appendChild(newToggle);
      } else if (likesToggle && likesCount === 0) {
        // Remove the toggle button if there are no likes
        likesToggle.remove();
      }

      // API call
      likeJob(jobId, !isCurrentlyLiked)
        .then(() => {
          console.log(
            `Job ${jobId} ${
              isCurrentlyLiked ? "unliked" : "liked"
            } successfully`
          );

          // Refresh the feed to get updated data
          loadFeed();
        })
        .catch((error) => {
          console.error("Error liking/unliking job:", error);
          showError(
            `Failed to ${isCurrentlyLiked ? "unlike" : "like"} job: ${
              error.message
            }`
          );

          // Revert UI changes on error
          likeButton.classList.toggle("liked");
          likeButton.textContent = isCurrentlyLiked ? "Unlike" : "Like";

          likesCount = isCurrentlyLiked ? likesCount + 1 : likesCount - 1;
          likesCountElement.textContent = `${likesCount} like${
            likesCount !== 1 ? "s" : ""
          }`;
        });
    });
  }

  // Comment button
  const commentButton = jobCard.querySelector(".btn-comment");
  if (commentButton) {
    commentButton.addEventListener("click", () => {
      const jobId = commentButton.dataset.jobId;
      showCommentModal(jobId);
    });
  }

  const likesToggle = jobCard.querySelector(".likes-toggle");
  if (likesToggle) {
    likesToggle.addEventListener("click", () => toggleLikesPanel(jobCard));
  }

  const commentsToggle = jobCard.querySelector(".comments-toggle");
  if (commentsToggle) {
    commentsToggle.addEventListener("click", () =>
      toggleCommentsPanel(jobCard)
    );
  }

  const likeUserElements = jobCard.querySelectorAll(".like-user");
  likeUserElements.forEach((element) => {
    const userId = element.closest("li").dataset.userId;
    if (userId) {
      element.style.cursor = "pointer";
      element.addEventListener("click", () => {
        showUserProfile(userId);
      });
    }
  });

  const commentUserElements = jobCard.querySelectorAll(".comment-user");
  commentUserElements.forEach((element) => {
    const userId = element.closest("li").dataset.userId;
    if (userId) {
      element.style.cursor = "pointer";
      element.addEventListener("click", () => {
        showUserProfile(userId);
      });
    }
  });

  // Add owner actions (update/delete buttons) for job owner
  addJobOwnerActions(jobCard, job);

  return jobCard;
};

const renderFeed = (jobs) => {
  // Clear the current feed
  jobFeed.innerHTML = "";

  // Check if there are jobs to display
  if (!jobs || jobs.length === 0) {
    const emptyMessage = document.createElement("div");
    emptyMessage.className = "empty-feed-message";
    emptyMessage.innerHTML =
      "<p>There are no jobs in your feed. Try watching some users!</p>";
    jobFeed.appendChild(emptyMessage);
    paginationControls.classList.add("hidden");
    return;
  }

  // Render each job as a card
  jobs.forEach((job) => {
    const jobCard = createJobCard(job);
    jobFeed.appendChild(jobCard);
  });

  // Show/hide pagination controls
  if (jobs.length > 0) {
    paginationControls.classList.remove("hidden");
    prevPageBtn.disabled = currentStartIndex === 0;
    nextPageBtn.disabled = jobs.length < jobsPerPage;
  } else {
    paginationControls.classList.add("hidden");
  }
};

// Load Feed
const loadFeed = () => {
  fetchFeed(currentStartIndex)
    .then((data) => {
      renderFeed(data);
    })
    .catch((error) => {
      showError(error.message);
    });
};

// Show user profile screen
const showUserProfile = (userId) => {
  const currentUserId = localStorage.getItem("userId");
  const isOwnProfile = userId === currentUserId;

  fetchUserProfile(userId)
    .then((userData) => {
      console.log("User profile data:", userData);

      // Update profile information
      profileName.textContent = userData.name || "No Name";
      profileEmail.textContent = userData.email || "No Email";

      // Set profile image if available
      if (userData.image) {
        profileImage.src = userData.image;
      } else {
        // Set default profile image
        profileImage.src = "https://via.placeholder.com/150?text=No+Image";
      }

      if (userData.usersWhoWatchMeUserIds) {
        const watcherIds = Array.isArray(userData.usersWhoWatchMeUserIds)
          ? userData.usersWhoWatchMeUserIds
          : Object.keys(userData.usersWhoWatchMeUserIds);

        watchedCount.textContent = watcherIds.length;

        if (watcherIds.length > 0) {
          watchedByList.innerHTML = "<li>Loading watchers...</li>";

          const watcherPromises = watcherIds.map((watcherId) => {
            return fetchUserInfo(watcherId)
              .then((watcherData) => {
                return {
                  id: watcherId,
                  name: watcherData.name || `User ${watcherId}`,
                };
              })
              .catch((error) => {
                console.error(`Error fetching watcher ${watcherId}:`, error);
                return {
                  id: watcherId,
                  name: `User ${watcherId}`,
                };
              });
          });

          Promise.all(watcherPromises).then((watchers) => {
            watchedByList.innerHTML = "";

            if (watchers.length > 0) {
              watchers.forEach((watcher) => {
                const listItem = document.createElement("li");
                listItem.innerHTML = `<span class="watcher-name" data-user-id="${watcher.id}">${watcher.name}</span>`;

                listItem
                  .querySelector(".watcher-name")
                  .addEventListener("click", () => {
                    showUserProfile(watcher.id);
                  });

                watchedByList.appendChild(listItem);
              });
            } else {
              const listItem = document.createElement("li");
              listItem.textContent = "No watchers yet";
              watchedByList.appendChild(listItem);
            }
          });
        } else {
          watchedByList.innerHTML = "";
          const listItem = document.createElement("li");
          listItem.textContent = "No watchers yet";
          watchedByList.appendChild(listItem);
        }
      } else {
        watchedCount.textContent = "0";
        watchedByList.innerHTML = "";
        const listItem = document.createElement("li");
        listItem.textContent = "No watchers yet";
        watchedByList.appendChild(listItem);
      }

      // Clear profile actions
      profileActions.innerHTML = "";

      // Add appropriate buttons based on whether it's the user's own profile
      if (isOwnProfile) {
        // If it's the user's own profile, add an edit button
        const editButton = document.createElement("button");
        editButton.className = "btn-edit-profile";
        editButton.textContent = "Edit Profile";
        editButton.addEventListener("click", showEditProfileModal);
        profileActions.appendChild(editButton);
      } else {
        console.log("Current user ID:", currentUserId);
        console.log("User's watchers:", userData.usersWhoWatchMeUserIds);

        let isWatching = false;

        if (userData.usersWhoWatchMeUserIds) {
          if (Array.isArray(userData.usersWhoWatchMeUserIds)) {
            isWatching =
              userData.usersWhoWatchMeUserIds.includes(
                parseInt(currentUserId)
              ) ||
              userData.usersWhoWatchMeUserIds.includes(currentUserId) ||
              userData.usersWhoWatchMeUserIds.includes(String(currentUserId));
            console.log("Checking if array includes current user:", isWatching);
          } else if (typeof userData.usersWhoWatchMeUserIds === "object") {
            isWatching = !!userData.usersWhoWatchMeUserIds[currentUserId];
            console.log(
              "Checking if object has current user as key:",
              isWatching
            );
          }
        }

        console.log("Final watch status determination:", isWatching);

        const watchButton = document.createElement("button");
        watchButton.className = isWatching ? "btn-unwatch" : "btn-watch";
        watchButton.textContent = isWatching ? "Unwatch" : "Watch";

        watchButton.addEventListener("click", () => {
          const currentIsWatching =
            watchButton.classList.contains("btn-unwatch");
          watchButton.className = currentIsWatching
            ? "btn-watch"
            : "btn-unwatch";
          watchButton.textContent = currentIsWatching ? "Watch" : "Unwatch";
          console.log(
            "Watch button clicked. Current state:",
            currentIsWatching
          );
          console.log(
            "Calling API to",
            !currentIsWatching ? "watch" : "unwatch",
            "user:",
            userData.email
          );
          watchUser(userData.email, !currentIsWatching)
            .then((response) => {
              console.log("Watch API response:", response);
              console.log(
                `Successfully ${
                  currentIsWatching ? "unwatched" : "watched"
                } user ${userData.email}`
              );

              const currentCount = parseInt(watchedCount.textContent || "0");
              const newCount = currentIsWatching
                ? Math.max(0, currentCount - 1)
                : currentCount + 1;
              watchedCount.textContent = newCount;

              return fetchUserProfile(userId);
            })
            .then((updatedUserData) => {
              console.log(
                "Updated user profile after watch change:",
                updatedUserData
              );

              const updatedWatcherIds = Array.isArray(
                updatedUserData.usersWhoWatchMeUserIds
              )
                ? updatedUserData.usersWhoWatchMeUserIds
                : Object.keys(updatedUserData.usersWhoWatchMeUserIds);

              watchedCount.textContent = updatedWatcherIds.length;

              if (updatedWatcherIds.length > 0) {
                watchedByList.innerHTML = "<li>Updating watchers...</li>";
                const updatedWatcherPromises = updatedWatcherIds.map(
                  (watcherId) => {
                    return fetchUserInfo(watcherId)
                      .then((watcherData) => ({
                        id: watcherId,
                        name: watcherData.name || `User ${watcherId}`,
                      }))
                      .catch((error) => ({
                        id: watcherId,
                        name: `User ${watcherId}`,
                      }));
                  }
                );

                Promise.all(updatedWatcherPromises).then((watchers) => {
                  watchedByList.innerHTML = "";

                  watchers.forEach((watcher) => {
                    const listItem = document.createElement("li");
                    listItem.innerHTML = `<span class="watcher-name" data-user-id="${watcher.id}">${watcher.name}</span>`;
                    listItem
                      .querySelector(".watcher-name")
                      .addEventListener("click", () => {
                        showUserProfile(watcher.id);
                      });

                    watchedByList.appendChild(listItem);
                  });
                });
              } else {
                watchedByList.innerHTML = "";
                const listItem = document.createElement("li");
                listItem.textContent = "No watchers yet";
                watchedByList.appendChild(listItem);
              }
            })
            .catch((error) => {
              console.error(
                `Failed to ${currentIsWatching ? "unwatch" : "watch"} user:`,
                error
              );

              watchButton.className = currentIsWatching
                ? "btn-unwatch"
                : "btn-watch";
              watchButton.textContent = currentIsWatching ? "Unwatch" : "Watch";

              showError(
                `Failed to ${currentIsWatching ? "unwatch" : "watch"} user: ${
                  error.message
                }`
              );
            });
        });

        profileActions.appendChild(watchButton);
      }

      // Display user's jobs
      profileJobFeed.innerHTML = "";

      if (userData.jobs && userData.jobs.length > 0) {
        // Sort jobs by createdAt date, newest first
        const sortedJobs = [...userData.jobs].sort((a, b) => {
          return new Date(b.createdAt) - new Date(a.createdAt);
        });

        // Render each job
        sortedJobs.forEach((job) => {
          const jobCard = createJobCard(job);
          profileJobFeed.appendChild(jobCard);
        });
      } else {
        // No jobs
        const emptyMessage = document.createElement("div");
        emptyMessage.className = "empty-feed-message";
        emptyMessage.innerHTML =
          "<p>This user has not posted any jobs yet.</p>";
        profileJobFeed.appendChild(emptyMessage);
      }

      // Show profile screen
      switchToProfile();
    })
    .catch((error) => {
      showError(`Failed to load user profile: ${error.message}`);
    });
};

// Event Listeners
document.addEventListener("DOMContentLoaded", () => {
  console.log("DOM loaded, checking for saved token");

  // Log API URL for debugging
  console.log("API URL:", API_URL);

  // Check if user is already logged in
  const token = localStorage.getItem("token");
  if (token) {
    console.log("Token found in localStorage, switching to home");
    switchToHome();
    addProfileButtons();
  } else {
    console.log("No token found, staying on login screen");
  }

  document.getElementById("my-profile-btn")?.addEventListener("click", () => {
    const userId = localStorage.getItem("userId");
    if (userId) {
      showUserProfile(userId);
    } else {
      showError("User ID not found. Please login again.");
    }
  });

  // Login Form Submission
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;

    loginUser(email, password)
      .then((data) => {
        // Make sure data contains token and userId before storing
        if (data && data.token && data.userId) {
          // Store token and user ID
          localStorage.setItem("token", data.token);
          localStorage.setItem("userId", data.userId);

          // Clear form
          loginForm.reset();

          // Switch to home screen
          switchToHome();
          addProfileButtons();
        } else {
          throw new Error("Missing token or userId in server response");
        }
      })
      .catch((error) => {
        showError(error.message);
      });
  });

  // Register Form Submission
  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    console.log("Register form submitted");

    const email = document.getElementById("register-email").value;
    const name = document.getElementById("register-name").value;
    const password = document.getElementById("register-password").value;
    const confirmPassword = document.getElementById(
      "register-confirm-password"
    ).value;

    console.log("Form data collected:", {
      email,
      name,
      password: "****",
      confirmPassword: "****",
    });

    // Check if passwords match
    if (password !== confirmPassword) {
      console.log("Passwords do not match");
      showError("Passwords do not match");
      return;
    }

    console.log("Calling registerUser function");
    registerUser(email, name, password)
      .then((data) => {
        console.log("Registration successful:", data);

        // Make sure data contains token and userId before storing
        if (data && data.token && data.userId) {
          // Store token and user ID
          localStorage.setItem("token", data.token);
          localStorage.setItem("userId", data.userId);

          // Clear form
          registerForm.reset();

          // Switch to home screen
          switchToHome();
          addProfileButtons();
        } else {
          throw new Error("Missing token or userId in server response");
        }
      })
      .catch((error) => {
        console.error("Registration failed:", error);
        showError(error.message);
      });
  });

  // Navigation Between Forms
  showRegisterLink.addEventListener("click", (e) => {
    e.preventDefault();
    switchToRegister();
  });

  showLoginLink.addEventListener("click", (e) => {
    e.preventDefault();
    switchToLogin();
  });

  // Logout Button
  logoutBtn.addEventListener("click", logout);
  profileLogoutBtn.addEventListener("click", logout);

  // Close Error Popup
  closeBtn.addEventListener("click", hideError);

  // Pagination Handlers
  prevPageBtn.addEventListener("click", () => {
    if (currentStartIndex >= jobsPerPage) {
      currentStartIndex -= jobsPerPage;
      loadFeed();
    }
  });

  nextPageBtn.addEventListener("click", () => {
    currentStartIndex += jobsPerPage;
    loadFeed();
  });

  // Modal Event Listeners
  closeModalBtn.addEventListener("click", hideCommentModal);

  // Close modal when clicking outside of it
  window.addEventListener("click", (e) => {
    if (e.target === commentModal) {
      hideCommentModal();
    }
    if (e.target === editProfileModal) {
      hideEditProfileModal();
    }
    if (e.target === watchUserModal) {
      hideWatchUserModal();
    }
    if (e.target === addJobModal) {
      hideAddJobModal();
    }
    if (e.target === updateJobModal) {
      hideUpdateJobModal();
    }
  });

  // Handle comment form submission
  commentForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const jobId = commentJobId.value;
    const comment = commentText.value.trim();

    if (!comment) {
      showError("Comment cannot be empty");
      return;
    }

    commentOnJob(jobId, comment)
      .then(() => {
        console.log(`Comment added to job ${jobId} successfully`);
        hideCommentModal();

        // Refresh the feed to show the new comment
        loadFeed();
      })
      .catch((error) => {
        console.error("Error adding comment:", error);
        showError(`Failed to add comment: ${error.message}`);
      });
  });

  // Back to feed button
  backToFeedBtn.addEventListener("click", () => {
    profileScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");
    loadFeed();
  });

  // Close edit profile modal
  closeEditModal.addEventListener("click", hideEditProfileModal);

  closeWatchModal.addEventListener("click", hideWatchUserModal);
  // Handle edit profile form submission
  editProfileForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    try {
      const name = editName.value.trim();
      const email = editEmail.value.trim();
      const password = editPassword.value.trim();
      const imageFile = editImage.files[0];

      // Get current user data to compare
      const userId = localStorage.getItem("userId");
      const userData = await fetchUserProfile(userId);

      // Create update data object with only changed fields
      const updateData = {};

      // Only include name if it changed
      if (name !== userData.name) {
        updateData.name = name;
      }

      // Only include email if it changed
      if (email !== userData.email) {
        updateData.email = email;
      }

      // Only add password if provided
      if (password) {
        updateData.password = password;
      }

      // If nothing changed, show message and return
      if (Object.keys(updateData).length === 0 && !imageFile) {
        alert("No changes detected");
        hideEditProfileModal();
        return;
      }

      console.log("Preparing to update profile with:", updateData);

      // Process image if provided
      if (imageFile) {
        try {
          const base64Image = await handleProfileImageUpload(imageFile);
          if (base64Image) {
            updateData.image = base64Image;
          }
        } catch (imgError) {
          showError(`Image error: ${imgError.message}`);
          return;
        }
      }

      // Make the API call
      const result = await updateUserProfile(updateData);
      console.log("Update result:", result);

      // Hide modal and show success
      hideEditProfileModal();

      // Show success alert
      alert("Profile updated successfully!");

      // Refresh profile
      showUserProfile(userId);
    } catch (error) {
      console.error("Profile update failed:", error);
      showError(`Failed to update profile: ${error.message}`);
    }
  });
  // Handle watch user form submission
  watchUserForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = watchEmail.value.trim();

    if (!email) {
      showError("Please enter a valid email address");
      return;
    }

    watchUser(email, true)
      .then(() => {
        console.log(`Successfully started watching user with email: ${email}`);
        hideWatchUserModal();

        // Refresh feed to show new watched user's posts
        loadFeed();
      })
      .catch((error) => {
        console.error("Error watching user:", error);
        showError(`Failed to watch user: ${error.message}`);
      });
  });

  // Show/hide Add Job Modal
  addJobBtn.addEventListener("click", showAddJobModal);
  closeAddJobModal.addEventListener("click", hideAddJobModal);

  // Close Update Job Modal
  closeUpdateJobModal.addEventListener("click", hideUpdateJobModal);

  // Handle add job form submission
  addJobForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const title = jobTitle.value.trim();
    const description = jobDescription.value.trim();
    const startDateValue = jobStartDate.value;
    const imageFile = jobImage.files[0];

    // Convert date string to ISO format
    const startDate = new Date(startDateValue);

    // Check if date is valid
    if (isNaN(startDate.getTime())) {
      showError("Please enter a valid start date");
      return;
    }

    // Check if date is not before today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    startDate.setHours(0, 0, 0, 0);

    if (startDate < today) {
      showError("Start date cannot be earlier than today");
      return;
    }

    // Prepare job data
    const jobData = {
      title: title,
      description: description,
      start: startDate.toISOString(),
    };

    // Handle image upload if provided
    const imagePromise = imageFile
      ? fileToDataUrl(imageFile)
      : Promise.resolve(null);

    imagePromise
      .then((base64Image) => {
        if (base64Image) {
          jobData.image = base64Image;
        }

        // Add job
        return addJob(jobData);
      })
      .then((response) => {
        console.log("Job added successfully:", response);
        hideAddJobModal();

        // Refresh feed to show the new job
        loadFeed();
      })
      .catch((error) => {
        console.error("Error adding job:", error);
        showError(`Failed to add job: ${error.message}`);
      });
  });

  // Handle update job form submission
  updateJobForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const jobId = updateJobId.value;
    const title = updateJobTitle.value.trim();
    const description = updateJobDescription.value.trim();
    const startDateValue = updateJobStartDate.value;
    const imageFile = updateJobImage.files[0];

    // Convert date string to ISO format
    const startDate = new Date(startDateValue);

    // Check if date is valid
    if (isNaN(startDate.getTime())) {
      showError("Please enter a valid start date");
      return;
    }

    // Prepare job data
    const jobData = {
      id: jobId,
      title: title,
      description: description,
      start: startDate.toISOString(),
    };

    // Handle image upload if provided
    const imagePromise = imageFile
      ? fileToDataUrl(imageFile)
      : Promise.resolve(null);

    imagePromise
      .then((base64Image) => {
        if (base64Image) {
          jobData.image = base64Image;
        }

        // Update job
        return updateJob(jobData);
      })
      .then(() => {
        console.log("Job updated successfully");
        hideUpdateJobModal();

        // Refresh feed to show the updated job
        loadFeed();
      })
      .catch((error) => {
        console.error("Error updating job:", error);
        showError(`Failed to update job: ${error.message}`);
      });
  });
});
