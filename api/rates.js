// Runs on Vercel, not in the browser, so visitors never see the FRED key.
// The page asks this file for rates, and this file asks FRED.
const { getWeeks } = require("../lib/fred.js");

async function getSeries(id) {
  const weeks = await getWeeks(id, { limit: "53" }); // this week, plus the 52 before it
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
