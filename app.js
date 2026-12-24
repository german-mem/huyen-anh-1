/* =========================================================
   Tùy chỉnh nhanh nội dung lời chúc & quà tặng tại đây
========================================================= */
const GIFT_CONFIG = {
  targetHandle: "Nhật",
  dodgeMessages: [
    "Ơ kìa bấm hụt rồi 😜",
    "Đừng dối lòng thế chứ!",
    "Nút này bị đóng băng rồi ❄️",
    "Thôi bấm nút vàng đi chàng trai!",
    "Chạy nữa là hết Noel bây giờ 👀",
  ],
  scanSteps: [
    { pct: 18, emoji: "🔍", text: "Đang mở hồ sơ của Nhật..." },
    { pct: 46, emoji: "🧋", text: "Đang đo tần suất thèm trà sữa... Vượt ngưỡng!" },
    { pct: 74, emoji: "😤", text: "Đang kiểm tra chỉ số hay dỗi... 88% (nhưng vẫn dễ thương)" },
    { pct: 95, emoji: "💖", text: "Đang xác nhận độ đẹp trai... Quá tải hệ thống!" },
    { pct: 100, emoji: "🎅🏻", text: "Hoàn tất! Ông Già Noel đã duyệt hồ sơ!" },
  ],
  reasons: [
    "Vì trời lạnh mà chỉ cần thấy chàng trai cười là tự nhiên ấm ngang (dù hơi tốn tiền trà sữa chút thôi).",
    "Vì hay dỗi vô cớ, nhưng lúc làm hòa lại siêu đáng yêu nên không nỡ giận nổi.",
    "Vì Ông Già Noel bảo: năm nay ai tên là Nhật thì auto được ưu tiên lên đầu danh sách quà.",
    "Vì nụ cười của chàng trai sáng hơn cả dàn đèn trang trí cây thông ngoài phố luôn đấy.",
    "Vì 364 ngày còn lại đã vất vả rồi, hôm nay nhiệm vụ duy nhất là ăn ngon và thật vui.",
  ],
  voucher: {
    title: "1 CHẦU ĂN NGON + TRÀ SỮA FULL TOPPING",
    detail: "Kèm 01 phiếu bảo hành: được dỗ miễn phí khi dỗi + 01 cái ôm ấm áp mùa đông!",
  },
  finalLetter:
    "Giáng Sinh năm nay, chúc chàng trai luôn rạng rỡ, ngủ thật ngon, ăn thật nhiều món ngon mà chẳng bao giờ lo tăng cân.\n\n" +
    "Cảm ơn vì đã xuất hiện và làm mùa đông này ấm áp, vui vẻ hơn rất nhiều. Nếu có lúc nào hơi mệt hay áp lực một chút, cứ nhớ là luôn có người ở đây chiều và nghe kể chuyện nhé.\n\n" +
    "Chúc chàng trai một mùa Giáng Sinh thật bình yên và ngập tràn tiếng cười! 🎄✨",
};

/* =========================================================
   1. Synthesized Christmas Music Box & Micro-SFX (Web Audio)
========================================================= */
class HolidayAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.loopTimer = null;
    this.stepIdx = 0;
    // "We Wish You a Merry Christmas" (simplified music-box melody in Hz)
    this.melody = [
      [392, 0.35], [523.25, 0.35], [523.25, 0.18], [587.33, 0.18], [523.25, 0.18], [493.88, 0.18],
      [440, 0.35], [440, 0.35], [440, 0.35],
      [587.33, 0.35], [587.33, 0.18], [659.25, 0.18], [587.33, 0.18], [523.25, 0.18],
      [493.88, 0.35], [392, 0.35], [392, 0.35],
      [659.25, 0.35], [659.25, 0.18], [698.46, 0.18], [659.25, 0.18], [587.33, 0.18],
      [523.25, 0.35], [440, 0.35], [392, 0.18], [392, 0.18],
      [440, 0.35], [587.33, 0.35], [493.88, 0.35], [523.25, 0.7],
    ];
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  playTone(freq, duration = 0.25, volume = 0.2, type = "sine", addHarmonic = false) {
    if (!this.enabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);

    if (addHarmonic) {
      const overtone = this.ctx.createOscillator();
      const overGain = this.ctx.createGain();
      overtone.type = "triangle";
      overtone.frequency.setValueAtTime(freq * 2, now);
      overGain.gain.setValueAtTime(0.001, now);
      overGain.gain.exponentialRampToValueAtTime(volume * 0.28, now + 0.015);
      overGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.75);
      overtone.connect(overGain);
      overGain.connect(this.ctx.destination);
      overtone.start(now);
      overtone.stop(now + duration + 0.03);
    }
  }

  playSfx(kind) {
    if (!this.enabled) return;
    if (kind === "dodge") {
      this.playTone(540, 0.09, 0.16, "triangle");
      setTimeout(() => this.playTone(410, 0.1, 0.16, "triangle"), 60);
    } else if (kind === "success") {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        setTimeout(() => this.playTone(f, 0.3, 0.18, "sine", true), idx * 75);
      });
    } else if (kind === "tick") {
      this.playTone(880, 0.06, 0.11, "sine");
    }
  }

  startMusic() {
    this.enabled = true;
    this.ensureContext();
    this.stopLoopOnly();
    const tickNote = () => {
      if (!this.enabled) return;
      const [freq, dur] = this.melody[this.stepIdx];
      this.playTone(freq, dur * 1.15, 0.22, "sine", true);
      this.stepIdx = (this.stepIdx + 1) % this.melody.length;
      this.loopTimer = setTimeout(tickNote, dur * 1000 + 60);
    };
    tickNote();
  }

  stopLoopOnly() {
    if (this.loopTimer) {
      clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
  }

  stopMusic() {
    this.enabled = false;
    this.stopLoopOnly();
  }
}

const holidayAudio = new HolidayAudio();

/* =========================================================
   2. Background Snowfall, Bokeh & Cursor Sparkles
========================================================= */
(function initSnowAndConfetti() {
  const snowCanvas = document.getElementById("snowCanvas");
  const snowCtx = snowCanvas.getContext("2d");
  const confCanvas = document.getElementById("confettiCanvas");
  const confCtx = confCanvas.getContext("2d");

  const flakes = [];
  const bokeh = [];
  const sparkles = [];
  const confetti = [];

  function resizeAll() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    [snowCanvas, confCanvas].forEach((c) => {
      c.width = window.innerWidth * dpr;
      c.height = window.innerHeight * dpr;
    });
    snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    confCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seedAtmosphere() {
    flakes.length = 0;
    bokeh.length = 0;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const flakeCount = Math.min(110, Math.floor((w * h) / 11000));
    for (let i = 0; i < flakeCount; i++) {
      flakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1 + Math.random() * 2.8,
        vy: 0.45 + Math.random() * 1.15,
        vx: (Math.random() - 0.5) * 0.45,
        alpha: 0.28 + Math.random() * 0.62,
        sway: Math.random() * Math.PI * 2,
      });
    }
    for (let i = 0; i < 14; i++) {
      bokeh.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 18 + Math.random() * 44,
        alpha: 0.03 + Math.random() * 0.05,
        phase: Math.random() * Math.PI * 2,
        color: i % 2 === 0 ? "232, 197, 123" : "224, 72, 98",
      });
    }
  }

  window.launchConfetti = function (cx, cy, count = 65) {
    const colors = ["#ffe6a3", "#ff5c7c", "#55e6a5", "#ffffff", "#ff9ebb"];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.4 + Math.random() * 6.5;
      confetti.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.2,
        size: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.22,
        life: 0,
        maxLife: 75 + Math.random() * 40,
        color: colors[i % colors.length],
      });
    }
  };

  window.addEventListener("pointermove", (e) => {
    if (Math.random() > 0.45) return;
    sparkles.push({
      x: e.clientX,
      y: e.clientY,
      r: 1.5 + Math.random() * 2,
      life: 0,
      maxLife: 24,
    });
  });

  function frame() {
    requestAnimationFrame(frame);
    const w = window.innerWidth;
    const h = window.innerHeight;

    snowCtx.clearRect(0, 0, w, h);
    for (let i = 0; i < bokeh.length; i++) {
      const b = bokeh[i];
      b.phase += 0.01;
      const a = b.alpha * (0.7 + 0.3 * Math.sin(b.phase));
      snowCtx.beginPath();
      snowCtx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      snowCtx.fillStyle = `rgba(${b.color}, ${a.toFixed(3)})`;
      snowCtx.fill();
    }

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.sway += 0.015;
      f.x += f.vx + Math.sin(f.sway) * 0.28;
      f.y += f.vy;
      if (f.y > h + 8) {
        f.y = -8;
        f.x = Math.random() * w;
      }
      if (f.x > w + 8) f.x = -8;
      if (f.x < -8) f.x = w + 8;

      snowCtx.beginPath();
      snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      snowCtx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
      snowCtx.fill();
    }

    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i];
      s.life++;
      const a = 1 - s.life / s.maxLife;
      snowCtx.beginPath();
      snowCtx.arc(s.x, s.y, s.r * a, 0, Math.PI * 2);
      snowCtx.fillStyle = `rgba(255, 230, 163, ${(a * 0.75).toFixed(3)})`;
      snowCtx.fill();
      if (s.life >= s.maxLife) sparkles.splice(i, 1);
    }

    confCtx.clearRect(0, 0, w, h);
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.life++;
      c.x += c.vx;
      c.y += c.vy;
      c.vx *= 0.985;
      c.vy = c.vy * 0.985 + 0.14;
      c.rot += c.vRot;
      const alpha = Math.max(0, 1 - c.life / c.maxLife);
      confCtx.save();
      confCtx.translate(c.x, c.y);
      confCtx.rotate(c.rot);
      confCtx.globalAlpha = alpha;
      confCtx.fillStyle = c.color;
      confCtx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size * 0.55);
      confCtx.restore();
      if (c.life >= c.maxLife) confetti.splice(i, 1);
    }
  }

  resizeAll();
  seedAtmosphere();
  frame();
  window.addEventListener("resize", () => {
    resizeAll();
    seedAtmosphere();
  });
})();

/* =========================================================
   3. Interactive Multi-Stage Experience
========================================================= */
(function initChristmasApp() {
  const toastEl = document.getElementById("toast");

  const stages = {
    1: document.getElementById("stage1"),
    2: document.getElementById("stage2"),
    3: document.getElementById("stage3"),
    4: document.getElementById("stage4"),
  };

  /* ----- STAGE 0: 45s Intro Video (Always Unmuted) ----- */
  const introStage = document.getElementById("introStage");
  const introVideo = document.getElementById("introVideo");
  const introFrame = document.getElementById("introFrame");
  const introTimerEl = document.getElementById("introTimer");
  const introProgressFill = document.getElementById("introProgressFill");
  const startSoundGateBtn = document.getElementById("startSoundGateBtn");
  const replayIntroBtn = document.getElementById("replayIntroBtn");
  let introFinished = false;
  let waitingForSoundTap = false;

  function enforceUnmuted(videoEl) {
    videoEl.addEventListener("volumechange", () => {
      if (videoEl.muted || videoEl.volume < 1) {
        videoEl.muted = false;
        videoEl.volume = 1;
      }
    });
  }
  enforceUnmuted(introVideo);

  function finishIntro() {
    if (introFinished) return;
    introFinished = true;
    waitingForSoundTap = false;
    startSoundGateBtn.hidden = true;
    introVideo.pause();
    document.body.classList.remove("intro-active");
    if (!holidayAudio.enabled) {
      holidayAudio.startMusic();
    }
  }

  function startIntroVideo() {
    introFinished = false;
    waitingForSoundTap = false;
    introVideo.currentTime = 0;
    introProgressFill.style.width = "0%";
    introTimerEl.textContent = "00:45";
    document.body.classList.add("intro-active");

    if (holidayAudio.enabled) {
      holidayAudio.stopMusic();
    }

    introVideo.muted = false;
    introVideo.volume = 1;
    const playAttempt = introVideo.play();
    if (playAttempt && typeof playAttempt.then === "function") {
      playAttempt
        .then(() => {
          startSoundGateBtn.hidden = true;
          waitingForSoundTap = false;
        })
        .catch(() => {
          // Do not play silently: wait for 1 tap so video & music always play with full sound
          introVideo.pause();
          introVideo.currentTime = 0;
          waitingForSoundTap = true;
          startSoundGateBtn.hidden = false;
        });
    }
  }

  function unlockAndPlayIntro(e) {
    if (e) e.stopPropagation();
    holidayAudio.ensureContext();
    introVideo.muted = false;
    introVideo.volume = 1;
    waitingForSoundTap = false;
    startSoundGateBtn.hidden = true;
    introVideo.play().catch(() => {});
  }

  startSoundGateBtn.addEventListener("click", unlockAndPlayIntro);
  introStage.addEventListener("click", () => {
    if (waitingForSoundTap || introVideo.paused) {
      unlockAndPlayIntro();
    }
  });

  introVideo.addEventListener("timeupdate", () => {
    const duration = introVideo.duration || 45;
    const current = introVideo.currentTime || 0;
    const pct = Math.min(100, (current / duration) * 100);
    introProgressFill.style.width = `${pct.toFixed(2)}%`;
    const remaining = Math.max(0, Math.ceil(duration - current));
    introTimerEl.textContent = `00:${String(remaining).padStart(2, "0")}`;
  });

  introVideo.addEventListener("contextmenu", (e) => e.preventDefault());
  introVideo.addEventListener("ended", finishIntro);
  introVideo.addEventListener("error", finishIntro);

  startIntroVideo();

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2600);
  }

  function goToStage(num) {
    Object.values(stages).forEach((s) => s.classList.remove("stage--active"));
    stages[num].classList.add("stage--active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Always keep Christmas background music enabled (cannot be muted)
  function unlockMusicOnce() {
    if (!holidayAudio.enabled) {
      holidayAudio.startMusic();
    }
  }

  /* ----- STAGE 1: Runaway "No" Button ----- */
  const buttonArena = document.getElementById("buttonArena");
  const btnYes = document.getElementById("btnYes");
  const btnNo = document.getElementById("btnNo");
  const dodgeCounter = document.getElementById("dodgeCounter");
  let dodgeCount = 0;
  let yesTeased = false;

  function moveNoRandomly(labelText) {
    btnNo.style.position = "absolute";
    if (labelText) btnNo.textContent = labelText;

    const arenaRect = buttonArena.getBoundingClientRect();
    const yesRect = btnYes.getBoundingClientRect();
    const noRect = btnNo.getBoundingClientRect();

    const pad = 8;
    const margin = 16;
    const maxX = Math.max(pad, arenaRect.width - noRect.width - pad);
    const maxY = Math.max(pad, arenaRect.height - noRect.height - pad);

    const yesLeft = yesRect.left - arenaRect.left - margin;
    const yesRight = yesRect.right - arenaRect.left + margin;
    const yesTop = yesRect.top - arenaRect.top - margin;
    const yesBottom = yesRect.bottom - arenaRect.top + margin;

    const prevX = parseFloat(btnNo.style.left) || (noRect.left - arenaRect.left);
    const prevY = parseFloat(btnNo.style.top) || (noRect.top - arenaRect.top);

    function overlapsYes(x, y) {
      return !(
        x + noRect.width <= yesLeft ||
        x >= yesRight ||
        y + noRect.height <= yesTop ||
        y >= yesBottom
      );
    }

    let chosenX = pad;
    let chosenY = pad;
    let found = false;

    for (let i = 0; i < 45; i++) {
      const rx = Math.floor(pad + Math.random() * Math.max(1, maxX - pad));
      const ry = Math.floor(pad + Math.random() * Math.max(1, maxY - pad));
      const movedFarEnough = Math.hypot(rx - prevX, ry - prevY) > 45;
      if (!overlapsYes(rx, ry) && movedFarEnough) {
        chosenX = rx;
        chosenY = ry;
        found = true;
        break;
      }
    }

    if (!found) {
      const safeSpots = [
        [pad, pad],
        [maxX, pad],
        [pad, maxY],
        [maxX, maxY],
      ].filter(([sx, sy]) => !overlapsYes(sx, sy));
      const pool = safeSpots.length ? safeSpots : [[pad, pad], [maxX, maxY]];
      const pick = pool[(dodgeCount + Math.floor(Math.random() * pool.length)) % pool.length];
      chosenX = pick[0];
      chosenY = pick[1];
    }

    btnNo.style.left = `${chosenX}px`;
    btnNo.style.top = `${chosenY}px`;
  }

  function dodgeNoButton(e) {
    if (e) e.preventDefault();
    unlockMusicOnce();
    holidayAudio.playSfx("dodge");
    dodgeCount++;

    const yesScale = Math.min(1.25, 1 + dodgeCount * 0.04);
    btnYes.style.transform = `scale(${yesScale})`;

    moveNoRandomly(
      GIFT_CONFIG.dodgeMessages[(dodgeCount - 1) % GIFT_CONFIG.dodgeMessages.length]
    );
    dodgeCounter.textContent = `Đã cố bấm nút đỏ ${dodgeCount} lần vẫn hụt 😆 — Phải bấm nút vàng mới qua được nha!`;
  }

  btnNo.addEventListener("mouseenter", dodgeNoButton);
  btnNo.addEventListener("touchstart", dodgeNoButton, { passive: false });
  btnNo.addEventListener("click", dodgeNoButton);

  function proceedFromStage1() {
    unlockMusicOnce();
    if (!yesTeased) {
      yesTeased = true;
      holidayAudio.playSfx("dodge");
      showToast("Ơ bấm nhanh thế, nghĩ kỹ chưa đó? Thử bấm lại xem nào 😜");
      dodgeCounter.textContent = "Nhấn lại nút vàng thêm 1 lần nữa nếu chắc chắn nha 😆";
      moveNoRandomly("Trêu tí thôi 😜");
      setTimeout(() => moveNoRandomly("Bấm lại nút vàng đi!"), 200);
      setTimeout(() => moveNoRandomly("Còn lâu mới bắt được 🤪"), 400);
      return;
    }

    holidayAudio.playSfx("success");
    const rect = btnYes.getBoundingClientRect();
    window.launchConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 55);
    goToStage(2);
  }
  btnYes.addEventListener("click", proceedFromStage1);

  /* ----- STAGE 2: Santa Naughty-or-Nice Scanner ----- */
  const startScanBtn = document.getElementById("startScanBtn");
  const radarProgress = document.getElementById("radarProgress");
  const radarEmoji = document.getElementById("radarEmoji");
  const radarPercent = document.getElementById("radarPercent");
  const scanStatus = document.getElementById("scanStatus");
  const scanResult = document.getElementById("scanResult");
  const toVaultBtn = document.getElementById("toVaultBtn");

  const circumference = 2 * Math.PI * 68;
  let scanning = false;

  startScanBtn.addEventListener("click", () => {
    if (scanning) return;
    scanning = true;
    startScanBtn.disabled = true;
    startScanBtn.textContent = "Đang quét dữ liệu...";

    let idx = 0;
    const timer = setInterval(() => {
      const step = GIFT_CONFIG.scanSteps[idx];
      radarPercent.textContent = `${step.pct}%`;
      radarEmoji.textContent = step.emoji;
      scanStatus.textContent = step.text;
      radarProgress.style.strokeDashoffset =
        circumference - (step.pct / 100) * circumference;
      holidayAudio.playSfx("tick");
      idx++;

      if (idx >= GIFT_CONFIG.scanSteps.length) {
        clearInterval(timer);
        scanning = false;
        startScanBtn.hidden = true;
        scanResult.hidden = false;
        holidayAudio.playSfx("success");
        window.launchConfetti(window.innerWidth / 2, window.innerHeight * 0.42, 60);
      }
    }, 520);
  });

  toVaultBtn.addEventListener("click", () => {
    goToStage(3);
  });

  /* ----- STAGE 3: 3-Box Christmas Vault & Modals ----- */
  const giftCard1 = document.getElementById("giftCard1");
  const giftCard2 = document.getElementById("giftCard2");
  const giftCard3 = document.getElementById("giftCard3");
  const gift3Icon = document.getElementById("gift3Icon");
  const gift3Desc = document.getElementById("gift3Desc");
  const openGift3Btn = document.getElementById("openGift3Btn");
  const vaultProgress = document.getElementById("vaultProgress");

  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalClose = document.getElementById("modalClose");
  const modalViews = {
    1: document.getElementById("modalGift1"),
    2: document.getElementById("modalGift2"),
    extra: document.getElementById("modalExtra"),
  };

  const openedBoxes = { 1: false, 2: false };

  function refreshVaultState() {
    const count = (openedBoxes[1] ? 1 : 0) + (openedBoxes[2] ? 1 : 0);
    vaultProgress.textContent = `Đã mở ${count} / 2 hộp mở khóa`;

    if (openedBoxes[1]) {
      giftCard1.classList.add("is-opened");
      giftCard1.querySelector("button").textContent = "Xem lại hộp #01 ✓";
    }
    if (openedBoxes[2]) {
      giftCard2.classList.add("is-opened");
      giftCard2.querySelector("button").textContent = "Xem lại hộp #02 ✓";
    }

    if (count === 2) {
      giftCard3.classList.remove("gift-box-card--locked");
      giftCard3.classList.add("gift-box-card--unlocked");
      gift3Icon.textContent = "🎄";
      gift3Desc.textContent = "Đã mở khóa! Bấm vào để nhận bất ngờ cuối cùng.";
      openGift3Btn.textContent = "Mở bức thư Giáng Sinh ✨";
    }
  }

  function openModal(viewKey) {
    Object.values(modalViews).forEach((v) => (v.hidden = true));
    modalViews[viewKey].hidden = false;
    modalBackdrop.hidden = false;
  }

  function closeModal() {
    modalBackdrop.hidden = true;
    refreshVaultState();
  }

  modalClose.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.querySelectorAll(".modal-done-btn").forEach((btn) => {
    btn.addEventListener("click", closeModal);
  });

  // Gift 1: Slot Machine Reasons
  const slotText = document.getElementById("slotText");
  const spinReasonBtn = document.getElementById("spinReasonBtn");
  let reasonIdx = 0;

  function spinReason() {
    let spins = 0;
    const spinTimer = setInterval(() => {
      reasonIdx = (reasonIdx + 1) % GIFT_CONFIG.reasons.length;
      slotText.textContent = GIFT_CONFIG.reasons[reasonIdx];
      holidayAudio.playSfx("tick");
      spins++;
      if (spins >= 7) {
        clearInterval(spinTimer);
        reasonIdx = Math.floor(Math.random() * GIFT_CONFIG.reasons.length);
        slotText.textContent = GIFT_CONFIG.reasons[reasonIdx];
        holidayAudio.playSfx("success");
      }
    }, 85);
  }
  spinReasonBtn.addEventListener("click", spinReason);

  // Gift 2: Interactive Scratch-off Card
  const scratchCanvas = document.getElementById("scratchCanvas");
  const scratchWrapper = document.getElementById("scratchWrapper");
  const quickScratchBtn = document.getElementById("quickScratchBtn");
  document.getElementById("voucherTitle").textContent = GIFT_CONFIG.voucher.title;
  document.getElementById("voucherDetail").textContent = GIFT_CONFIG.voucher.detail;

  let scratchDone = false;
  let isDrawing = false;

  function initScratchFoil() {
    if (scratchDone) return;
    const ctx = scratchCanvas.getContext("2d");
    const rect = scratchWrapper.getBoundingClientRect();
    scratchCanvas.width = Math.max(280, rect.width);
    scratchCanvas.height = Math.max(150, rect.height);
    scratchCanvas.style.opacity = "1";

    const grad = ctx.createLinearGradient(0, 0, scratchCanvas.width, scratchCanvas.height);
    grad.addColorStop(0, "#cfd6de");
    grad.addColorStop(0.5, "#f1f4f8");
    grad.addColorStop(1, "#b4bec8");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, scratchCanvas.width, scratchCanvas.height);

    ctx.fillStyle = "#3a4552";
    ctx.font = "600 15px 'Be Vietnam Pro', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✨ CÀO NHẸ VÀO ĐÂY ĐỂ NHẬN QUÀ ✨", scratchCanvas.width / 2, scratchCanvas.height / 2 + 5);
  }

  function scratchAt(clientX, clientY) {
    if (scratchDone) return;
    const ctx = scratchCanvas.getContext("2d");
    const rect = scratchCanvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * scratchCanvas.width;
    const y = ((clientY - rect.top) / rect.height) * scratchCanvas.height;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
    checkScratchCompletion();
  }

  function checkScratchCompletion() {
    if (scratchDone) return;
    const ctx = scratchCanvas.getContext("2d");
    const data = ctx.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height).data;
    let cleared = 0;
    const step = 32;
    for (let i = 3; i < data.length; i += 4 * step) {
      if (data[i] === 0) cleared++;
    }
    const ratio = cleared / (data.length / (4 * step));
    if (ratio > 0.42) {
      revealScratchCompletely();
    }
  }

  function revealScratchCompletely() {
    if (scratchDone) return;
    scratchDone = true;
    openedBoxes[2] = true;
    scratchCanvas.style.opacity = "0";
    scratchCanvas.style.pointerEvents = "none";
    holidayAudio.playSfx("success");
    const r = scratchWrapper.getBoundingClientRect();
    window.launchConfetti(r.left + r.width / 2, r.top + r.height / 2, 70);
    refreshVaultState();
  }

  scratchCanvas.addEventListener("pointerdown", (e) => {
    isDrawing = true;
    scratchAt(e.clientX, e.clientY);
  });
  window.addEventListener("pointermove", (e) => {
    if (isDrawing) scratchAt(e.clientX, e.clientY);
  });
  window.addEventListener("pointerup", () => {
    isDrawing = false;
  });
  quickScratchBtn.addEventListener("click", revealScratchCompletely);

  // Open Box Buttons
  document.querySelectorAll(".open-gift-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.gift;
      if (id === "1") {
        openedBoxes[1] = true;
        slotText.textContent = GIFT_CONFIG.reasons[reasonIdx];
        openModal(1);
        spinReason();
      } else if (id === "2") {
        openModal(2);
        requestAnimationFrame(initScratchFoil);
      } else if (id === "3") {
        if (!openedBoxes[1] || !openedBoxes[2]) {
          showToast("Khoan đã! Mở xong Hộp #01 và Hộp #02 trước nhé 😉");
          holidayAudio.playSfx("dodge");
          return;
        }
        launchFinale();
      }
    });
  });

  /* ----- STAGE 4: Grand Finale & Typewriter Letter ----- */
  const letterBody = document.getElementById("letterBody");
  const watchEndingBtn = document.getElementById("watchEndingBtn");
  const fireworkBtn = document.getElementById("fireworkBtn");
  const extraGiftBtn = document.getElementById("extraGiftBtn");
  const restartBtn = document.getElementById("restartBtn");

  /* ----- STAGE 5: Ending Video ----- */
  const endingVideo = document.getElementById("endingVideo");
  const endingTimerEl = document.getElementById("endingTimer");
  const endingProgressFill = document.getElementById("endingProgressFill");
  const endingCaption = document.getElementById("endingCaption");
  const endingActions = document.getElementById("endingActions");
  const backToLetterBtn = document.getElementById("backToLetterBtn");
  const replayEndingBtn = document.getElementById("replayEndingBtn");
  const endingToLetterBtn = document.getElementById("endingToLetterBtn");
  const endingRestartBtn = document.getElementById("endingRestartBtn");

  let typeTimer = null;
  enforceUnmuted(endingVideo);

  function startEndingVideo() {
    if (holidayAudio.enabled) {
      holidayAudio.stopMusic();
    }

    endingActions.hidden = true;
    endingCaption.textContent = "Đang phát đoạn kết Giáng Sinh... 🎄✨";
    endingProgressFill.style.width = "0%";
    endingTimerEl.textContent = "00:28";
    endingVideo.currentTime = 0;
    endingVideo.muted = false;
    endingVideo.volume = 1;
    document.body.classList.add("ending-active");

    endingVideo.play().catch(() => {});
  }

  function exitEndingToLetter() {
    endingVideo.pause();
    document.body.classList.remove("ending-active");
    if (!holidayAudio.enabled) {
      holidayAudio.startMusic();
    }
  }

  endingVideo.addEventListener("contextmenu", (e) => e.preventDefault());
  endingVideo.addEventListener("timeupdate", () => {
    const duration = endingVideo.duration || 28;
    const current = endingVideo.currentTime || 0;
    const pct = Math.min(100, (current / duration) * 100);
    endingProgressFill.style.width = `${pct.toFixed(2)}%`;
    const remaining = Math.max(0, Math.ceil(duration - current));
    endingTimerEl.textContent = `00:${String(remaining).padStart(2, "0")}`;
  });
  endingVideo.addEventListener("ended", () => {
    endingCaption.textContent = "Chúc Nhật một mùa Giáng Sinh thật hạnh phúc! 🎄💖";
    endingActions.hidden = false;
    holidayAudio.playSfx("success");
    window.launchConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 85);
  });

  watchEndingBtn.addEventListener("click", startEndingVideo);
  replayEndingBtn.addEventListener("click", startEndingVideo);
  backToLetterBtn.addEventListener("click", exitEndingToLetter);
  endingToLetterBtn.addEventListener("click", exitEndingToLetter);

  function launchFinale() {
    goToStage(4);
    watchEndingBtn.classList.remove("btn-pulse");
    holidayAudio.playSfx("success");
    window.launchConfetti(window.innerWidth * 0.3, window.innerHeight * 0.35, 65);
    setTimeout(() => {
      window.launchConfetti(window.innerWidth * 0.7, window.innerHeight * 0.35, 65);
    }, 300);

    clearInterval(typeTimer);
    letterBody.textContent = "";
    let charIdx = 0;
    const chars = Array.from(GIFT_CONFIG.finalLetter);
    typeTimer = setInterval(() => {
      letterBody.textContent += chars[charIdx];
      charIdx++;
      if (charIdx >= chars.length) {
        clearInterval(typeTimer);
        watchEndingBtn.classList.add("btn-pulse");
        showToast("Đọc xong thư rồi thì bấm 'Xem đoạn kết (Ending)' nhé 🎬✨");
      }
    }, 24);
  }

  fireworkBtn.addEventListener("click", () => {
    holidayAudio.playSfx("success");
    window.launchConfetti(
      window.innerWidth * (0.25 + Math.random() * 0.5),
      window.innerHeight * (0.2 + Math.random() * 0.35),
      80
    );
  });

  extraGiftBtn.addEventListener("click", () => {
    holidayAudio.playSfx("success");
    openModal("extra");
  });

  replayIntroBtn.addEventListener("click", () => {
    startIntroVideo();
  });

  function resetAllStages() {
    endingVideo.pause();
    document.body.classList.remove("ending-active");
    watchEndingBtn.classList.remove("btn-pulse");
    if (!holidayAudio.enabled) {
      holidayAudio.startMusic();
    }

    // Reset Stage 1
    dodgeCount = 0;
    yesTeased = false;
    btnNo.style.position = "";
    btnNo.style.left = "";
    btnNo.style.top = "";
    btnNo.textContent = "Còn lâu nhé 🙄";
    btnYes.style.transform = "";
    dodgeCounter.textContent = "* Mẹo: Thử bấm nút đỏ xem chuyện gì xảy ra 👀";

    // Reset Stage 2
    scanning = false;
    startScanBtn.hidden = false;
    startScanBtn.disabled = false;
    startScanBtn.textContent = "Quét nhân phẩm Giáng Sinh ✨";
    scanResult.hidden = true;
    radarPercent.textContent = "0%";
    radarEmoji.textContent = "🦌";
    scanStatus.textContent = "Nhấn nút bên dưới để bắt đầu quét dữ liệu...";
    radarProgress.style.strokeDashoffset = circumference;

    // Reset Stage 3
    openedBoxes[1] = false;
    openedBoxes[2] = false;
    scratchDone = false;
    scratchCanvas.style.pointerEvents = "auto";
    giftCard1.classList.remove("is-opened");
    giftCard2.classList.remove("is-opened");
    giftCard1.querySelector("button").textContent = "Mở hộp #01";
    giftCard2.querySelector("button").textContent = "Mở hộp #02";
    giftCard3.classList.add("gift-box-card--locked");
    giftCard3.classList.remove("gift-box-card--unlocked");
    gift3Icon.textContent = "🔒";
    gift3Desc.textContent =
      "Hãy mở Hộp #01 và Hộp #02 trước để mở khóa điều bất ngờ cuối cùng!";
    openGift3Btn.textContent = "Chưa mở khóa 🔒";
    refreshVaultState();

    clearInterval(typeTimer);
    goToStage(1);
  }

  restartBtn.addEventListener("click", resetAllStages);
  endingRestartBtn.addEventListener("click", resetAllStages);
})();
