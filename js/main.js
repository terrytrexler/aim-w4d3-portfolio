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
