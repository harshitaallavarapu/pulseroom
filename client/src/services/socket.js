import { io } from 'socket.io-client';

// ONE shared socket for the whole app.
// No URL given → connects to the page's own address (localhost:5173)
// → the Vite proxy forwards /socket.io to Express on port 5000.
export const socket = io({
  autoConnect: false,   // don't connect until a page asks (e.g. when joining a room)
  withCredentials: true // send the login cookie, same as Axios
});