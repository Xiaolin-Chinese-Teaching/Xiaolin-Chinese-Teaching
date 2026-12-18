// Hanyu 1 lesson page: HTML contains a visible fallback lesson directory.
const root = document.getElementById("hanyuLessons");
if (root) {
  root.addEventListener("click", e => {
    const toggle = e.target.closest(".hanyu-lesson-toggle");
    if (toggle) {
      const card = toggle.closest(".hanyu-lesson-card");
      const panel = card.querySelector(".hanyu-lesson-content");
      const open = card.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      panel.hidden = !open;
      toggle.querySelector(".lesson-open").textContent = open ? "Close lesson −" : "Study lesson ＋";
      return;
    }
    const speak = e.target.closest("[data-speak]");
    if (speak) {
      if (!("speechSynthesis" in window)) { alert("Text-to-speech is not supported in this browser."); return; }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(speak.dataset.speak);
      utterance.lang = "zh-CN";
      utterance.rate = 0.85;
      const voice = window.speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith("zh"));
      if (voice) utterance.voice = voice;
      window.speechSynthesis.speak(utterance);
    }
  });
}
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();
