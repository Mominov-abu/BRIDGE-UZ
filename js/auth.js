
(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const client = window.bridgeSupabase;

  const form = $("#authForm");
  const message = $("#authMessage");
  const submitButton = $("#submitButton");

  if (!form || !message || !submitButton) return;

  let mode = "login";
  let recoveryMode = false;

  function say(text, good = false) {
    message.textContent = text;
    message.style.color = good ? "#15966f" : "#d17a36";
  }

  function setLoading(loading) {
    submitButton.disabled = loading;
    submitButton.textContent = loading
      ? "Kutilmoqda..."
      : recoveryMode
        ? "Yangi parolni saqlash"
        : mode === "signup"
          ? "Hisob yaratish ↗"
          : "Kirish ↗";
  }

  function setMode(next) {
    mode = next;
    recoveryMode = false;

    const signup = mode === "signup";

    $("#loginTab").classList.toggle("active", !signup);
    $("#signupTab").classList.toggle("active", signup);

    $("#nameField").hidden = !signup;
    $("#fullName").required = signup;

    $("#formTitle").textContent = signup
      ? "BRIDGE UZ'ga qo‘shiling"
      : "Xush kelibsiz!";

    $("#formSubtitle").textContent = signup
      ? "Profilingizni yarating va xalqaro hamjamiyatga qo‘shiling."
      : "Hisobingizga kiring va hamjamiyatni davom ettiring.";

    $("#resetPassword").hidden = signup;
    $("#password").autocomplete = signup ? "new-password" : "current-password";
    $("#password").placeholder = "Kamida 8 ta belgi";

    setLoading(false);
    say("");
  }

  function showRecoveryMode() {
    recoveryMode = true;
    mode = "login";

    $("#loginTab").classList.remove("active");
    $("#signupTab").classList.remove("active");
    $("#nameField").hidden = true;
    $("#fullName").required = false;
    $("#resetPassword").hidden = true;

    $("#formTitle").textContent = "Yangi parol o‘rnating";
    $("#formSubtitle").textContent =
      "Hisobingiz uchun yangi parol kiriting.";

    $("#password").autocomplete = "new-password";
    $("#password").placeholder = "Yangi parol (kamida 8 belgi)";

    setLoading(false);
    say("Yangi parolingizni kiriting.", true);
  }

  function goToDashboard() {
    window.location.replace("dashboard.html");
  }

  $("#loginTab").addEventListener("click", () => setMode("login"));
  $("#signupTab").addEventListener("click", () => setMode("signup"));

  if (!client) {
    say("Supabase sozlanmagan. js/supabase-config.js faylini tekshiring.");
    submitButton.disabled = true;
    return;
  }

  // Email orqali parolni tiklash havolasi ochilganini aniqlash.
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
  client.auth.getSession().then(({ data, error }) => {
    if (error) {
      say(error.message);
      return;
    }

    if (data.session && !recoveryMode) {
      goToDashboard();
    }
  });

  // Email tasdiqlash va auth holati o‘zgarishlarini kuzatish.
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

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = $("#email").value.trim().toLowerCase();
    const password = $("#password").value;

    if (!email || !password) {
      say("Email va parolni kiriting.");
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
          password
        });

        if (error) throw error;

        recoveryMode = false;
        say("Parolingiz muvaffaqiyatli yangilandi. Endi tizimga kiring.", true);
        form.reset();
        setMode("login");
        return;
      }

      // Ro‘yxatdan o‘tish.
      if (mode === "signup") {
        const fullName = $("#fullName").value.trim();

        if (!fullName) {
          say("Ism va familiyangizni kiriting.");
          return;
        }

        const { data, error } = await client.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName
            },
            emailRedirectTo: `${window.location.origin}/auth.html`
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
      say(error.message || "Xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  });

  // Parolni tiklash.
  $("#resetPassword").addEventListener("click", async () => {
    const email = $("#email").value.trim().toLowerCase();

    if (!email) {
      say("Avval emailingizni kiriting.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await client.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth.html?type=recovery`
      });

      if (error) throw error;

      say("Parolni tiklash havolasi emailingizga yuborildi.", true);
    } catch (error) {
      say(error.message || "Parolni tiklashda xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  });
})();
