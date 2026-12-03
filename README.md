# Your Fitness &bull; Daily Fitness Tracking App

A clean, modern, responsive fitness tracking web application built with vanilla JavaScript, CSS3, and HTML5.

## Features

- **Daily & Weekly Progress Dashboard**:
  - Toggle seamlessly between **Daily Progress** and **Weekly Summary** views.
  - Visual progress bars tracking **Steps**, **Calories Burned**, **Workout Time (minutes)**, and **Water Intake (ml)**.
  - Quick one-click buttons for `+1,000 steps` and `+250 ml` water.
- **Interactive 7-Day Activity Chart**:
  - Switch chart metrics between **Calories**, **Steps**, and **Minutes**.
  - Displays weekly total, daily average, and best day highlights.
- **Manual Fitness Data Logging**:
  - Quick inline workout logger and full activity modal supporting Exercise Type (*Running, Walking, Cycling, Strength Training, HIIT, Yoga, Swimming, Daily Steps, Other*), duration, calories burned (with smart auto-estimate), steps, date, and notes.
  - Edit or delete logged activities and filter history by exercise type or date.
- **Customizable Daily Goals**:
  - Configure personal daily targets for steps, calories burned, workout minutes, and water intake.
- **Local Storage & Optional Firebase Sync**:
  - Automatically saves all records in `localStorage` so data persists offline.
  - Supports JSON export/import backups and optional Firebase Realtime Database REST synchronization.
- **Dark & Light Themes**:
  - Smooth theme toggle with system preference detection.

## How to Run

### Option 1: Direct in Browser
Open [`index.html`](file:///c:/Users/PANKAJ/Desktop/project/index.html) directly in Chrome, Edge, Firefox, or Safari.

### Option 2: Local HTTP Server
```bash
npx serve .
# or
npm start
```
Then open `http://localhost:3000` in your browser.
