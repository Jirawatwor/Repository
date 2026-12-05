/**
 * ====================================================================
 * LOVE TRAP — CORE GAME ENGINE
 * ====================================================================
 */
const STORAGE_KEY = "love_trap_progress_v1";

// สร้างภาพ Placeholder SVG อัตโนมัติกรณีที่ยังไม่ได้ใส่รูปจริงในโฟลเดอร์ assets/
function createPlaceholderSVG(label = "ใส่รูปคู่ของเราตรงนี้ 💕") {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="500" height="500" viewBox="0 0 500 500">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffd6e0"/>
          <stop offset="100%" stop-color="#fff0f5"/>
        </linearGradient>
      </defs>
      <rect width="500" height="500" fill="url(#g)"/>
      <text x="250" y="220" font-size="68" text-anchor="middle">💑</text>
      <text x="250" y="285" font-family="sans-serif" font-size="22" fill="#c93b63" font-weight="bold" text-anchor="middle">${label}</text>
      <text x="250" y="318" font-family="sans-serif" font-size="15" fill="#8a6d75" text-anchor="middle">(เปลี่ยนรูปได้ในโฟลเดอร์ assets/)</text>
    </svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

// โหลดรูปภาพพร้อม Fallback อัตโนมัติ
function bindImageWithFallback(imgElement, srcPath, placeholderLabel) {
  if (!imgElement) return;
  imgElement.src = srcPath;
  imgElement.onerror = () => {
    imgElement.onerror = null;
    imgElement.src = createPlaceholderSVG(placeholderLabel);
  };
}

// สถานะเกม
let gameState = {
  unlockedStage: 1, // 1 ถึง 5, 6 = Secret Ending
  currentScreen: "intro",
};

function loadProgress() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.unlockedStage) {
        gameState.unlockedStage = parsed.unlockedStage;
      }
    }
  } catch (e) {
    console.warn("LocalStorage unavailable", e);
  }
}

function saveProgress(stageNum) {
  if (stageNum > gameState.unlockedStage) {
    gameState.unlockedStage = stageNum;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ unlockedStage: gameState.unlockedStage }));
  } catch (e) {
    console.warn("Cannot save progress", e);
  }
}

// เอฟเฟกต์หัวใจ/ดอกไม้กระจายเวลาแตะ
function spawnBurst(x, y, emojis = ["💖", "💕", "✨", "💗"]) {
  for (let i = 0; i < 8; i++) {
    const el = document.createElement("span");
    el.className = "burst-item";
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    const angle = (Math.PI * 2 * i) / 8;
    const dist = 50 + Math.random() * 55;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
    el.style.setProperty("--ty", `${Math.sin(angle) * dist - 20}px`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }
}

// สร้างหัวใจลอยพื้นหลัง
function initFloatingBackground() {
  const container = document.getElementById("floating-bg");
  const icons = ["💗", "💕", "🤍", "✨", "🌸"];
  for (let i = 0; i < 16; i++) {
    const span = document.createElement("span");
    span.className = "bg-particle";
    span.textContent = icons[i % icons.length];
    span.style.left = `${Math.random() * 100}%`;
    span.style.fontSize = `${14 + Math.random() * 14}px`;
    span.style.animationDuration = `${8 + Math.random() * 8}s`;
    span.style.animationDelay = `${Math.random() * 6}s`;
    container.appendChild(span);
  }
}

// สลับหน้าจอตามลำดับ (ป้องกันการข้ามด่าน)
function goToStage(stepNumber) {
  if (stepNumber > gameState.unlockedStage) return;

  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  document.body.classList.remove("secret-mode");

  // อัปเดตจุดบอกด่านด้านบน
  document.querySelectorAll(".stage-indicator .dot").forEach((dot) => {
    const s = Number(dot.dataset.step);
    dot.classList.remove("active", "done");
    if (s < stepNumber) dot.classList.add("done");
    if (s === stepNumber) dot.classList.add("active");
  });

  if (stepNumber === 1) {
    document.getElementById("screen-stage-1").classList.add("active");
  } else if (stepNumber === 2) {
    document.getElementById("screen-stage-2").classList.add("active");
    startLoveMeter();
  } else if (stepNumber === 3) {
    document.getElementById("screen-stage-3").classList.add("active");
  } else if (stepNumber === 4) {
    document.getElementById("screen-stage-4").classList.add("active");
    startHeartCatcher();
  } else if (stepNumber === 5) {
    document.getElementById("screen-stage-5").classList.add("active");
  } else if (stepNumber === 6) {
    document.body.classList.add("secret-mode");
    document.getElementById("screen-secret").classList.add("active");
    spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ["🎉", "💖", "💐", "✨"]);
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// นำข้อมูลจาก config.js มาใส่ในหน้าเว็บ
function applyConfigData() {
  bindImageWithFallback(document.getElementById("img-s1-1"), LOVE_CONFIG.images.stage1_photo1, "รูปคู่ด่าน 1 (1)");
  bindImageWithFallback(document.getElementById("img-s1-2"), LOVE_CONFIG.images.stage1_photo2, "รูปคู่ด่าน 1 (2)");
  bindImageWithFallback(document.getElementById("img-s3"), LOVE_CONFIG.images.stage3_vintage, "รูปคู่ด่าน 3");
  bindImageWithFallback(document.getElementById("img-s4"), LOVE_CONFIG.images.stage4_reward, "รูปคู่ด่าน 4");
  bindImageWithFallback(document.getElementById("img-s5"), LOVE_CONFIG.images.stage5_hug, "รูปคู่ด่าน 5");

  document.getElementById("cap-s1-1").textContent = LOVE_CONFIG.captions.stage1_photo1;
  document.getElementById("cap-s1-2").textContent = LOVE_CONFIG.captions.stage1_photo2;
  document.getElementById("cap-s5").textContent = LOVE_CONFIG.captions.stage5_hug;

  document.getElementById("name-p1").textContent = LOVE_CONFIG.partner1Name;
  document.getElementById("name-p2").textContent = LOVE_CONFIG.partner2Name;

  document.getElementById("letter-greeting").textContent = LOVE_CONFIG.secretLetter.greeting;
  document.getElementById("letter-body").textContent = LOVE_CONFIG.secretLetter.body;
  document.getElementById("letter-sign").textContent = LOVE_CONFIG.secretLetter.signature;

  document.getElementById("s5-note-text").textContent = LOVE_CONFIG.stage5Note;

  // สร้างอัลบั้ม Secret Ending (2 - 6 รูป)
  const grid = document.getElementById("scrapbook-grid");
  grid.innerHTML = "";
  LOVE_CONFIG.secretAlbum.slice(0, 6).forEach((item, idx) => {
    const card = document.createElement("div");
    card.className = "scrapbook-item";
    card.innerHTML = `
      <div class="polaroid-img-wrap">
        <img id="album-img-${idx}" src="" alt="ความทรงจำที่ ${idx + 1}" />
      </div>
      <p class="polaroid-caption">${item.caption}</p>
    `;
    grid.appendChild(card);
    bindImageWithFallback(card.querySelector("img"), item.src, `รูปความทรงจำ ${idx + 1}`);
  });

  document.getElementById("ending-line-1").textContent = LOVE_CONFIG.ending.line1;
  document.getElementById("ending-line-2").textContent = LOVE_CONFIG.ending.line2;
  document.getElementById("final-flower-text").textContent = LOVE_CONFIG.ending.flowerSurpriseText;
}

// ==================== LOGIC ด่านที่ 1 ====================
function setupStage1() {
  const btnYes = document.getElementById("btn-s1-yes");
  const btnNo = document.getElementById("btn-s1-no");
  const btnNext = document.getElementById("btn-s1-next");
  const feedback = document.getElementById("s1-feedback");
  const polaroids = document.getElementById("stage1-polaroids");

  btnNo.addEventListener("click", () => {
    soundFX.playPop();
    polaroids.classList.remove("shake-anim");
    void polaroids.offsetWidth; // trigger reflow
    polaroids.classList.add("shake-anim");
    feedback.textContent = "รูปเราก็ยังอยู่ตรงนี้นะ 🥺";
  });

  btnYes.addEventListener("click", (e) => {
    soundFX.playPop();
    spawnBurst(e.clientX || 180, e.clientY || 350, ["💖", "🥰", "💕", "✨"]);
    feedback.textContent = "เย้! เค้าก็คิดถึงเธอเหมือนกัน ปลดล็อกด่านต่อไปแล้ว ❤️";
    document.getElementById("s1-actions").classList.add("hidden");
    btnNext.classList.remove("hidden");
    saveProgress(2);
  });

  btnNext.addEventListener("click", () => goToStage(2));
}

// ==================== LOGIC ด่านที่ 2 ====================
let meterInterval = null;
function startLoveMeter() {
  if (meterInterval) clearInterval(meterInterval);
  const fillRect = document.getElementById("heart-fill-rect");
  const percentText = document.getElementById("meter-percent");
  const feedback = document.getElementById("s2-feedback");
  const btnNext = document.getElementById("btn-s2-next");

  let percent = 0;
  fillRect.setAttribute("y", 185);
  percentText.textContent = "0%";
  btnNext.classList.add("hidden");
  feedback.textContent = "กำลังวัดระดับความรัก...";

  meterInterval = setInterval(() => {
    percent += 2;
    if (percent > 100) percent = 100;
    const yPos = 185 - (185 * percent) / 100;
    fillRect.setAttribute("y", yPos);
    percentText.textContent = `${percent}%`;

    if (percent >= 100) {
      clearInterval(meterInterval);
      soundFX.playPop();
      spawnBurst(window.innerWidth / 2, 260, ["❤️", "✨", "💖", "🌟"]);
      feedback.textContent = "ความรักของเราไม่มีวันเต็ม เพราะมีให้เธอเสมอ ❤️";
      btnNext.classList.remove("hidden");
      saveProgress(3);
    }
  }, 55);
}

function setupStage2() {
  document.getElementById("btn-s2-next").addEventListener("click", () => goToStage(3));
}

// ==================== LOGIC ด่านที่ 3 ====================
function setupStage3() {
  const envelope = document.getElementById("envelope-wrapper");
  const btnOpen = document.getElementById("btn-open-letter");
  const btnNext = document.getElementById("btn-s3-next");

  btnOpen.addEventListener("click", (e) => {
    soundFX.playPop();
    envelope.classList.add("opened");
    spawnBurst(e.clientX || 180, e.clientY || 320, ["💌", "💖", "✨"]);
    btnOpen.classList.add("hidden");
    setTimeout(() => {
      btnNext.classList.remove("hidden");
      saveProgress(4);
    }, 700);
  });

  btnNext.addEventListener("click", () => goToStage(4));
}

// ==================== LOGIC ด่านที่ 4 ====================
let catchCount = 0;
let spawnerInterval = null;

function startHeartCatcher() {
  if (spawnerInterval) clearInterval(spawnerInterval);
  const arena = document.getElementById("catcher-arena");
  const scoreEl = document.getElementById("catch-score");
  const rewardBox = document.getElementById("s4-reward-box");

  catchCount = 0;
  scoreEl.textContent = "0";
  arena.classList.remove("completed");
  rewardBox.classList.add("hidden");
  arena.querySelectorAll(".falling-heart, .sticker-badge").forEach((el) => el.remove());

  spawnerInterval = setInterval(() => {
    if (catchCount >= 10) {
      clearInterval(spawnerInterval);
      return;
    }

    const heart = document.createElement("span");
    heart.className = "falling-heart";
    const icons = ["💖", "💘", "💝", "💗"];
    heart.textContent = icons[Math.floor(Math.random() * icons.length)];

    const maxX = arena.clientWidth - 52;
    const leftPos = Math.max(8, Math.random() * maxX);
    heart.style.left = `${leftPos}px`;
    heart.style.animationDuration = `${2.6 + Math.random() * 1.4}s`;

    const catchHandler = (ev) => {
      ev.preventDefault();
      if (heart.dataset.caught) return;
      heart.dataset.caught = "1";

      soundFX.playPop();
      catchCount++;
      scoreEl.textContent = String(catchCount);

      // แปะสติกเกอร์หัวใจตกแต่งบนภาพ
      const sticker = document.createElement("span");
      sticker.className = "sticker-badge";
      sticker.textContent = "💕";
      sticker.style.left = heart.style.left;
      sticker.style.top = `${heart.offsetTop}px`;
      arena.appendChild(sticker);

      spawnBurst(ev.clientX || 180, ev.clientY || 300, ["💖", "✨"]);
      heart.remove();

      if (catchCount >= 10) {
        clearInterval(spawnerInterval);
        arena.querySelectorAll(".falling-heart").forEach((h) => h.remove());
        arena.classList.add("completed");
        rewardBox.classList.remove("hidden");
        saveProgress(5);
      }
    };

    heart.addEventListener("pointerdown", catchHandler);
    heart.addEventListener("animationend", () => heart.remove());
    arena.appendChild(heart);
  }, 680);
}

function setupStage4() {
  // บันทึกรูปภาพเป็นของที่ระลึก
  document.getElementById("btn-download-s4").addEventListener("click", () => {
    const img = document.getElementById("img-s4");
    const link = document.createElement("a");
    link.href = img.src;
    link.download = "LoveTrap_OurMemory.png";
    document.body.appendChild(link);
    link.click();
    link.remove();
  });

  document.getElementById("btn-s4-next").addEventListener("click", () => goToStage(5));
}

// ==================== LOGIC ด่านที่ 5 ====================
function setupStage5() {
  const opt1 = document.getElementById("btn-s5-opt1");
  const opt2 = document.getElementById("btn-s5-opt2");
  const polaroidBox = document.getElementById("s5-polaroid-box");
  const noteCard = document.getElementById("s5-special-note");
  const btnSecret = document.getElementById("btn-unlock-secret");

  const handleFinalChoice = (e) => {
    soundFX.playPop();
    polaroidBox.classList.add("zoomed");
    noteCard.classList.remove("hidden");
    document.getElementById("s5-actions").classList.add("hidden");
    btnSecret.classList.remove("hidden");
    spawnBurst(e.clientX || 180, e.clientY || 300, ["🤗", "💖", "✨", "🌟", "💕"]);
    saveProgress(6);
  };

  opt1.addEventListener("click", handleFinalChoice);
  opt2.addEventListener("click", handleFinalChoice);
  btnSecret.addEventListener("click", () => goToStage(6));
}

// ==================== LOGIC SECRET ENDING ====================
function setupSecretEnding() {
  const btnFlower = document.getElementById("btn-hug-flower");
  const flowerBox = document.getElementById("final-flower-surprise");

  btnFlower.addEventListener("click", (e) => {
    soundFX.playPop();
    flowerBox.classList.remove("hidden");
    spawnBurst(e.clientX || 180, e.clientY || 420, ["💐", "🌹", "🌸", "💖", "🤗"]);
  });

  document.getElementById("btn-restart-game").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    gameState.unlockedStage = 1;
    location.reload();
  });
}

// ==================== INITIALIZATION ====================
document.addEventListener("DOMContentLoaded", () => {
  loadProgress();
  applyConfigData();
  initFloatingBackground();

  // ปุ่มเปิด-ปิดเสียงเพลง
  const musicBtn = document.getElementById("music-toggle");
  musicBtn.addEventListener("click", () => {
    const playing = soundFX.toggle();
    musicBtn.textContent = playing ? "🔊" : "🔇";
  });

  // หากเคยเล่นค้างไว้ ให้แสดงคำแนะนำบนหน้า Intro
  const startBtn = document.getElementById("btn-start-game");
  if (gameState.unlockedStage > 1) {
    document.getElementById("resume-hint").classList.remove("hidden");
    startBtn.textContent =
      gameState.unlockedStage === 6
        ? "เปิดดู Secret Ending อีกครั้ง 🎁"
        : `เล่นต่อจากด่านที่ ${gameState.unlockedStage} 💕`;
  }

  startBtn.addEventListener("click", () => {
    // เปิดเพลงคลอเบาๆ อัตโนมัติเมื่อผู้ใช้กดปุ่มแรก (รองรับนโยบาย Audio ของ iOS/Safari)
    if (!soundFX.isPlaying) {
      soundFX.toggle();
      musicBtn.textContent = "🔊";
    }
    goToStage(gameState.unlockedStage);
  });

  setupStage1();
  setupStage2();
  setupStage3();
  setupStage4();
  setupStage5();
  setupSecretEnding();
});