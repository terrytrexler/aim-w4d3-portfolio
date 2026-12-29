// Shared by the files in the api folder. Asks FRED for one list of weekly rates.

async function getWeeks(seriesId, choices) {
  const url = new URL("https://api.stlouisfed.org/fred/series/observations");
  url.search = new URLSearchParams({
    series_id: seriesId,
    api_key: process.env.FRED_API_KEY, // the secret saved in Vercel
    file_type: "json",
    sort_order: "desc", // newest first
    ...choices
  });

  if (!process.env.FRED_API_KEY) throw new Error("FRED_API_KEY is not set");
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`FRED answered with ${response.status}`);
  const data = await response.json();

  // FRED uses "." when a week has no number
  return data.observations.filter((week) => week.value !== ".");
}

module.exports = { getWeeks };
