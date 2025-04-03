import { BACKEND_PORT } from "./config.js";
import { fileToDataUrl, formatDate } from "./helpers.js";

// API URL from config.js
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

// Define loadFeed function
const loadFeed = () => {
  // This function should load posts for the feed
  console.log("Loading feed...");
  // Implement feed loading logic here
};

const switchToHome = () => {
  loginScreen.classList.add("hidden");
  registerScreen.classList.add("hidden");
  homeScreen.classList.remove("hidden");
  
  // Load feed when switching to home
  loadFeed();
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

// Event Listeners
document.addEventListener("DOMContentLoaded", () => {
  // Navigation Between Forms
  showRegisterLink.addEventListener("click", (e) => {
    e.preventDefault();
    switchToRegister();
  });

  showLoginLink.addEventListener("click", (e) => {
    e.preventDefault();
    switchToLogin();
  });

  // Close error popup
  closeBtn.addEventListener("click", () => {
    hideError();
  });

  // Login Form Submission
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;

    loginUser(email, password)
      .then((data) => {
        localStorage.setItem("token", data.token);
        localStorage.setItem("userId", data.userId);
        switchToHome();
      })
      .catch((error) => {
        showError(error.message);
      });
  });

  // Register Form Submission
  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("register-email").value;
    const name = document.getElementById("register-name").value;
    const password = document.getElementById("register-password").value;
    const confirmPassword = document.getElementById(
      "register-confirm-password"
    ).value;

    if (password !== confirmPassword) {
      showError("Passwords do not match");
      return;
    }

    registerUser(email, name, password)
      .then((data) => {
        localStorage.setItem("token", data.token);
        localStorage.setItem("userId", data.userId);
        switchToHome();
      })
      .catch((error) => {
        showError(error.message);
      });
  });

  // Logout Button
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    switchToLogin();
  });

  // Check if user is already logged in
  const token = localStorage.getItem("token");
  if (token) {
    switchToHome();
  } else {
    switchToLogin();
  }
});