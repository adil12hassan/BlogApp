// Runs before paint without requiring inline script permission in production.
try {
  const saved = localStorage.getItem("cwh_theme");
  document.documentElement.classList.toggle(
    "dark",
    saved ? saved === "dark" : true,
  );
} catch {
  /* The default theme works when storage is unavailable. */
}
