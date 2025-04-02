import { BACKEND_PORT } from './config.js';
// A helper you may want to use when uploading new images to the server.
import { fileToDataUrl } from './helpers.js';

// API URL from config.js
const API_URL = `http://localhost:${BACKEND_PORT}`;
console.log("API URL set to:", API_URL);

