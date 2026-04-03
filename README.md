Eira Goals - simple goals coach

Quick start:
1. cd eira-goals
2. npm install
3. npm start
4. Open http://localhost:3000 in your browser

Features:
- Add goals with descriptions
- Checklist (mark complete)
- "Train" button to increment progress
- Schedule browser notifications (requires granting Notification permission)

Notes:
- Notifications are scheduled client-side; leaving the page or closing the browser will prevent them from firing. For background notifications consider adding a service worker and push notifications.
