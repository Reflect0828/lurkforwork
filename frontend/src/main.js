import { BACKEND_PORT } from "./config.js";
import {
  fileToDataUrl,
  formatDate,
  showError,
  hideError,
  switchToRegister,
  switchToLogin,
  switchToHome,
  logout,
} from "./helpers.js";

// API URL from config.js
const API_URL = `http://localhost:${BACKEND_PORT}`;
console.log("API URL set to:", API_URL);

// DOM Elements
const loginScreen = document.getElementById("login-screen");
const registerScreen = document.getElementById("register-screen");
const homeScreen = document.getElementById("home-screen");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const showRegisterLink = document.getElementById("show-register");
const showLoginLink = document.getElementById("show-login");

// Helper Functions
const showError = (message) => {
  console.error(message);
  alert(message);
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
};

// Helper function to check token status
const checkAuthToken = () => {
  const token = localStorage.getItem("token");
  if (!token) {
    console.error("No token found, user must login");
    switchToLogin();
    return false;
  }
  return true;
};

//login API function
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

//register API function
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
});
