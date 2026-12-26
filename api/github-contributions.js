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

  const query = `
    query($username: String!) {
      user(login: $username) {

        contributionsCollection {

          contributionCalendar {

            totalContributions

            weeks {

              contributionDays {

                contributionCount

                contributionLevel

                date

                weekday

              }

            }

          }

        }

      }
    }
  `;

  try {
    const response = await fetch(
      "https://api.github.com/graphql",
      {
        method: "POST",
        signal: AbortSignal.timeout(6500),

        headers: {
          Authorization: `Bearer ${token}`,

          "Content-Type": "application/json",

          "User-Agent": "portfolio",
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
        error: "GitHub API request failed",
      });
    }

    const result = await response.json();

    if (result.errors) {
      console.error(
        "GitHub GraphQL errors:",
        result.errors
      );

      return res.status(500).json({
        error: "GitHub GraphQL request failed",
      });
    }

    const calendar =
      result?.data?.user
        ?.contributionsCollection
        ?.contributionCalendar;

    if (!calendar) {
      return res.status(404).json({
        error: "Contribution data not found",
      });
    }

    const days =
      calendar.weeks.flatMap(
        (week) =>
          week.contributionDays.map(
            (day) => ({
              date: day.date,

              count:
                day.contributionCount,

              level:
                day.contributionLevel,

              weekday:
                day.weekday,
            })
          )
      );

    return res.status(200).json({
      username,

      totalContributions:
        calendar.totalContributions,

      days,
    });

  } catch (error) {
    console.error(
      "Contribution API error:",
      error
    );

    return res.status(500).json({
      error:
        "Unable to load GitHub contributions",
    });
  }
}