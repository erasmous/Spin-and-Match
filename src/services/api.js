
const API_URL = import.meta.env.VITE_API_URL;

async function request(action, payload = {}) {
  if (!API_URL) {
    throw new Error("API URL is not configured.");
  }

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain;charset=utf-8"
    },
    body: JSON.stringify({
      action,
      ...payload
    })
  });

  if (!response.ok) {
    throw new Error("Unable to communicate with the server.");
  }

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.message || "Something went wrong.");
  }

  return result.data;
}

export const getParticipant = (token) =>
  request("participant", { token });

export const spinWheel = (token) =>
  request("spin", { token });

export const getAdminResults = (password) =>
  request("adminResults", { password });
