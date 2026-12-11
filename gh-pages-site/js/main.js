/* ==========================================================
   Richie Taylor Holmes — site behaviour
   - mobile menu
   - audio player (reads the track list from the Music section)
   - contact form (Formspree if set up, otherwise opens the visitor's email app)
   ========================================================== */

(function () {
  "use strict";

  /* ---------- Footer year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Mobile menu ---------- */
  var menu = document.getElementById("mobile-menu");
  var menuBtn = document.querySelector(".menu-btn");
  if (menu && menuBtn && typeof menu.showModal === "function") {
    menuBtn.addEventListener("click", function () { menu.showModal(); });
    menu.querySelector(".menu-close").addEventListener("click", function () { menu.close(); });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { menu.close(); });
    });
    // Click on the dark backdrop closes it
    menu.addEventListener("click", function (e) { if (e.target === menu) menu.close(); });
  }

  /* ---------- Audio player ---------- */
  var audio = document.querySelector("audio");
  var player = document.querySelector(".player");
  var trackButtons = Array.prototype.slice.call(document.querySelectorAll(".track"));
  var tracks = trackButtons.map(function (btn) {
    return { src: btn.dataset.src, title: btn.dataset.title, release: btn.dataset.release,
             num: btn.querySelector(".row-num").textContent };
  });
  var current = null;   // index of the loaded track, or null
  var volume = 0.85;

  var el = function (sel) { return player.querySelector(sel); };
  var titleEl = el(".player-title"), releaseEl = el(".player-release");
  var seek = el(".seek"), volumeEl = el(".volume");
  var timeCur = el(".time-current"), timeDur = el(".time-duration");
  var progress = el(".player-progress-fill");
  var toggleBtn = el("[data-action='toggle']"), muteBtn = el("[data-action='mute']");

  function fmt(s) {
    if (!isFinite(s) || s < 0) return "0:00";
    return Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
  }

  function play() { audio.play().catch(function () { render(); }); }

  function playTrack(i) {
    if (i === current) { audio.paused ? play() : audio.pause(); return; }
    current = i;
    audio.src = tracks[i].src;
    audio.volume = volume;
    play();
    render();
  }

  function next() { playTrack(current === null ? 0 : (current + 1) % tracks.length); }
  function prev() {
    if (current !== null && audio.currentTime > 3) { audio.currentTime = 0; return; }
    playTrack(current === null ? 0 : (current - 1 + tracks.length) % tracks.length);
  }

  function render() {
    var playing = current !== null && !audio.paused;
    player.classList.toggle("is-open", current !== null);
    player.classList.toggle("is-playing", playing);
    player.classList.toggle("is-muted", volume === 0);
    toggleBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
    muteBtn.setAttribute("aria-label", volume > 0 ? "Mute" : "Unmute");
    if (current !== null) {
      titleEl.textContent = tracks[current].title;
      releaseEl.textContent = tracks[current].release;
    }
    trackButtons.forEach(function (btn, i) {
      var on = playing && i === current;
      btn.setAttribute("aria-pressed", String(on));
      btn.setAttribute("aria-label", (on ? "Pause " : "Play ") + tracks[i].title);
      btn.querySelector(".row-num").innerHTML = on
        ? '<span class="eq" aria-hidden="true"><span></span><span></span><span></span></span>'
        : tracks[i].num;
    });
    document.querySelectorAll("[data-play-track]").forEach(function (b) {
      var i = Number(b.dataset.playTrack);
      if (b.classList.contains("hero-cover"))
        b.setAttribute("aria-label", (playing && current === i ? "Pause " : "Play ") + tracks[i].title);
    });
  }

  trackButtons.forEach(function (btn, i) { btn.addEventListener("click", function () { playTrack(i); }); });
  document.querySelectorAll("[data-play-track]").forEach(function (b) {
    b.addEventListener("click", function () { playTrack(Number(b.dataset.playTrack)); });
  });
  toggleBtn.addEventListener("click", function () { current === null ? playTrack(0) : playTrack(current); });
  el("[data-action='next']").addEventListener("click", next);
  el("[data-action='prev']").addEventListener("click", prev);
  muteBtn.addEventListener("click", function () { setVolume(volume > 0 ? 0 : 0.85); });
  volumeEl.addEventListener("input", function () { setVolume(Number(volumeEl.value)); });
  seek.addEventListener("input", function () { audio.currentTime = Number(seek.value); });

  function setVolume(v) { volume = v; audio.volume = v; volumeEl.value = v; render(); }

  audio.addEventListener("play", render);
  audio.addEventListener("pause", render);
  audio.addEventListener("loadedmetadata", function () {
    seek.max = audio.duration || 0;
    timeDur.textContent = fmt(audio.duration);
  });
  audio.addEventListener("timeupdate", function () {
    seek.value = audio.currentTime;
    timeCur.textContent = fmt(audio.currentTime);
    progress.style.width = audio.duration ? (audio.currentTime / audio.duration * 100) + "%" : "0%";
  });
  audio.addEventListener("ended", function () {
    if (current !== null && current < tracks.length - 1) next(); else render();
  });

  /* ---------- Contact form ---------- */
  var form = document.getElementById("contact-form");
  if (form) {
    var status = form.querySelector(".form-status");
    var submit = form.querySelector("[type='submit']");
    var busy = false;

    function show(kind, text) {
      status.hidden = !text;
      status.className = "form-status small " + (kind || "");
      status.setAttribute("role", kind === "error" ? "alert" : "status");
      status.textContent = text || "";
    }

    form.addEventListener("input", function () { if (!busy) show("", ""); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (busy) return;

      var endpoint = (form.dataset.formspree || "").trim();
      if (!endpoint) {
        // No Formspree yet: open the visitor's email app with the message filled in
        var subject = "Website message from " + form.elements.name.value;
        var body = form.elements.message.value + "\n\n— " + form.elements.name.value +
                   " (" + form.elements.email.value + ")";
        location.href = "mailto:" + form.dataset.email +
          "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
        show("ok", "Your email app should open with the message ready to send.");
        return;
      }

      busy = true;
      submit.disabled = true;
      submit.textContent = "Sending…";
      fetch(endpoint, {
        method: "POST",
        headers: { "Accept": "application/json" },
        body: new FormData(form)
      })
        .then(function (res) {
          if (!res.ok) throw new Error();
          form.reset();
          show("ok", "Thanks — your message was received.");
        })
        .catch(function () {
          show("error", "Your message couldn’t be sent. Please try again, or email directly.");
        })
        .then(function () { busy = false; submit.disabled = false; submit.textContent = "Send"; });
    });
  }
})();
