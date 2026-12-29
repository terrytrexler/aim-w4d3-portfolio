// Shared by all three pages. Each part runs only if its section is on the page.

// ===== Every page: hamburger menu =====
const menuButton = document.querySelector("#menu-button");
const menu = document.querySelector("#menu");

function setMenu(isOpen) {
  menu.classList.toggle("open", isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));
}

menuButton.addEventListener("click", () => {
  setMenu(!menu.classList.contains("open"));
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.classList.contains("open")) {
    setMenu(false);
    menuButton.focus();
  }
});

// ===== Homepage: typing animation =====
const typedIntro = document.querySelector("#typed-intro");
const wantsLessMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (typedIntro && !wantsLessMotion) {
  const fullText = typedIntro.textContent;
  let lettersShown = 0;

  typedIntro.textContent = "";
  typedIntro.classList.add("typing"); // shows the blinking cursor

  const timer = setInterval(() => {
    lettersShown = lettersShown + 1;
    typedIntro.textContent = fullText.slice(0, lettersShown);

    if (lettersShown === fullText.length) {
      clearInterval(timer); // finished, so stop
      typedIntro.classList.remove("typing");
    }
  }, 40); // one letter every 40 milliseconds
}

// ===== City Blogs page: cards and filter =====
const cityList = document.querySelector("#city-list");

if (cityList) {
  // Cities: the array is where the data lives. Add a city by copying one block.
  const cities = [
    {
      name: "Virginia Beach",
      category: "beaches",
      description: "An oceanfront boardwalk, plus the trails of First Landing State Park.",
      link: "https://www.visitvirginiabeach.com/"
    },
    {
      name: "Hampton",
      category: "beaches",
      description: "Buckroe Beach on the Chesapeake Bay, with historic Fort Monroe nearby.",
      link: "https://visithampton.com/"
    },
    {
      name: "Williamsburg",
      category: "history",
      description: "Walk through the 1700s at Colonial Williamsburg.",
      link: "https://www.visitwilliamsburg.com/"
    },
    {
      name: "Norfolk",
      category: "history",
      description: "A Navy city on the water, and home of the Battleship Wisconsin.",
      link: "https://www.visitnorfolk.com/"
    },
    {
      name: "Chesapeake",
      category: "outdoors",
      description: "Bike, walk, or paddle along the Dismal Swamp Canal.",
      link: "https://www.visitchesapeake.com/"
    },
    {
      name: "Newport News",
      category: "outdoors",
      description: "Lakes, trails, and camping at Newport News Park.",
      link: "https://www.visitnewportnews.com/"
    }
  ];
  let activeCategory = "all"; // which filter button is on

  const filterButtons = document.querySelectorAll("#city-filters button");
  const cityEmpty = document.querySelector("#city-empty");
  const cityCount = document.querySelector("#city-count");

  // Clears the list, then redraws the cities that match the active category
  function renderCities() {
    cityList.textContent = "";

    const visibleCities = cities.filter((city) => {
      return activeCategory === "all" || city.category === activeCategory;
    });

    visibleCities.forEach((city) => {
      const card = document.createElement("li");

      const category = document.createElement("p");
      category.className = "category";
      category.textContent = city.category;

      const title = document.createElement("h2");
      title.textContent = city.name;

      const description = document.createElement("p");
      description.textContent = city.description;

      const link = document.createElement("a");
      link.href = city.link;
      link.textContent = `Explore ${city.name}`;

      card.append(category, title, description, link);
      cityList.append(card);
    });

    cityEmpty.hidden = visibleCities.length > 0;
    cityCount.textContent = `Showing ${visibleCities.length} of ${cities.length} cities`;

    filterButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.category === activeCategory));
    });
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category;
      renderCities();
    });
  });

  renderCities(); // draw the cards when the page first loads
}

// ===== Contact page: form validation =====
const contactForm = document.querySelector("#contact-form");

if (contactForm) {
  const formResult = document.querySelector("#form-result");
  const fields = [
    document.querySelector("#name"),
    document.querySelector("#email"),
    document.querySelector("#message")
  ];

  // Returns the problem with a field, or "" if it's fine
  function findProblem(field) {
    const value = field.value.trim();

    if (field.id === "name" && value === "") {
      return "Please enter your name.";
    }
    if (field.id === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return "Please enter an email like name@example.com.";
    }
    if (field.id === "message" && value.length < 10) {
      return "Please write at least 10 characters.";
    }
    return "";
  }

  // Shows or clears the message under one field. Returns true if the field is fine.
  function checkField(field) {
    const problem = findProblem(field);
    document.querySelector(`#${field.id}-error`).textContent = problem;
    field.setAttribute("aria-invalid", String(problem !== ""));
    return problem === "";
  }

  fields.forEach((field) => {
    // Once a field is marked wrong, recheck it as the person fixes it
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") checkField(field);
    });
  });

  contactForm.addEventListener("submit", (e) => {
    e.preventDefault(); // stop the page from reloading
    formResult.textContent = "";

    const badFields = fields.filter((field) => !checkField(field));
    if (badFields.length > 0) {
      badFields[0].focus(); // jump to the first problem
      return;
    }

    // Nothing is sent yet. That needs a form service or a server.
    const name = fields[0].value.trim();
    formResult.textContent = `Thanks, ${name}! Everything looks good, but this form isn't connected yet, so your message was not sent.`;
  });
}

// ===== City Blogs page: city weather search =====
const weatherForm = document.querySelector("#weather-form");

if (weatherForm) {
  const weatherInput = document.querySelector("#weather-city");
  const weatherButton = weatherForm.querySelector("button");
  const weatherResult = document.querySelector("#weather-result");

  // Asks an API for data. Stops with an error if the API has a problem.
  async function getData(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`The API answered with ${response.status}`);
    return await response.json();
  }

  // Turns 50 into "50°F / 10°C"
  function showTemperature(fahrenheit) {
    const celsius = (fahrenheit - 32) * 5 / 9;
    return `${Math.round(fahrenheit)}°F / ${Math.round(celsius)}°C`;
  }

  // Turns "2026-12-28T17:00" into "5 PM"
  function showHour(time) {
    const hour = Number(time.slice(11, 13)); // 0 to 23
    return `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`;
  }

  function renderWeather(place, weather) {
    const card = document.createElement("div");
    card.className = "weather-card";

    const title = document.createElement("h3");
    const country = place.country_code === "US" ? "" : place.country;
    // Avoids "Tokyo, Tokyo, Japan"
    const state = country && place.admin1 === place.name ? "" : place.admin1;
    // filter(Boolean) skips any part that's missing
    title.textContent = [place.name, state, country].filter(Boolean).join(", ");

    const time = document.createElement("p");
    const localTime = new Date().toLocaleTimeString("en-US", {
      timeZone: weather.timezone, // the city's time zone, not yours
      hour: "numeric",
      minute: "2-digit"
    });
    time.textContent = `Current time: ${localTime}`;

    const stats = document.createElement("dl");
    const rows = [
      ["Now", weather.current.temperature_2m],
      ["High", weather.daily.temperature_2m_max[0]],
      ["Low", weather.daily.temperature_2m_min[0]]
    ];
    rows.forEach(([label, temperature]) => {
      const row = document.createElement("div");
      const name = document.createElement("dt");
      name.textContent = label;
      const value = document.createElement("dd");
      value.textContent = showTemperature(temperature);
      row.append(name, value);
      stats.append(row);
    });

    const hoursTitle = document.createElement("h4");
    hoursTitle.textContent = "Next 12 hours";

    const hours = document.createElement("ol");
    weather.hourly.time.forEach((hourTime, index) => {
      const item = document.createElement("li");
      const hourName = document.createElement("strong");
      hourName.textContent = showHour(hourTime);
      const hourTemperature = document.createElement("span");
      // The times and temperatures are two lists in the same order
      hourTemperature.textContent = showTemperature(weather.hourly.temperature_2m[index]);
      item.append(hourName, hourTemperature);
      hours.append(item);
    });

    card.append(title, time, stats, hoursTitle, hours);
    weatherResult.textContent = "";
    weatherResult.append(card);
  }

  async function searchWeather(city) {
    weatherResult.textContent = "Loading..."; // this also clears the last result
    weatherButton.disabled = true;

    try {
      // Endpoint 1: turn the city name into a latitude and longitude
      const cityData = await getData(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en`
      );
      if (!cityData.results) {
        weatherResult.textContent = "City not found - check your spelling.";
        return;
      }
      const place = cityData.results[0];

      // Endpoint 2: use that latitude and longitude to get the weather
      const weather = await getData(
        `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
        "&current=temperature_2m&daily=temperature_2m_max,temperature_2m_min" +
        "&hourly=temperature_2m&forecast_hours=12" +
        "&temperature_unit=fahrenheit&timezone=auto&forecast_days=1"
      );

      renderWeather(place, weather);
    } catch (error) {
      console.error(error);
      weatherResult.textContent = "Couldn't get the weather. Please try again.";
    } finally {
      weatherButton.disabled = false; // runs whether it worked or not
    }
  }

  weatherForm.addEventListener("submit", (e) => {
    e.preventDefault(); // stop the page from reloading

    const city = weatherInput.value.trim();
    if (city === "") {
      weatherResult.textContent = "Please type a city.";
      return;
    }
    searchWeather(city);
  });
}

// ===== Mortgage Rates page: live rates and payment calculator =====
const ratesBox = document.querySelector("#rates");

if (ratesBox) {
  const paymentForm = document.querySelector("#payment-form");
  const paymentResult = document.querySelector("#payment-result");
  const yearsSelect = document.querySelector("#years");
  const rateInput = document.querySelector("#rate");
  const historyLoan = document.querySelector("#history-loan");
  const historyWeeks = document.querySelector("#history-weeks");
  const historySort = document.querySelector("#history-sort");
  let liveRates = null; // filled in when the rates arrive
  let weeklyRates = { 30: [], 15: [] }; // one list for each loan length

  // Turns "2026-12-24" into "Dec 24, 2026"
  function showDate(date) {
    // T00:00 keeps the date from shifting a day in US time zones
    return new Date(`${date}T00:00`).toLocaleDateString("en-US", { dateStyle: "medium" });
  }

  function makeRateCard(title, info) {
    const card = document.createElement("div");
    card.className = "rate-card";

    const name = document.createElement("p");
    name.textContent = title;
    const rate = document.createElement("strong");
    rate.textContent = `${info.rate.toFixed(2)}%`;
    const yearAgo = document.createElement("p");
    yearAgo.textContent = `A year ago: ${info.yearAgo.toFixed(2)}%`;
    const date = document.createElement("p");
    date.textContent = `Week of ${showDate(info.date)}`;

    card.append(name, rate, yearAgo, date);
    return card;
  }

  // FRED sends 4 fields for each week. Keep only the 2 we need.
  function toWeeklyRates(observations) {
    return observations.map((week) => {
      return { date: week.date, rate: Number(week.value) };
    });
  }

  // How much a week's rate changed from the week before, like "+0.06"
  function showChange(week, weekBefore) {
    if (!weekBefore) return "";
    const difference = (week.rate - weekBefore.rate).toFixed(2);
    return difference > 0 ? `+${difference}` : difference;
  }

  // Turns a list of weeks (newest first) into the text for each table row
  function makeRows(weeks) {
    return weeks.map((week, index) => {
      return [showDate(week.date), `${week.rate.toFixed(2)}%`, showChange(week, weeks[index + 1])];
    });
  }

  function drawRows(tableBody, rows) {
    tableBody.textContent = ""; // clear old rows first
    rows.forEach((cells) => {
      const row = document.createElement("tr");
      cells.forEach((text) => {
        const cell = document.createElement("td");
        cell.textContent = text;
        row.append(cell);
      });
      tableBody.append(row);
    });
  }

  // Reads the three controls, then redraws the table to match.
  // It uses the rates we already have, so it never calls the API again.
  function renderRateHistory() {
    const section = document.querySelector("#rate-history");
    const table = section.querySelector("table");
    const tableBody = section.querySelector("tbody");
    const status = document.querySelector("#history-status");

    const rows = makeRows(weeklyRates[historyLoan.value]).slice(0, Number(historyWeeks.value));
    if (historySort.value === "oldest") rows.reverse();
    drawRows(tableBody, rows);

    section.hidden = false;
    table.hidden = rows.length === 0;
    status.textContent = rows.length === 0
      ? "No rates to show."
      : `Showing ${rows.length} weeks of the ${historyLoan.value}-year rate`;
  }

  // ----- Search by date -----
  const dateForm = document.querySelector("#date-form");
  const dateButton = dateForm.querySelector("button");
  const dateStatus = document.querySelector("#date-status");
  const dateResults = document.querySelector("#date-results");

  async function searchDates(loan, start, end) {
    dateStatus.textContent = "Loading...";
    dateButton.disabled = true;

    try {
      const response = await fetch(`/api/history?loan=${loan}&start=${start}&end=${end}`);
      if (!response.ok) throw new Error(`The API answered with ${response.status}`);
      const data = await response.json();
      const weeks = toWeeklyRates(data.observations);

      if (weeks.length === 0) {
        dateStatus.textContent = "No rates in that time period. Rates come out once a week, so try a longer one.";
        return;
      }

      drawRows(dateResults.querySelector("tbody"), makeRows(weeks));
      dateResults.hidden = false;
      dateResults.scrollTop = 0;
      dateStatus.textContent = `Found ${weeks.length} ${weeks.length === 1 ? "week" : "weeks"} of the ${loan}-year rate, newest first`;
    } catch (error) {
      console.error(error);
      dateStatus.textContent = "Couldn't load the rates. Please try again.";
    } finally {
      dateButton.disabled = false;
    }
  }

  dateForm.addEventListener("submit", (e) => {
    e.preventDefault();
    dateResults.hidden = true; // clear the last search

    const start = document.querySelector("#date-start").value;
    const end = document.querySelector("#date-end").value;

    if (start === "" || end === "") {
      dateStatus.textContent = "Please pick a start date and an end date.";
    } else if (start > end) {
      dateStatus.textContent = "The start date needs to be before the end date.";
    } else {
      searchDates(document.querySelector("#date-loan").value, start, end);
    }
  });

  // Puts the live rate for the chosen loan length in the rate box
  function fillRate() {
    if (!liveRates) return;
    const info = yearsSelect.value === "30" ? liveRates.thirtyYear : liveRates.fifteenYear;
    rateInput.value = info.rate;
  }

  async function loadRates() {
    ratesBox.textContent = "Loading...";

    try {
      // This is our own file, api/rates.js. It keeps the FRED key hidden.
      const response = await fetch("/api/rates");
      if (!response.ok) throw new Error(`The API answered with ${response.status}`);
      liveRates = await response.json();
      console.log("Response from FRED:", liveRates); // see the data shape in DevTools

      weeklyRates = {
        30: toWeeklyRates(liveRates.thirtyYear.observations),
        15: toWeeklyRates(liveRates.fifteenYear.observations)
      };
      console.log("Weekly rates:", weeklyRates);

      ratesBox.textContent = "";
      ratesBox.append(
        makeRateCard("30-year fixed", liveRates.thirtyYear),
        makeRateCard("15-year fixed", liveRates.fifteenYear)
      );
      if (rateInput.value === "") fillRate(); // don't replace a rate someone typed
    } catch (error) {
      console.error(error);
      ratesBox.textContent = "Couldn't load the rates. You can still type your own rate below.";
    }

    renderRateHistory(); // draws the table, or says there's nothing to show
  }

  // The standard formula for a fixed-rate loan
  function monthlyPayment(loan, yearlyRate, years) {
    const months = years * 12;
    const monthlyRate = yearlyRate / 100 / 12;
    if (monthlyRate === 0) return loan / months;
    return loan * monthlyRate / (1 - (1 + monthlyRate) ** -months);
  }

  yearsSelect.addEventListener("change", fillRate);
  [historyLoan, historyWeeks, historySort].forEach((control) => {
    control.addEventListener("change", renderRateHistory);
  });

  paymentForm.addEventListener("submit", (e) => {
    e.preventDefault(); // stop the page from reloading

    // valueAsNumber is NaN when a box is empty, and NaN fails every check below
    const price = document.querySelector("#price").valueAsNumber;
    const down = document.querySelector("#down").valueAsNumber;
    const rate = rateInput.valueAsNumber;

    if (!(price > 0)) {
      paymentResult.textContent = "Please enter a home price.";
    } else if (!(down >= 0 && down < 100)) {
      paymentResult.textContent = "Please enter a down payment from 0 to 99.";
    } else if (!(rate >= 0 && rate <= 30)) {
      paymentResult.textContent = "Please enter an interest rate from 0 to 30.";
    } else {
      const loan = price * (1 - down / 100);
      const payment = monthlyPayment(loan, rate, Number(yearsSelect.value));
      const dollars = payment.toLocaleString("en-US", { style: "currency", currency: "USD" });
      paymentResult.textContent = `About ${dollars} a month`;
    }
  });

  loadRates();
}
