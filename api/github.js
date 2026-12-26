export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Method not allowed",
    });
  }

  const username = req.query.username;

  if (!username) {
    return res.status(400).json({
      error: "GitHub username is required",
    });
  }

  const token = req.githubToken || process.env.GITHUB_TOKEN;

  if (!token) {
    return res.status(500).json({
      error: "GitHub token is not configured",
    });
  }

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "portfolio",
  };

  try {
    /* ================= PROFILE ================= */

    const profileResponse = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}`,
      { headers, signal: AbortSignal.timeout(6500) }
    );

    if (!profileResponse.ok) {
      const errorData = await profileResponse.json();

      console.error("GitHub profile error:", errorData);

      return res.status(profileResponse.status).json({
        error: "Unable to fetch GitHub profile",
      });
    }

    const profile = await profileResponse.json();


    /* ================= REPOSITORIES ================= */

    let page = 1;
    let repos = [];

    while (page <= 5) {
      const reposResponse = await fetch(
        `https://api.github.com/users/${encodeURIComponent(
          username
        )}/repos?per_page=100&page=${page}&sort=updated`,
        { headers, signal: AbortSignal.timeout(6500) }
      );

      if (!reposResponse.ok) {
        throw new Error(
          `Repository request failed: ${reposResponse.status}`
        );
      }

      const currentRepos =
        await reposResponse.json();

      repos.push(...currentRepos);

      if (currentRepos.length < 100) {
        break;
      }

      page++;
    }


    /* ================= REMOVE FORKS ================= */

    const originalRepos =
      repos.filter((repo) => !repo.fork);


    /* ================= STARS ================= */

    const stars =
      originalRepos.reduce(
        (total, repo) =>
          total + (repo.stargazers_count || 0),
        0
      );


    /* ================= LANGUAGES ================= */

    const languageTotals = {};

    await Promise.all(
      originalRepos.map(async (repo) => {
        try {
          const response = await fetch(
            repo.languages_url,
            { headers, signal: AbortSignal.timeout(6500) }
          );

          if (!response.ok) {
            return;
          }

          const repoLanguages =
            await response.json();

          Object.entries(repoLanguages).forEach(
            ([language, bytes]) => {
              languageTotals[language] =
                (languageTotals[language] || 0) +
                bytes;
            }
          );
        } catch {
          // Ignore language failure for one repository
        }
      })
    );


    const totalLanguageBytes =
      Object.values(languageTotals).reduce(
        (total, bytes) => total + bytes,
        0
      );


    const languages =
      Object.entries(languageTotals)
        .map(([name, bytes]) => ({
          name,

          percentage:
            totalLanguageBytes > 0
              ? (bytes / totalLanguageBytes) * 100
              : 0,
        }))

        .sort(
          (a, b) =>
            b.percentage - a.percentage
        )

        .slice(0, 6);


    /* ================= RESPONSE ================= */

    return res.status(200).json({
      profile: {
        username: profile.login,

        name:
          profile.name ||
          profile.login,

        avatar:
          profile.avatar_url,

        bio:
          profile.bio,

        profileUrl:
          profile.html_url,
      },

      stats: {
        repositories:
          profile.public_repos,

        stars,

        followers:
          profile.followers,

        following:
          profile.following,
      },

      languages,
    });

  } catch (error) {
    console.error(
      "GitHub API error:",
      error
    );

    return res.status(500).json({
      error: "Unable to load GitHub data",
    });
  }
}

