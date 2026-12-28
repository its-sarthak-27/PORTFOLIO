// Resolve the configured account, not the legacy display value. A profile link
// also supports CMS records saved before the dedicated username field existed.
export const cleanLeetCodeUsername = value => {
  const name = typeof value === "string" ? value.trim().replace(/^@/, "") : "";
  return /^[A-Za-z0-9_-]{1,100}$/.test(name) ? name : "";
};

export function leetCodeUsernameFromUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || !["leetcode.com", "www.leetcode.com"].includes(url.hostname)) return "";
    const match = url.pathname.match(/^\/u\/([A-Za-z0-9_-]+)\/?$/i);
    return cleanLeetCodeUsername(match?.[1]);
  } catch {
    return "";
  }
}

export function resolveLeetCodeUsername(row, fallback = "") {
  if (!row) return fallback;
  return cleanLeetCodeUsername(row.leetcodeUsername) ||
    leetCodeUsernameFromUrl(row.href) ||
    cleanLeetCodeUsername(row.githubUsername) ||
    cleanLeetCodeUsername(row.value) || fallback;
}

export function selectHomePhotos(rows, hasImage, fallbackLimit = 8) {
  const available = (Array.isArray(rows) ? rows : []).filter(
    item => item && !item.archived && hasImage(item)
  );
  const featured = available.filter(item => item.featured === true);
  return featured.length ? featured : available.slice(0, fallbackLimit);
}
