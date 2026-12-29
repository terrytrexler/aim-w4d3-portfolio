// Runs on Vercel, not in the browser, so visitors never see the FRED key.
// The page asks this file for rates, and this file asks FRED.

async function getSeries(id) {
  const url = new URL("https://api.stlouisfed.org/fred/series/observations");
  url.search = new URLSearchParams({
    series_id: id,
    api_key: process.env.FRED_API_KEY, // the secret saved in Vercel
    file_type: "json",
    sort_order: "desc", // newest first
    limit: "53" // this week, plus the 52 weeks before it
  });

  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`FRED answered with ${response.status}`);
  const data = await response.json();

  // FRED uses "." when a week has no number
  const weeks = data.observations.filter((week) => week.value !== ".");
  if (weeks.length === 0) throw new Error("FRED sent no rates");

  const newest = weeks[0];
  const oldest = weeks[weeks.length - 1];
  return {
    rate: Number(newest.value),
    date: newest.date,
    yearAgo: Number(oldest.value),
    observations: weeks // the full list from FRED, for the page to use
  };
}

module.exports = async (request, response) => {
  try {
    if (!process.env.FRED_API_KEY) throw new Error("FRED_API_KEY is not set");

    const [thirtyYear, fifteenYear] = await Promise.all([
      getSeries("MORTGAGE30US"),
      getSeries("MORTGAGE15US")
    ]);

    // Rates change once a week, so Vercel can reuse this answer for an hour
    response.setHeader("Cache-Control", "s-maxage=3600");
    response.status(200).json({ thirtyYear, fifteenYear });
  } catch (error) {
    console.error(error.message); // only you can see this, in Vercel's logs
    response.status(502).json({ error: "Rates are not available right now." });
  }
};
