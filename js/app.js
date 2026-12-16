
(() => {
  "use strict";

  const $ = (selector, parent = document) =>
    parent.querySelector(selector);

  const $$ = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];

  const languageSelect = $("#languageSelect");
  const themeToggle = $("#themeToggle");
  const menuToggle = $("#menuToggle");
  const mainNav = $("#mainNav");
  const toast = $("#toast");

  const translations = window.BRIDGE_TRANSLATIONS || {};
  const supportedLanguages = ["uz", "en", "ru"];

  const htmlTranslationKeys = new Set([
    "heroTitle",
    "introTitle",
    "communityTitle",
    "opportunitiesTitle",
    "cultureTitle",
    "joinTitle"
  ]);

  function safeStorageGet(key, fallback) {
    try {
      return localStorage.getItem(key) || fallback;
    } catch {
      return fallback;
    }
  }

  function safeStorageSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      console.warn("Sozlamani saqlab bo‘lmadi:", error);
    }
  }

  let currentLanguage = safeStorageGet("bridge-language", "uz");

  if (!supportedLanguages.includes(currentLanguage)) {
    currentLanguage = "uz";
  }

  function t(key) {
    return (
      translations[currentLanguage]?.[key] ??
      translations.uz?.[key] ??
      key
    );
  }

  function showToast(message) {
    if (!toast) {
      console.info(message);
      return;
    }

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2800);
  }

  // LANGUAGE SYSTEM
  function applyLanguage(lang) {
    if (!supportedLanguages.includes(lang)) {
      lang = "uz";
    }

    currentLanguage = lang;
    safeStorageSet("bridge-language", lang);

    document.documentElement.lang = lang;

    if (languageSelect) {
      languageSelect.value = lang;
    }

    $$("[data-i18n]").forEach((element) => {
      const key = element.dataset.i18n;
      const value = t(key);

      if (htmlTranslationKeys.has(key)) {
        element.innerHTML = value;
      } else {
        element.textContent = value;
      }
    });

    const interestSelect = $("#interestSelect");

    if (interestSelect) {
      const keys = [
        "matchTechnology",
        "matchCulture",
        "matchEducation",
        "matchEnvironment"
      ];

      [...interestSelect.options].forEach((option, index) => {
        if (keys[index]) {
          option.textContent = t(keys[index]);
        }
      });
    }
  }

  if (languageSelect) {
    languageSelect.addEventListener("change", (event) => {
      applyLanguage(event.target.value);

      showToast(
        currentLanguage === "uz"
          ? "Til o‘zgartirildi"
          : currentLanguage === "en"
            ? "Language changed"
            : "Язык изменён"
      );
    });
  }

  // THEME SYSTEM
  const savedTheme = safeStorageGet("bridge-theme", "light");

  if (savedTheme === "dark") {
    document.body.classList.add("dark");
  }

  function updateThemeButton() {
    if (!themeToggle) return;

    const dark = document.body.classList.contains("dark");

    themeToggle.textContent = dark ? "☾" : "☼";

    themeToggle.setAttribute(
      "aria-label",
      dark ? "Switch to light mode" : "Switch to dark mode"
    );
  }

  updateThemeButton();

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      document.body.classList.toggle("dark");

      const dark = document.body.classList.contains("dark");

      safeStorageSet(
        "bridge-theme",
        dark ? "dark" : "light"
      );

      updateThemeButton();
    });
  }

  // MOBILE NAVIGATION
  function closeMenu() {
    if (!mainNav || !menuToggle) return;

    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "☰";
  }

  if (menuToggle && mainNav) {
    menuToggle.setAttribute("aria-expanded", "false");

    menuToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");

      menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
      );

      menuToggle.textContent = isOpen ? "✕" : "☰";
    });

    $$("a", mainNav).forEach((link) => {
      link.addEventListener("click", closeMenu);
    });
  }

  // DEMO PARTNER MATCHING
  const matchButton = $("#matchButton");

  if (matchButton) {
    matchButton.addEventListener("click", () => {
      const interestSelect = $("#interestSelect");
      const result = $("#matchResult");

      if (!interestSelect || !result) return;

      const interest = interestSelect.value;

      if (!interest) {
        showToast(
          currentLanguage === "uz"
            ? "Avval yo‘nalishni tanlang."
            : currentLanguage === "en"
              ? "Please select an interest first."
              : "Сначала выберите направление."
        );
        return;
      }

      const key =
        "match" +
        interest.charAt(0).toUpperCase() +
        interest.slice(1);

      result.textContent =
        t("matchFound") + " (" + t(key) + ")";

      result.classList.add("match-active");
    });
  }

  // CULTURE QUIZ
  const quizButtons = $$(".quiz-options button");

  quizButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const feedback = $("#quizFeedback");

      if (!feedback) return;

      const correct = button.dataset.answer === "correct";

      feedback.textContent = t(
        correct ? "correct" : "wrong"
      );

      feedback.style.color = correct
        ? "#15966f"
        : "#d17a36";

      quizButtons.forEach((item) => {
        item.disabled = true;
      });

      // Javob tanlangach qayta boshlash imkoniyati.
      const existing = $("#quizRestart");

      if (!existing) {
        const restart = document.createElement("button");

        restart.id = "quizRestart";
        restart.type = "button";
        restart.textContent =
          currentLanguage === "uz"
            ? "Qayta boshlash"
            : currentLanguage === "en"
              ? "Try again"
              : "Попробовать снова";

        restart.addEventListener("click", () => {
          quizButtons.forEach((item) => {
            item.disabled = false;
          });

          feedback.textContent = "";
          restart.remove();
        });

        feedback.insertAdjacentElement("afterend", restart);
      }
    });
  });

  // CURRENT YEAR
  const year = $("#year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // ACTIVE NAVIGATION
  if (mainNav && "IntersectionObserver" in window) {
    const sections = $$("main section[id]");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const active = $(
            `a[href="#${entry.target.id}"]`,
            mainNav
          );

          if (!active) return;

          $$("a", mainNav).forEach((link) => {
            link.classList.remove("active");
          });

          active.classList.add("active");
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px"
      }
    );

    sections.forEach((section) => {
      observer.observe(section);
    });
  }

  // INITIALIZE APPLICATION
  applyLanguage(currentLanguage);

  console.log("BRIDGE UZ application initialized successfully.");

})();
