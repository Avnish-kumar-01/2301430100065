/**
 * Notification API Service
 * Fetches notifications from the AffordMed Evaluation Service API.
 * Supports query parameters: limit, page, notification_type
 */

const BASE_URL = "http://20.244.56.144/evaluation-service";

const TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJhMjAyM2NzZTk1MzlAaW1zZWMuYWMuaW4iLCJleHAiOjE3ODA4OTkyNTQsImlhdCI6MTc4MDg5ODM1NCwiaXNzIjoiQWZmb3JkIE1lZGljYWwgVGVjaG5vbG9naWVzIFByaXZhdGUgTGltaXRlZCIsImp0aSI6Ijc3YTBkMzY3LWRkNzEtNGMzMS04M2Y2LWI4NTI0Y2M3OWE3NCIsImxvY2FsZSI6ImVuLUlOIiwibmFtZSI6ImF2bmlzaCBrdW1hciIsInN1YiI6ImJhZWViZjE4LTg0OGEtNDBiNi1iMDg3LTYyZGU4MjYzMTk0YyJ9LCJlbWFpbCI6ImEyMDIzY3NlOTUzOUBpbXNlYy5hYy5pbiIsIm5hbWUiOiJhdm5pc2gga3VtYXIiLCJyb2xsTm8iOiIyMzAxNDMwMTAwMDY1IiwiYWNjZXNzQ29kZSI6Im55WFFNdSIsImNsaWVudElEIjoiYmFlZWJmMTgtODQ4YS00MGI2LWIwODctNjJkZTgyNjMxOTRjIiwiY2xpZW50U2VjcmV0IjoiQUd6WU5HVE1qZVhIbmNkeCJ9.imFQwm3DJ1blSCwcS_pJi2XyrNv_t6Bi6zoop49iOiA";

/**
 * Fetch notifications from the API.
 * @param {Object} params - Query parameters
 * @param {number} [params.limit] - Number of notifications per page
 * @param {number} [params.page] - Page number
 * @param {string} [params.notification_type] - Filter by type: event | result | placement
 * @returns {Promise<Object>} API response with notifications array
 */
export async function fetchNotifications({ limit, page, notification_type } = {}) {
  const url = new URL(`${BASE_URL}/notifications`);

  if (limit) url.searchParams.set("limit", limit);
  if (page) url.searchParams.set("page", page);
  if (notification_type) url.searchParams.set("notification_type", notification_type);

  try {
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("[NotificationService] Fetch error:", error);
    throw error;
  }
}

/**
 * Fetch ALL notifications by paginating through every page.
 * Used for the priority inbox algorithm.
 * @param {string} [notification_type] - Optional type filter
 * @returns {Promise<Array>} All notification objects
 */
export async function fetchAllNotifications(notification_type) {
  const allNotifications = [];
  let page = 1;
  const limit = 50;
  let hasMore = true;

  while (hasMore) {
    try {
      const params = { limit, page };
      if (notification_type) params.notification_type = notification_type;

      const data = await fetchNotifications(params);
      const notifications = data.notifications || [];

      if (notifications.length === 0) {
        hasMore = false;
      } else {
        allNotifications.push(...notifications);
        page++;
        // Safety limit to prevent infinite loop
        if (page > 20) hasMore = false;
      }
    } catch {
      hasMore = false;
    }
  }

  return allNotifications;
}
