
(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);

  const client = window.bridgeSupabase;

  const form = $("#authForm");
  const message = $("#authMessage");
  const submitButton = $("#submitButton");

  const loginTab = $("#loginTab");
  const signupTab = $("#signupTab");
  const nameField = $("#nameField");
  const fullNameInput = $("#fullName");
  const formTitle = $("#formTitle");
  const formSubtitle = $("#formSubtitle");
  const resetPasswordButton = $("#resetPassword");
  const emailInput = $("#email");
  const passwordInput = $("#password");

  if (
    !form ||
    !message ||
    !submitButton ||
    !loginTab ||
    !signupTab ||
    !nameField ||
    !fullNameInput ||
    !formTitle ||
    !formSubtitle ||
    !resetPasswordButton ||
    !emailInput ||
    !passwordInput
  ) {
    console.error("BRIDGE UZ: Auth HTML elementlari topilmadi.");
    return;
  }

  let mode = "login";
  let recoveryMode = false;
  let redirecting = false;

  function say(text, good = false) {
    message.textContent = text;
    message.style.color = good ? "#15966f" : "#d17a36";
  }

  function setLoading(loading) {
    submitButton.disabled = loading;
    loginTab.disabled = loading;
    signupTab.disabled = loading;
    resetPasswordButton.disabled = loading;

    if (loading) {
      submitButton.textContent = "Kutilmoqda...";
      return;
    }

    submitButton.textContent = recoveryMode
      ? "Yangi parolni saqlash"
      : mode === "signup"
        ? "Hisob yaratish ↗"
        : "Kirish ↗";
  }

  function goToDashboard() {
    if (redirecting) return;

    redirecting = true;
    window.location.replace("dashboard.html");
  }

  function setMode(nextMode) {
    mode = nextMode;
    recoveryMode = false;

    const signup = mode === "signup";

    loginTab.classList.toggle("active", !signup);
    signupTab.classList.toggle("active", signup);

    nameField.hidden = !signup;
    fullNameInput.required = signup;

    emailInput.required = true;
    passwordInput.required = true;

    formTitle.textContent = signup
      ? "BRIDGE UZ'ga qo‘shiling"
      : "Xush kelibsiz!";

    formSubtitle.textContent = signup
      ? "Profilingizni yarating va xalqaro hamjamiyatga qo‘shiling."
      : "Hisobingizga kiring va hamjamiyatni davom ettiring.";

    resetPasswordButton.hidden = signup;

    passwordInput.autocomplete = signup
      ? "new-password"
      : "current-password";

    passwordInput.placeholder = "Kamida 8 ta belgi";

    setLoading(false);
    say("");
  }

  function showRecoveryMode() {
    recoveryMode = true;
    mode = "login";

    loginTab.classList.remove("active");
    signupTab.classList.remove("active");

    nameField.hidden = true;
    fullNameInput.required = false;

    resetPasswordButton.hidden = true;

    emailInput.required = false;
    passwordInput.required = true;
    passwordInput.autocomplete = "new-password";
    passwordInput.placeholder = "Yangi parol (kamida 8 belgi)";

    formTitle.textContent = "Yangi parol o‘rnating";
    formSubtitle.textContent =
      "Hisobingiz uchun yangi parol kiriting.";

    setLoading(false);
    say("Yangi parolingizni kiriting.", true);
  }

  loginTab.addEventListener("click", () => setMode("login"));
  signupTab.addEventListener("click", () => setMode("signup"));

  if (!client || !client.auth) {
    say("Supabase sozlanmagan. js/supabase-config.js faylini tekshiring.");
    submitButton.disabled = true;
    return;
  }

  // URL orqali parolni tiklash rejimini aniqlash.
  const params = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(
    window.location.hash.replace(/^#/, "")
  );

  if (
    params.get("type") === "recovery" ||
    hashParams.get("type") === "recovery"
  ) {
    showRecoveryMode();
  }

  // Mavjud sessiyani tekshirish.
  client.auth.getSession()
    .then(({ data, error }) => {
      if (error) {
        console.error("Session error:", error);
        say("Sessiyani tekshirishda xatolik yuz berdi.");
        return;
      }

      if (data?.session && !recoveryMode) {
        goToDashboard();
      }
    })
    .catch((error) => {
      console.error("Session error:", error);
      say("Server bilan bog‘lanishda xatolik yuz berdi.");
    });

  // Auth holatini kuzatish.
  client.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY") {
      showRecoveryMode();
      return;
    }

    if (
      event === "SIGNED_IN" &&
      session &&
      !recoveryMode
    ) {
      goToDashboard();
    }
  });

  // Asosiy forma.
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (submitButton.disabled) return;

    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    if (!recoveryMode && !email) {
      say("Email manzilingizni kiriting.");
      return;
    }

    if (!password) {
      say("Parolni kiriting.");
      return;
    }

    if (password.length < 8) {
      say("Parol kamida 8 ta belgidan iborat bo‘lishi kerak.");
      return;
    }

    setLoading(true);

    try {
      // Yangi parolni saqlash.
      if (recoveryMode) {
        const { error } = await client.auth.updateUser({
          password: password
        });

        if (error) throw error;

        recoveryMode = false;
        form.reset();

        setMode("login");

        say(
          "Parolingiz muvaffaqiyatli yangilandi. Endi yangi parol bilan kiring.",
          true
        );

        return;
      }

      // Ro‘yxatdan o‘tish.
      if (mode === "signup") {
        const fullName = fullNameInput.value.trim();

        if (!fullName) {
          say("Ism va familiyangizni kiriting.");
          return;
        }

        if (fullName.length < 3) {
          say("Ism va familiya kamida 3 ta belgidan iborat bo‘lsin.");
          return;
        }

        const { data, error } = await client.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName
            },
            emailRedirectTo:
              `${window.location.origin}/auth.html`
          }
        });

        if (error) throw error;

        if (data.session) {
          say("Hisob yaratildi. Dashboard ochilmoqda...", true);
          goToDashboard();
        } else {
          say(
            "Hisob yaratildi. Emailingizga yuborilgan tasdiqlash havolasini oching.",
            true
          );
        }

        return;
      }

      // Tizimga kirish.
      const { data, error } = await client.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      if (data.session) {
        say("Muvaffaqiyatli kirdingiz. Dashboard ochilmoqda...", true);
        goToDashboard();
      } else {
        say("Sessiya yaratilmadi. Qaytadan urinib ko‘ring.");
      }

    } catch (error) {
      console.error("Auth error:", error);
      say(error.message || "Xatolik yuz berdi.");
    } finally {
      if (!redirecting) {
        setLoading(false);
      }
    }
  });

  // Parolni tiklash havolasini yuborish.
  resetPasswordButton.addEventListener("click", async () => {
    if (resetPasswordButton.disabled) return;

    const email = emailInput.value.trim().toLowerCase();

    if (!email) {
      say("Avval emailingizni kiriting.");
      emailInput.focus();
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      say("Email manzilingizni to‘g‘ri kiriting.");
      emailInput.focus();
      return;
    }

    setLoading(true);

    try {
      const { error } = await client.auth.resetPasswordForEmail(email, {
        redirectTo:
          `${window.location.origin}/auth.html?type=recovery`
      });

      if (error) throw error;

      say(
        "Parolni tiklash havolasi emailingizga yuborildi.",
        true
      );

    } catch (error) {
      console.error("Password recovery error:", error);
      say(error.message || "Parolni tiklashda xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  });

  // Dastlabki holat.
  if (!recoveryMode) {
    setMode("login");
  }

})();
