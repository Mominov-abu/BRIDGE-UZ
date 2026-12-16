(() => {
  const $ = (selector) => document.querySelector(selector);
  const languageSelect = $("#languageSelect");
  const themeToggle = $("#themeToggle");
  const menuToggle = $("#menuToggle");
  const mainNav = $("#mainNav");
  const toast = $("#toast");
  let currentLanguage = localStorage.getItem("bridge-language") || "uz";

  function t(key) {
    return (window.BRIDGE_TRANSLATIONS[currentLanguage] || window.BRIDGE_TRANSLATIONS.uz)[key] || key;
  }

  function applyLanguage(lang) {
    currentLanguage = lang;
    localStorage.setItem("bridge-language", lang);
    document.documentElement.lang = lang;
    languageSelect.value = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const value = t(el.dataset.i18n);
      if (value) el.innerHTML = value;
    });
    $("#interestSelect").options[0].textContent = t("matchTechnology");
    $("#interestSelect").options[1].textContent = t("matchCulture");
    $("#interestSelect").options[2].textContent = t("matchEducation");
    $("#interestSelect").options[3].textContent = t("matchEnvironment");
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2800);
  }

  languageSelect.addEventListener("change", (event) => applyLanguage(event.target.value));

  const savedTheme = localStorage.getItem("bridge-theme") || "light";
  if (savedTheme === "dark") document.body.classList.add("dark");
  themeToggle.textContent = document.body.classList.contains("dark") ? "☾" : "☼";
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    const dark = document.body.classList.contains("dark");
    localStorage.setItem("bridge-theme", dark ? "dark" : "light");
    themeToggle.textContent = dark ? "☾" : "☼";
  });

  menuToggle.addEventListener("click", () => {
    const open = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.textContent = open ? "✕" : "☰";
  });
  mainNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "☰";
  }));

  $("#matchButton").addEventListener("click", () => {
    const interest = $("#interestSelect").value;
    $("#matchResult").textContent = t("matchFound") + " (" + t("match" + interest[0].toUpperCase() + interest.slice(1)) + ")";
    $("#matchResult").classList.add("match-active");
  });

  document.querySelectorAll(".quiz-options button").forEach((button) => {
    button.addEventListener("click", () => {
      $("#quizFeedback").textContent = t(button.dataset.answer === "correct" ? "correct" : "wrong");
      $("#quizFeedback").style.color = button.dataset.answer === "correct" ? "#15966f" : "#d17a36";
    });
  });


  $("#year").textContent = new Date().getFullYear();

  applyLanguage(currentLanguage);

  // Highlight the navigation item matching the visible section.
  const sections = [...document.querySelectorAll("main section[id]")];
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const active = mainNav.querySelector(`a[href="#${entry.target.id}"]`);
          if (active) {
            mainNav.querySelectorAll("a").forEach((a) => a.classList.remove("active"));
            active.classList.add("active");
          }
        }
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach((section) => observer.observe(section));
  }
})();