require('dotenv').config();
const axios = require('axios');

const DISCORD_APP_ID = process.env.DISCORD_APP_ID;
const DISCORD_USER_ID = process.env.DISCORD_USER_ID;
const DISCORD_BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;

async function updateDoomsdayClock() {
  const announceDate = new Date("2024-07-27T00:00:00Z"); 
  const releaseDate = new Date("2026-12-18T05:00:00Z");
  const today = new Date();
  
  // 1. Math for Total and Final Days Left
  const totalDuration = releaseDate - announceDate;
  const totalDays = Math.floor(totalDuration / (1000 * 60 * 60 * 24));
  
  const timeDiff = releaseDate - today;
  const finalDaysLeft = Math.max(0, Math.floor(timeDiff / (1000 * 60 * 60 * 24)));

  // THE FIX: Calculate elapsed days algebraically so they always sum perfectly to 874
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
    username: "Doomsday Clock", 
    data: {
      dynamic: [
        { type: 3, name: "hero_image", value: { url: "https://i.ytimg.com/vi/X1aFkAkFASk/maxresdefault.jpg" } },
        { type: 1, name: "title", value: "Avengers: Doomsday Countdown" },
        
        { type: 1, name: "days_left", value: `${finalDaysLeft} Days Until Timeline Collapse` },
        { type: 1, name: "status_text", value: "Phase 6 approaches..." },
        
        { type: 1, name: "progress_text", value: `${months} Months, ${days} Days Remaining` },
        { type: 1, name: "progress_subtitle", value: "July 2024 • Aug 2026 • Dec 18, 2026" },
        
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

updateDoomsdayClock();