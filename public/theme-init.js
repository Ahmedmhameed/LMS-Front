(() => {
  let theme;
  try {
    theme = localStorage.getItem("LMS_theme");
  } catch {
    // Storage may be unavailable before React initializes.
  }
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.dataset.theme =
    theme === "dark" || (theme !== "light" && systemDark) ? "dark" : "light";
})();
