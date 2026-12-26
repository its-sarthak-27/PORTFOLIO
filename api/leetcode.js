export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Method not allowed",
    });
  }

  const username = req.query.username;

  if (!username) {
    return res.status(400).json({
      error: "LeetCode username is required",
    });
  }

  const query = `
    query userProfile($username: String!) {
      matchedUser(username: $username) {
        username

        profile {
          realName
          userAvatar
          ranking
          reputation
        }

        submitStatsGlobal {
          acSubmissionNum {
            difficulty
            count
            submissions
          }
        }
      }
    }
  `;

  try {
    const response = await fetch(
      "https://leetcode.com/graphql",
      {
        method: "POST",
        signal: AbortSignal.timeout(6500),

        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "User-Agent": "Mozilla/5.0",
          Referer: `https://leetcode.com/u/${username}/`,
        },

        body: JSON.stringify({
          query,
          variables: {
            username,
          },
        }),
      }
    );

    if (!response.ok) {
      return res.status(response.status).json({
        error: `LeetCode API request failed: ${response.status}`,
      });
    }

    const result = await response.json();

    if (result.errors) {
      console.error(
        "LeetCode GraphQL error:",
        result.errors
      );

      return res.status(500).json({
        error: "LeetCode GraphQL request failed",
      });
    }

    const user = result?.data?.matchedUser;

    if (!user) {
      return res.status(404).json({
        error: "LeetCode user not found",
      });
    }

    const stats =
      user.submitStatsGlobal
        ?.acSubmissionNum || [];

    const getCount = (difficulty) =>
      stats.find(
        (item) =>
          item.difficulty === difficulty
      )?.count ?? 0;

    return res.status(200).json({
      profile: {
        username: user.username,

        name:
          user.profile?.realName ||
          user.username,

        avatar:
          user.profile?.userAvatar || "",

        ranking:
          user.profile?.ranking ?? null,

        reputation:
          user.profile?.reputation ?? 0,

        profileUrl:
          `https://leetcode.com/u/${user.username}/`,
      },

      solved: {
        total: getCount("All"),
        easy: getCount("Easy"),
        medium: getCount("Medium"),
        hard: getCount("Hard"),
      },
    });

  } catch (error) {
    console.error(
      "LeetCode API error:",
      error
    );

    return res.status(500).json({
      error: "Unable to load LeetCode data",
    });
  }
}