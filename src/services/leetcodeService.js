import {cachedFetch} from "./cachedFetch";
export async function getLeetCodeData(username) {
  try {
    const response = await cachedFetch(
      `/api/leetcode?username=${encodeURIComponent(username)}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data?.error ||
        `LeetCode API Error: ${response.status}`
      );
    }

    return {
      profile: {
        username:
          data?.profile?.username || username,

        name:
          data?.profile?.name || username,

        avatar:
          data?.profile?.avatar || "",

        ranking:
          data?.profile?.ranking ?? null,

        reputation:
          data?.profile?.reputation ?? 0,

        profileUrl:
          data?.profile?.profileUrl ||
          `https://leetcode.com/u/${username}/`,
      },

      solved: {
        total:
          data?.solved?.total ?? 0,

        easy:
          data?.solved?.easy ?? 0,

        medium:
          data?.solved?.medium ?? 0,

        hard:
          data?.solved?.hard ?? 0,
      },
    };

  } catch (error) {
    console.error(
      "LeetCode Service Error:",
      error
    );

    throw error;
  }
}