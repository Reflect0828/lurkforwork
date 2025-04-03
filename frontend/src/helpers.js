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
function fileToDataUrl(file) {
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
   * Calculate time elapsed since a given date or timestamp
   * @param {Date|number|string} date - Date object, timestamp or date string
   * @returns {string} Formatted time elapsed string
   */
  function timeElapsed(date) {
    const now = new Date();
    const then = new Date(date);
    const diffMs = now - then;
  
    // Convert to minutes
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
  
    if (diffMinutes < 60) {
      return `${diffMinutes} minute${diffMinutes !== 1 ? "s" : ""} ago`;
    }
  
    // Convert to hours
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) {
      return `${diffHours} hour${diffHours !== 1 ? "s" : ""} ago`;
    }
  
    // If more than 24 hours, return the formatted date
    return formatDate(date);
  }