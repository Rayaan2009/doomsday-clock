require('dotenv').config();
const axios = require('axios');

const DISCORD_APP_ID = process.env.DISCORD_APP_ID;
const DISCORD_USER_ID = process.env.DISCORD_USER_ID;
const DISCORD_BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;

// Hero image: thumbnail of the Beyond the Spider-Verse trailer on YouTube.
// To use a different image, change only this URL (must be publicly reachable).
const HERO_IMAGE_URL = "https://i.ytimg.com/vi/7xYxKxKR_C0/maxresdefault.jpg";

async function updateCountdownClock() {
  const announceDate = new Date("2025-03-31T00:00:00Z"); // CinemaCon 2025: Sony dated the film
  const releaseDate = new Date("2027-06-18T04:00:00Z");  // Midnight US Eastern on Jun 18, 2027 (EDT = UTC-4; was 05:00Z under EST)
  const today = new Date();
  
  // 1. Math for Total and Final Days Left
  const totalDuration = releaseDate - announceDate;
  const totalDays = Math.floor(totalDuration / (1000 * 60 * 60 * 24));
  
  const timeDiff = releaseDate - today;
  const finalDaysLeft = Math.max(0, Math.floor(timeDiff / (1000 * 60 * 60 * 24)));

  // THE FIX: Calculate elapsed days algebraically so they always sum perfectly to totalDays (809)
  const elapsedDays = totalDays - finalDaysLeft;

  // 2. Math for Months and Days 
  const targetDate = new Date(today.getTime() + (finalDaysLeft * 24 * 60 * 60 * 1000));
  
  let months = (targetDate.getFullYear() - today.getFullYear()) * 12 + (targetDate.getMonth() - today.getMonth());
  let days = targetDate.getDate() - today.getDate();

  if (days < 0) {
      months--;
      const prevMonth = new Date(targetDate.getFullYear(), targetDate.getMonth(), 0); 
      days += prevMonth.getDate();
  }

  // 3. Build Payload
  const payload = {
    username: "Spider-Verse Clock", 
    data: {
      dynamic: [
        { type: 3, name: "hero_image", value: { url: HERO_IMAGE_URL } },
        { type: 1, name: "title", value: "Spider-Man: Beyond the Spider-Verse Countdown" },
        
        { type: 1, name: "days_left", value: `${finalDaysLeft} Days Until the Next Canon Event` },
        { type: 1, name: "status_text", value: "Miles' final chapter approaches..." },
        
        { type: 1, name: "progress_text", value: `${months} Months, ${days} Days Remaining` },
        { type: 1, name: "progress_subtitle", value: "Mar 2025 • Dec 2026 • Jun 18, 2027" },
        
        { type: 2, name: "progress_current", value: elapsedDays },
        { type: 2, name: "progress_total", value: totalDays }
      ]
    }
  };

  const url = `https://discord.com/api/v10/applications/${DISCORD_APP_ID}/users/${DISCORD_USER_ID}/identities/0/profile`;
  
  try {
    await axios.patch(url, payload, {
      headers: {
        Authorization: `Bot ${DISCORD_BOT_TOKEN}`,
        "Content-Type": "application/json"
      }
    });
    console.log(`Updated Widget: ${finalDaysLeft} days left (${months} Months, ${days} Days) | ${elapsedDays}/${totalDays}`);
  } catch (error) {
    console.error("Failed to update widget:", error.response ? error.response.data : error.message);
  }
}

updateCountdownClock();