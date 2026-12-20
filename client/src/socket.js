import { io } from 'socket.io-client';

// ใช้ตัวเดียวกับ api.js เพื่อให้ชี้ backend เดียวกันทั้ง dev และ production
const URL = import.meta.env.VITE_API_URL || `${window.location.protocol}//${window.location.hostname}:5000`;

export const socket = io(URL, {
  autoConnect: true
});
