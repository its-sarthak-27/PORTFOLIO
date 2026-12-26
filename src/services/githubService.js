import {cachedFetch} from "./cachedFetch";
export async function getGitHubData(username) {
  const response = await cachedFetch(
    `/api/github?username=${encodeURIComponent(username)}`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data?.error ||
      `GitHub API Error: ${response.status}`
    );
  }

  return {
    profile: {
      username:
        data?.profile?.username ||
        username,

      name:
        data?.profile?.name ||
        username,

      avatar:
        data?.profile?.avatar ||
        "",

      bio:
        data?.profile?.bio ||
        "",

      profileUrl:
        data?.profile?.profileUrl ||
        `https://github.com/${username}`,
    },

    stats: {
      repositories:
        data?.stats?.repositories ?? 0,

      stars:
        data?.stats?.stars ?? 0,

      followers:
        data?.stats?.followers ?? 0,

      following:
        data?.stats?.following ?? 0,
    },

    languages:
      Array.isArray(data?.languages)
        ? data.languages
        : [],
  };
}