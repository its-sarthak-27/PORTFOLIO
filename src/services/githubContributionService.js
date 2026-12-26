import {cachedFetch} from "./cachedFetch";
export async function getGitHubContributions(username) {
  const response = await cachedFetch(
    `/api/github-contributions?username=${encodeURIComponent(username)}`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data?.error ||
      `Contribution API failed: ${response.status}`
    );
  }

  return {
    username: data.username,
    totalContributions: data.totalContributions ?? 0,
    days: Array.isArray(data.days) ? data.days : [],
  };
}