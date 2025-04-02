/**
 * Given a js file object representing a jpg or png image, such as one taken
 * from a html file input element, return a promise which resolves to the file
 * data as a data url.
 * More info:
 *   https://developer.mozilla.org/en-US/docs/Web/API/File
 *   https://developer.mozilla.org/en-US/docs/Web/API/FileReader
 *   https://developer.mozilla.org/en-US/docs/Web/HTTP/Basics_of_HTTP/Data_URIs
 *
 * Example Usage:
 *   const file = document.querySelector('input[type="file"]').files[0];
 *   console.log(fileToDataUrl(file));
 * @param {File} file The file to be read.
 * @return {Promise<string>} Promise which resolves to the file as a data url.
 */
export function fileToDataUrl(file) {
  const validFileTypes = ["image/jpeg", "image/png", "image/jpg"];
  const valid = validFileTypes.find((type) => type === file.type);
  // Bad data, let's walk away.
  if (!valid) {
    throw Error("provided file is not a png, jpg or jpeg image.");
  }

  const reader = new FileReader();
  const dataUrlPromise = new Promise((resolve, reject) => {
    reader.onerror = reject;
    reader.onload = () => resolve(reader.result);
  });
  reader.readAsDataURL(file);
  return dataUrlPromise;
}

/**
 * Format a date or timestamp to DD/MM/YYYY
 * @param {Date|number|string} date - Date object, timestamp or date string
 * @returns {string} Formatted date string
 */
function formatDate(date) {
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();

  return `${day}/${month}/${year}`;
}

/**
 * Switch to register screen
 */
function switchToRegister() {
  const loginScreen = document.getElementById("login-screen");
  const registerScreen = document.getElementById("register-screen");

  if (loginScreen && registerScreen) {
    loginScreen.classList.add("hidden");
    registerScreen.classList.remove("hidden");
  }
}

/**
 * Switch to login screen
 */
function switchToLogin() {
  const loginScreen = document.getElementById("login-screen");
  const registerScreen = document.getElementById("register-screen");

  if (loginScreen && registerScreen) {
    registerScreen.classList.add("hidden");
    loginScreen.classList.remove("hidden");
  }
}

/**
 * Switch to home screen
 */
function switchToHome() {
  const loginScreen = document.getElementById("login-screen");
  const registerScreen = document.getElementById("register-screen");
  const homeScreen = document.getElementById("home-screen");
  const profileScreen = document.getElementById("profile-screen");

  if (loginScreen && registerScreen && homeScreen && profileScreen) {
    loginScreen.classList.add("hidden");
    registerScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");
    profileScreen.classList.add("hidden");
  }
}

/**
 * Logout user and return to login screen
 */

function logout() {
  // Clear the token from localStorage
  localStorage.removeItem("token");
  localStorage.removeItem("userId");

  // Return to login screen
  const homeScreen = document.getElementById("home-screen");
  const profileScreen = document.getElementById("profile-screen");
  const loginScreen = document.getElementById("login-screen");

  if (homeScreen && profileScreen && loginScreen) {
    homeScreen.classList.add("hidden");
    profileScreen.classList.add("hidden");
    loginScreen.classList.remove("hidden");
  }
}

/**
 * Show error message popup
 * @param {string} message - Error message to display
 */
function showError(message) {
  const errorMessage = document.getElementById("error-message");
  const errorPopup = document.getElementById("error-popup");

  if (errorMessage && errorPopup) {
    errorMessage.textContent = message;
    errorPopup.classList.remove("hidden");
  }
}

/**
 * Hide error message popup
 */
function hideError() {
  const errorPopup = document.getElementById("error-popup");
  if (errorPopup) {
    errorPopup.classList.add("hidden");
  }
}

export {
    fileToDataUrl,
    formatDate,
    showError,
    hideError,
    switchToRegister,
    switchToLogin,
    switchToHome,
    logout,
  };