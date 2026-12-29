// Runs on Vercel. Gets the weekly rates between two dates, like:
// /api/history?loan=30&start=2020-01-01&end=2020-12-31
const { getWeeks } = require("../lib/fred.js");

const seriesIds = { 30: "MORTGAGE30US", 15: "MORTGAGE15US" };

// True for a real date written like 2020-01-31
function isDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const date = new Date(`${text}T00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
}

module.exports = async (request, response) => {
  const { loan, start, end } = request.query;

  // Never trust what comes in from the web. Check it before using it.
  if (!Object.hasOwn(seriesIds, loan) || !isDate(start) || !isDate(end) || start > end) {
    response.status(400).json({ error: "Please send a loan of 30 or 15, a start date, and an end date." });
    return;
  }

  try {
    const observations = await getWeeks(seriesIds[loan], {
      observation_start: start,
      observation_end: end
    });
    response.setHeader("Cache-Control", "s-maxage=3600");
    response.status(200).json({ observations });
  } catch (error) {
    console.error(error.message);
    response.status(502).json({ error: "Rates are not available right now." });
  }
};
