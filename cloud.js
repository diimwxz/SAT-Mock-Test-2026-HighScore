const HARDCODED_FIREBASE_URL = "https://mrs-group-portal-7df82-default-rtdb.asia-southeast1.firebasedatabase.app";

function getFirebaseUrl() {
  return HARDCODED_FIREBASE_URL;
}

async function cloudFetch(url, options = {}, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);
      const res = await fetch(url, { ...options, signal: controller.signal });
      clearTimeout(timeoutId);
      if (res.ok || attempt === retries) return res;
    } catch (err) {
      if (attempt === retries) throw err;
    }
    await new Promise(r => setTimeout(r, 1000 * attempt));
  }
}

function setSyncBadge(isOnline, message) {
  const badges = document.querySelectorAll(".sync-badge, #syncStatusBadge, #cloudStatus");
  badges.forEach(badge => {
    if (isOnline) {
      badge.textContent = "● Live Cloud Sync";
      badge.style.background = "#dcfce7";
      badge.style.color = "#166534";
    } else {
      badge.textContent = message || "● Offline (No Internet)";
      badge.style.background = "#fee2e2";
      badge.style.color = "#991b1b";
    }
  });
}

async function checkCloudConnection() {
  if (!navigator.onLine) {
    setSyncBadge(false, "● Offline (No Internet)");
    return false;
  }
  try {
    const res = await cloudFetch(`${HARDCODED_FIREBASE_URL}/mrs_ielts_hub_v4/announcements.json?shallow=true`, {}, 2);
    const ok = Boolean(res && res.ok);
    setSyncBadge(ok, ok ? "" : "● Cloud Unreachable");
    return ok;
  } catch (e) {
    setSyncBadge(false, "● Offline (No Internet)");
    return false;
  }
}

window.addEventListener("online", checkCloudConnection);
window.addEventListener("offline", () => setSyncBadge(false, "● Offline (No Internet)"));
document.addEventListener("DOMContentLoaded", checkCloudConnection);