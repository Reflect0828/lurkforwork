import { BACKEND_PORT } from './config.js';
// A helper you may want to use when uploading new images to the server.
import { fileToDataUrl } from './helpers.js';

// API URL from config.js
const API_URL = `http://localhost:${BACKEND_PORT}`;
console.log("API URL set to:", API_URL);

// DOM Elements - Login/Register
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

// Helper Functions for Navigation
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
  loadFeed(); // 加载feed
};

const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("userId");
  homeScreen.classList.add("hidden");
  loginScreen.classList.remove("hidden");
};