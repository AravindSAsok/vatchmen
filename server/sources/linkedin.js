import { load } from "cheerio";

const POSTED_WITHIN = {
  "24h": 60 * 60 * 24,
  "3d": 60 * 60 * 24 * 3,
  "7d": 60 * 60 * 24 * 7,
  "30d": 60 * 60 * 24 * 30
};

function cleanText(value) {
  return (value || "").replace(/\\s+/g, " ").trim();
}

function normalizeJobUrl(href) {
  if (!href) return null;
  try {
    const url = new URL(href, "https://www.linkedin.com");
    url.search = "";
    url.hash = "";
    return url.href;
  } catch {
    return null;
  }
}

export async function searchLinkedInJobs({ keywords, location, postedWithin, limit = 25 }) {
  const ageSeconds = POSTED_WITHIN[postedWithin] ?? POSTED_WITHIN["7d"];
  const params = new URLSearchParams({
    keywords,
    location,
    f_TPR: `r${ageSeconds}`,
    start: "0"
  });

  const endpoint = `https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?${params.toString()}`;
  const response = await fetch(endpoint, {
    headers: {
      "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      "Accept": "text/html,application/xhtml+xml"
    },
    signal: AbortSignal.timeout(12000)
  });

  if (!response.ok) {
    const error = new Error(`LinkedIn returned HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }

  const html = await response.text();
  const $ = load(html);
  const jobs = [];

  $(".base-card, .job-search-card").each((_, element) => {
    if (jobs.length >= limit) return false;

    const card = $(element);
    const title = cleanText(card.find(".base-search-card__title, .job-search-card__title").first().text());
    const company = cleanText(card.find(".base-search-card__subtitle, .job-search-card__company-name").first().text());
    const jobLocation = cleanText(card.find(".job-search-card__location, .base-search-card__metadata").first().text());
    const postedText = cleanText(card.find("time").first().attr("datetime") || card.find("time").first().text());
    const link = normalizeJobUrl(card.find("a.base-card__full-link, a[href*='/jobs/view/']").first().attr("href"));

    if (!title || !link) return;

    const cardText = cleanText(card.text());
    const easyApply = /easy apply/i.test(cardText);
    const idMatch = link.match(/jobs\/view\/(\d+)/);

    jobs.push({
      id: idMatch?.[1] || link,
      title,
      company: company || "Company not listed",
      location: jobLocation || "Location not listed",
      postedAt: postedText || null,
      postedLabel: postedText || "Date unavailable",
      applicationType: easyApply ? "Easy Apply" : "Standard / type not specified",
      url: link,
      source: "LinkedIn"
    });
  });

  const uniqueJobs = [...new Map(jobs.map((job) => [job.url, job])).values()];
  return {
    jobs: uniqueJobs,
    source: "LinkedIn",
    fetchedAt: new Date().toISOString(),
    total: uniqueJobs.length
  };
}
