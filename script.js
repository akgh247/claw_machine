(() => {
  "use strict";

  // ---------- Prize Definitions (8 Mystery Capsules) ----------
  const GIFT_ITEMS = [
    {
      id: "jewellery",
      name: "Jewellery",
      emoji: "💍",
      note: "Something shiny just for you!",
      isDummy: false,
      isGift: true,
    },
    {
      id: "office-dress",
      name: "Office dress",
      emoji: "👗",
      note: "Boss energy, officially upgraded!",
      isDummy: false,
      isGift: true,
    },
    {
      id: "winter-dress",
      name: "Winter dress",
      emoji: "🧥",
      note: "Cozy, warm & ridiculously cute!",
      isDummy: false,
      isGift: true,
    },
    {
      id: "soft-toy",
      name: "Soft toy",
      emoji: "🧸",
      note: "Maximum cuddle energy unlocked!",
      isDummy: false,
      isGift: true,
    },
    {
      id: "sexy-dress",
      name: "Sexy dress",
      emoji: "✨",
      note: "Date night is officially on!",
      isDummy: false,
      isGift: true,
    },
  ];

  const NON_GIFT_ITEMS = [
    {
      id: "boyfriend-mukka",
      name: "Boyfriend ko mukka",
      emoji: "🥊",
      note: "One certified free bonk, redeemable anytime!",
      isDummy: false,
      isGift: false,
    },
    {
      id: "boyfriend-gaana",
      name: "Boyfriend se gaana",
      emoji: "🎤",
      note: "Private concert on demand — no backing out!",
      isDummy: false,
      isGift: false,
    },
    {
      id: "try-again",
      name: "Try again",
      emoji: "💨",
      note: "Oops, just air! Try again 😜",
      isDummy: true,
      isGift: false,
    },
  ];

  // Pastel shell colors — shuffled every game so capsules look mysterious
  const SHELL_COLORS = [
    "#ff9ebb",
    "#a8e6cf",
    "#c5b3ff",
    "#ffd384",
    "#9ed9ff",
    "#ffb399",
    "#f7a8d8",
    "#b8f0d8",
  ];

  // Cozy 2-row pile positions inside the glass (in % of stage)
  // Left side (3.5% - 24.5%) is the prize chute, so capsules sit from 33% to 88%
  const CAPSULE_SLOTS = [
    // Upper resting row (3 capsules)
    { x: 42, y: 69, row: 1 },
    { x: 60, y: 68, row: 1 },
    { x: 78, y: 69, row: 1 },
    // Bottom row (5 capsules)
    { x: 34, y: 84, row: 0 },
    { x: 47, y: 85, row: 0 },
    { x: 60, y: 84, row: 0 },
    { x: 73, y: 85, row: 0 },
    { x: 86, y: 84, row: 0 },
  ];

  const KISS_MESSAGES = [
    "Aw, here's 1 coin 💕",
    "One more? Smooth 😏",
    "Greedy, keep tapping 😘",
    "Okay fine, take another 🥰",
    "Unlimited kisses accepted 💋",
    "Spoiling you officially ✨",
  ];

  const REAL_PRIZE_TOTAL = 7;
  const STARTING_COINS = 3;
  const CLAW_MIN_X = 27;
  const CLAW_MAX_X = 89;
  const CHUTE_X = 14;
  const IDLE_CABLE_PX = 14;
  const CLAW_SPEED_PCT_PER_SEC = 31; // Smooth, easy-to-time glide
  const GRAB_SNAP_THRESHOLD = 18; // Generous horizontal magnet snap (%)

  // ---------- DOM References ----------
  const $ = (id) => document.getElementById(id);

  const stageEl = $("stage");
  const clawAssemblyEl = $("claw-assembly");
  const clawCableEl = $("claw-cable");
  const clawHeadEl = $("claw-head");
  const heldCapsuleSlotEl = $("held-capsule-slot");
  const capsulesLayerEl = $("capsules-layer");
  const stageToastEl = $("stage-toast");

  const coinCountEl = $("coin-count");
  const hudCoinsBtn = $("hud-coins-btn");
  const collectedCountEl = $("collected-count");
  const btnMute = $("btn-mute");
  const muteIconEl = $("mute-icon");
  const btnDrop = $("btn-drop");
  const btnDropSub = $("btn-drop-sub");
  const pickBannerEl = $("pick-banner");

  const prizeShelfEl = $("prize-shelf");
  const shelfHintEl = $("shelf-hint");

  // Modals
  const modalReveal = $("modal-reveal");
  const revealEmojiEl = $("reveal-emoji");
  const revealTagEl = $("reveal-tag");
  const revealTitleEl = $("reveal-title");
  const revealDescEl = $("reveal-desc");
  const btnRevealOk = $("btn-reveal-ok");

  const modalCoins = $("modal-coins");
  const kissMessageEl = $("kiss-message");
  const modalCoinCountEl = $("modal-coin-count");
  const btnSendKiss = $("btn-send-kiss");
  const btnCoinsBack = $("btn-coins-back");

  const modalConfirm = $("modal-confirm");
  const confirmEmojiEl = $("confirm-emoji");
  const confirmTitleEl = $("confirm-title");
  const confirmDescEl = $("confirm-desc");
  const btnConfirmYes = $("btn-confirm-yes");
  const btnConfirmNo = $("btn-confirm-no");

  const modalTicket = $("modal-ticket");
  const ticketBadgeEl = $("ticket-badge");
  const ticketSingleViewEl = $("ticket-single-view");
  const ticketMultiViewEl = $("ticket-multi-view");
  const ticketMultiHeadingEl = $("ticket-multi-heading");
  const ticketPrizeListEl = $("ticket-prize-list");
  const ticketEmojiEl = $("ticket-emoji");
  const ticketPrizeNameEl = $("ticket-prize-name");
  const ticketPrizeNoteEl = $("ticket-prize-note");
  const ticketDateEl = $("ticket-date");
  const ticketStatusEl = $("ticket-status");
  const ticketSweetLineEl = $("ticket-sweet-line");
  const btnChooseMore = $("btn-choose-more");
  const btnCopyPick = $("btn-copy-pick");
  const btnPlayAgain = $("btn-play-again");

  const kissLayerEl = $("kiss-layer");
  const confettiCanvas = $("confetti-canvas");

  // ---------- Web Audio Synthesizer ----------
  const AudioFX = (() => {
    let ctx = null;
    let muted = false;

    function ensureCtx() {
      if (muted) return null;
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
      }
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function tone({ freq, endFreq, type = "sine", duration = 0.15, gain = 0.12, delay = 0 }) {
      const c = ensureCtx();
      if (!c) return;
      const now = c.currentTime + delay;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      }
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gain, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    return {
      isMuted: () => muted,
      toggleMute() {
        muted = !muted;
        return muted;
      },
      playDrop() {
        tone({ freq: 520, endFreq: 260, type: "triangle", duration: 0.24, gain: 0.11 });
      },
      playGrab() {
        tone({ freq: 340, endFreq: 520, type: "square", duration: 0.07, gain: 0.06 });
        tone({ freq: 620, endFreq: 740, type: "triangle", duration: 0.08, gain: 0.08, delay: 0.05 });
      },
      playMiss() {
        tone({ freq: 320, endFreq: 190, type: "sine", duration: 0.22, gain: 0.1 });
      },
      playReveal() {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((n, idx) => {
          tone({ freq: n, type: "triangle", duration: 0.22, gain: 0.11, delay: idx * 0.075 });
        });
      },
      playDummy() {
        tone({ freq: 440, endFreq: 240, type: "sawtooth", duration: 0.16, gain: 0.05 });
        tone({ freq: 290, endFreq: 180, type: "triangle", duration: 0.22, gain: 0.09, delay: 0.12 });
      },
      playKiss() {
        tone({ freq: 600, endFreq: 1180, type: "sine", duration: 0.11, gain: 0.12 });
        tone({ freq: 880, endFreq: 1320, type: "triangle", duration: 0.1, gain: 0.09, delay: 0.07 });
      },
      playWin() {
        const chord = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
        chord.forEach((n, idx) => {
          tone({ freq: n, type: "triangle", duration: 0.35, gain: 0.1, delay: idx * 0.065 });
        });
      },
    };
  })();

  // ---------- Game State ----------
  let coins = STARTING_COINS;
  let capsules = []; // { slotIndex, x, y, row, color, item, caught }
  let revealQueue = []; // Ordered deck guaranteeing 1 gift + 2 non-gifts in first 3 catches
  let collectedPrizes = []; // Array of real prize items in order collected
  let gameState = "idle"; // idle | busy | picking | finished
  let clawX = 56;
  let clawDir = 1;
  let lastFrameTime = null;
  let kissTapCount = 0;
  let pendingPickPrize = null;
  let chosenPrizes = [];
  let bonusPickReason = "";
  let toastTimer = null;

  // ---------- Utilities ----------
  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function animateValue({ from, to, duration, onUpdate, easing = (t) => t }) {
    return new Promise((resolve) => {
      const start = performance.now();
      function step(now) {
        const rawT = Math.min(1, (now - start) / duration);
        const eased = easing(rawT);
        onUpdate(from + (to - from) * eased);
        if (rawT < 1) {
          requestAnimationFrame(step);
        } else {
          resolve();
        }
      }
      requestAnimationFrame(step);
    });
  }

  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  function showStageToast(text, ms = 1400) {
    stageToastEl.textContent = text;
    stageToastEl.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => stageToastEl.classList.add("hidden"), ms);
  }

  function formatToday() {
    return new Date().toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  // ---------- Rendering ----------
  function setClawPosition(xPct, cablePx) {
    clawX = xPct;
    clawAssemblyEl.style.left = `${xPct}%`;
    if (typeof cablePx === "number") {
      clawCableEl.style.height = `${cablePx}px`;
    }
  }

  function createCapsuleElement(cap, isHeld = false) {
    const el = document.createElement("div");
    el.className = "capsule" + (isHeld ? " held" : "");
    el.style.background = cap.color;
    if (!isHeld) {
      el.style.left = `${cap.x}%`;
      el.style.top = `${cap.y}%`;
    }
    const q = document.createElement("span");
    q.className = "capsule-q";
    q.textContent = "?";
    el.appendChild(q);
    return el;
  }

  function renderCapsules() {
    capsulesLayerEl.innerHTML = "";
    capsules.forEach((cap) => {
      if (cap.caught) return;
      const el = createCapsuleElement(cap, false);
      el.dataset.slot = String(cap.slotIndex);
      capsulesLayerEl.appendChild(el);
    });
  }

  function renderHUD(popCoins = false) {
    coinCountEl.textContent = String(coins);
    modalCoinCountEl.textContent = String(coins);
    collectedCountEl.textContent = String(collectedPrizes.length);

    if (popCoins) {
      hudCoinsBtn.classList.remove("pop");
      void hudCoinsBtn.offsetWidth;
      hudCoinsBtn.classList.add("pop");
    }

    const isPicking = gameState === "picking";
    btnDrop.classList.toggle("hidden", isPicking);
    pickBannerEl.classList.toggle("hidden", !isPicking);

    if (!isPicking) {
      const canDrop = gameState === "idle" && coins > 0 && collectedPrizes.length < REAL_PRIZE_TOTAL;
      btnDrop.disabled = !canDrop;
      if (coins === 0 && gameState === "idle" && collectedPrizes.length < REAL_PRIZE_TOTAL) {
        btnDropSub.textContent = "Tap coins to refill 💋";
      } else if (gameState === "busy") {
        btnDropSub.textContent = "Claw in motion...";
      } else {
        btnDropSub.textContent = "1 coin per drop";
      }
    }

    btnCoinsBack.disabled = coins < 1;
  }

  function renderShelf() {
    prizeShelfEl.innerHTML = "";
    const isPicking = gameState === "picking";
    if (isPicking) {
      shelfHintEl.textContent = bonusPickReason || "Tap your favorite gift to claim it! 💖";
    } else {
      shelfHintEl.textContent = `${collectedPrizes.length} of ${REAL_PRIZE_TOTAL} collected`;
    }

    const chosenIds = new Set(chosenPrizes.map((p) => p.id));

    for (let i = 0; i < REAL_PRIZE_TOTAL; i++) {
      const prize = collectedPrizes[i];
      const alreadyChosen = Boolean(prize && chosenIds.has(prize.id));
      const canPickThis = Boolean(prize && isPicking && !alreadyChosen);
      const slot = document.createElement(canPickThis ? "button" : "div");
      if (slot.tagName === "BUTTON") slot.type = "button";

      if (prize) {
        slot.className =
          "shelf-slot filled" +
          (alreadyChosen ? " claimed" : "") +
          (canPickThis ? " pickable" : "");
        const emojiEl = document.createElement("span");
        emojiEl.className = "slot-emoji";
        emojiEl.textContent = prize.emoji;
        const labelEl = document.createElement("span");
        labelEl.className = "slot-label";
        labelEl.textContent = prize.name;
        slot.appendChild(emojiEl);
        slot.appendChild(labelEl);

        if (alreadyChosen) {
          const pickedBadge = document.createElement("span");
          pickedBadge.className = "slot-picked-badge";
          pickedBadge.textContent = "Picked ✓";
          slot.appendChild(pickedBadge);
        }

        if (canPickThis) {
          slot.addEventListener("click", () => openConfirmModal(prize));
        }
      } else {
        slot.className = "shelf-slot empty";
        const q = document.createElement("span");
        q.className = "slot-q";
        q.textContent = "?";
        slot.appendChild(q);
      }
      prizeShelfEl.appendChild(slot);
    }
  }

  // ---------- Claw Glide Loop ----------
  function tickClaw(now) {
    if (lastFrameTime === null) lastFrameTime = now;
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    if (gameState === "idle") {
      clawX += clawDir * CLAW_SPEED_PCT_PER_SEC * dt;
      if (clawX >= CLAW_MAX_X) {
        clawX = CLAW_MAX_X;
        clawDir = -1;
      } else if (clawX <= CLAW_MIN_X) {
        clawX = CLAW_MIN_X;
        clawDir = 1;
      }
      setClawPosition(clawX);
    }

    requestAnimationFrame(tickClaw);
  }

  // ---------- Generous Grab Logic ----------
  function findTargetCapsule(currentX) {
    const available = capsules.filter((c) => !c.caught);
    if (available.length === 0) return null;

    // Score by horizontal distance, slight preference for upper-row capsules
    let best = null;
    let bestScore = Infinity;

    for (const cap of available) {
      const dist = Math.abs(cap.x - currentX);
      if (dist <= GRAB_SNAP_THRESHOLD) {
        const score = dist - cap.row * 2.2;
        if (score < bestScore) {
          bestScore = score;
          best = cap;
        }
      }
    }
    return best;
  }

  async function handleDrop() {
    if (gameState !== "idle") return;
    if (collectedPrizes.length >= REAL_PRIZE_TOTAL) return;
    if (coins <= 0) {
      openCoinsModal();
      return;
    }

    gameState = "busy";
    coins -= 1;
    renderHUD();
    AudioFX.playDrop();

    const target = findTargetCapsule(clawX);
    const stageH = stageEl.clientHeight;
    // Compute how many pixels the cable needs to extend to reach capsule center (or floor)
    const targetYPct = target ? target.y : 85;
    const targetCablePx = Math.max(40, (targetYPct / 100) * stageH - 42);
    const startX = clawX;
    const snapX = target ? target.x : startX;

    // 1. Drop straight down (with gentle magnet snap if a capsule is nearby)
    await animateValue({
      from: 0,
      to: 1,
      duration: 480,
      easing: easeInOut,
      onUpdate: (t) => {
        const xNow = startX + (snapX - startX) * easeOut(t);
        const cableNow = IDLE_CABLE_PX + (targetCablePx - IDLE_CABLE_PX) * t;
        setClawPosition(xNow, cableNow);
      },
    });

    // 2. Close prongs
    clawHeadEl.classList.add("closed");
    if (target) {
      AudioFX.playGrab();
      target.caught = true;
      renderCapsules();
      heldCapsuleSlotEl.innerHTML = "";
      heldCapsuleSlotEl.appendChild(createCapsuleElement(target, true));
    } else {
      AudioFX.playMiss();
    }
    await wait(240);

    // 3. Lift back up to top rail
    await animateValue({
      from: targetCablePx,
      to: IDLE_CABLE_PX,
      duration: 460,
      easing: easeInOut,
      onUpdate: (cableNow) => {
        clawCableEl.style.height = `${cableNow}px`;
      },
    });

    if (!target) {
      // Missed — open prongs and return to idle
      clawHeadEl.classList.remove("closed");
      showStageToast("So close! Aim right over a capsule 💕");
      gameState = "idle";
      renderHUD();
      if (coins === 0 && collectedPrizes.length < REAL_PRIZE_TOTAL) {
        await wait(550);
        openCoinsModal();
      }
      return;
    }

    // 4. Slide smoothly over to the Prize Chute
    const liftX = clawX;
    const slideDuration = Math.max(380, Math.abs(liftX - CHUTE_X) * 7.5);
    await animateValue({
      from: liftX,
      to: CHUTE_X,
      duration: slideDuration,
      easing: easeInOut,
      onUpdate: (xNow) => {
        setClawPosition(xNow);
      },
    });

    // 5. Open prongs & drop capsule down into the chute
    clawHeadEl.classList.remove("closed");
    heldCapsuleSlotEl.innerHTML = "";

    const fallingEl = createCapsuleElement(target, false);
    fallingEl.style.left = `${CHUTE_X}%`;
    fallingEl.style.top = `24%`;
    fallingEl.classList.add("dropping-chute");
    capsulesLayerEl.appendChild(fallingEl);

    await wait(440);
    fallingEl.remove();

    // 6. Open Reveal Modal (draw from staged deck so first 3 catches are always 1 gift + 2 non-gifts)
    const revealedItem = revealQueue.length > 0 ? revealQueue.shift() : target.item;
    openRevealModal(revealedItem);
  }

  // ---------- Modals Flow ----------
  function openRevealModal(item) {
    revealEmojiEl.textContent = item.emoji;
    revealTitleEl.textContent = item.name;
    revealDescEl.textContent = item.note;

    if (item.isDummy) {
      revealTagEl.textContent = "WHOOPS!";
      revealTagEl.classList.add("dummy-tag");
      btnRevealOk.textContent = "Haha, Try Again";
      AudioFX.playDummy();
    } else {
      revealTagEl.textContent = "YOU CAUGHT";
      revealTagEl.classList.remove("dummy-tag");
      collectedPrizes.push(item);
      renderShelf();
      renderHUD();
      AudioFX.playReveal();

      if (collectedPrizes.length >= REAL_PRIZE_TOTAL) {
        btnRevealOk.textContent = "Pick My Gift! 🎁";
      } else {
        btnRevealOk.textContent = "Yay! Keep Playing";
      }
    }

    // Re-trigger emoji bounce animation
    const wrap = $("reveal-capsule-anim");
    wrap.style.animation = "none";
    void wrap.offsetWidth;
    wrap.style.animation = "";

    modalReveal.classList.remove("hidden");
  }

  function closeRevealModal() {
    modalReveal.classList.add("hidden");

    if (collectedPrizes.length >= REAL_PRIZE_TOTAL) {
      // Transition straight into "Pick Your Gift" mode!
      gameState = "picking";
      renderHUD();
      renderShelf();
      AudioFX.playWin();
      prizeShelfEl.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    gameState = "idle";
    renderHUD();

    if (coins === 0) {
      openCoinsModal();
    }
  }

  // ---------- Virtual Kiss Coin Refill ----------
  function openCoinsModal() {
    if (collectedPrizes.length >= REAL_PRIZE_TOTAL) return;
    if (kissTapCount === 0) {
      kissMessageEl.textContent = "Send a virtual kiss to refill your coins 💕";
    }
    renderHUD();
    modalCoins.classList.remove("hidden");
  }

  function spawnFloatingKisses(originBtn) {
    const rect = originBtn.getBoundingClientRect();
    const icons = ["💋", "😘", "💖", "💋", "😘"];
    const count = 5;

    for (let i = 0; i < count; i++) {
      const span = document.createElement("span");
      span.className = "floating-kiss";
      span.textContent = icons[Math.floor(Math.random() * icons.length)];
      const startX = rect.left + rect.width * (0.2 + Math.random() * 0.6);
      const startY = rect.top + 8;
      const drift = (Math.random() - 0.5) * 140;
      const rot = (Math.random() - 0.5) * 44;

      span.style.left = `${startX}px`;
      span.style.top = `${startY}px`;
      span.style.setProperty("--drift", `${drift}px`);
      span.style.setProperty("--rot", `${rot}deg`);
      span.style.animationDelay = `${i * 45}ms`;
      kissLayerEl.appendChild(span);

      setTimeout(() => span.remove(), 1500);
    }
  }

  function handleSendKiss() {
    coins += 1;
    const msg = KISS_MESSAGES[kissTapCount % KISS_MESSAGES.length];
    kissTapCount += 1;
    kissMessageEl.textContent = msg;
    AudioFX.playKiss();
    spawnFloatingKisses(btnSendKiss);
    renderHUD(true);
  }

  function closeCoinsModal() {
    if (coins < 1) return;
    modalCoins.classList.add("hidden");
  }

  // ---------- Final Pick & Claim Ticket ----------
  function getBonusButtonLabel(count) {
    if (count === 1) return "🥺 Choose 1 more if you forgive your bf";
    if (count === 2) return "💋 Choose 1 more for a kiss";
    if (count === 3) return "😘 Choose 1 more for one more kiss";
    if (count === 4) return "💋 One more gift for another kiss?";
    if (count === 5) return "🥰 Greedy! One more for another kiss";
    return "✨ Last one! Take it for one more kiss 💋";
  }

  function openConfirmModal(prize) {
    pendingPickPrize = prize;
    confirmEmojiEl.textContent = prize.emoji;
    const nth = chosenPrizes.length + 1;
    confirmTitleEl.textContent =
      nth === 1 ? `Lock in "${prize.name}"?` : `Add "${prize.name}" as pick #${nth}?`;
    confirmDescEl.textContent = prize.note;
    modalConfirm.classList.remove("hidden");
  }

  function closeConfirmModal() {
    pendingPickPrize = null;
    modalConfirm.classList.add("hidden");
  }

  function renderTicketModal() {
    const count = chosenPrizes.length;
    const isSingle = count === 1;

    ticketSingleViewEl.classList.toggle("hidden", !isSingle);
    ticketMultiViewEl.classList.toggle("hidden", isSingle);
    ticketDateEl.textContent = formatToday();

    if (isSingle) {
      const only = chosenPrizes[0];
      ticketBadgeEl.textContent = "OFFICIAL WINNER";
      ticketEmojiEl.textContent = only.emoji;
      ticketPrizeNameEl.textContent = only.name;
      ticketPrizeNoteEl.textContent = only.note;
      ticketStatusEl.textContent = "REDEEMABLE ♥";
      ticketSweetLineEl.textContent =
        "Rigged with love & won fair and square. Screenshot or send this ticket to claim your gift! 💖";
      btnCopyPick.textContent = "📋 Copy My Pick";
    } else {
      ticketBadgeEl.textContent = `${count} GIFTS CLAIMED`;
      ticketMultiHeadingEl.textContent =
        count >= REAL_PRIZE_TOTAL ? "You Claimed Everything! 🎉" : `Your ${count} Claimed Gifts`;
      ticketPrizeListEl.innerHTML = "";
      chosenPrizes.forEach((p, idx) => {
        const li = document.createElement("li");
        li.className = "ticket-prize-item";
        li.innerHTML = `<span class="t-num">#${idx + 1}</span><span class="t-emoji">${p.emoji}</span><span></span>`;
        li.lastElementChild.textContent = p.name;
        ticketPrizeListEl.appendChild(li);
      });

      const kissesOwed = Math.max(0, count - 2);
      ticketStatusEl.textContent =
        kissesOwed === 0
          ? "BF FORGIVEN ♥"
          : `FORGIVEN + ${kissesOwed} KISS${kissesOwed > 1 ? "ES" : ""} 💋`;

      ticketSweetLineEl.textContent =
        count >= REAL_PRIZE_TOTAL
          ? "Okay fine, you literally won EVERYTHING! Screenshot or send this ticket to claim all 7! 💖"
          : "Rigged with love & extra sweet deals. Screenshot or send this ticket to claim your gifts! 💖";
      btnCopyPick.textContent = "📋 Copy My Picks";
    }

    const canChooseMore = count < REAL_PRIZE_TOTAL;
    btnChooseMore.classList.toggle("hidden", !canChooseMore);
    if (canChooseMore) {
      btnChooseMore.textContent = getBonusButtonLabel(count);
    }
  }

  function confirmFinalPick() {
    if (!pendingPickPrize) return;
    chosenPrizes.push(pendingPickPrize);
    pendingPickPrize = null;
    modalConfirm.classList.add("hidden");
    gameState = "finished";

    renderShelf();
    renderTicketModal();
    modalTicket.classList.remove("hidden");
    AudioFX.playWin();
    launchConfetti();
  }

  function handleChooseMore() {
    if (chosenPrizes.length >= REAL_PRIZE_TOTAL) return;
    const isForgiveStep = chosenPrizes.length === 1;

    AudioFX.playKiss();
    spawnFloatingKisses(btnChooseMore);

    bonusPickReason = isForgiveStep
      ? "BF forgiven! Tap 1 more gift from the shelf 💖"
      : "Kiss accepted! Tap 1 more gift from the shelf 💋";
    pickBannerEl.textContent = isForgiveStep
      ? "💖 BF forgiven! Tap 1 more gift from the shelf below 💖"
      : "💋 Kiss accepted! Tap 1 more gift from the shelf below 💋";

    modalTicket.classList.add("hidden");
    gameState = "picking";
    renderHUD();
    renderShelf();
    prizeShelfEl.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function handleCopyPick() {
    if (chosenPrizes.length === 0) return;
    const lines = chosenPrizes.map((p, i) => `${i + 1}. ${p.emoji} ${p.name}`).join("\n");
    const kissesOwed = Math.max(0, chosenPrizes.length - 2);
    const dealNote =
      chosenPrizes.length === 1
        ? "Won fair and square — ready to claim! 💖"
        : kissesOwed === 0
          ? "BF officially forgiven — ready to claim! 💖"
          : `BF forgiven + ${kissesOwed} kiss${kissesOwed > 1 ? "es" : ""} owed — ready to claim! 💋💖`;

    const text =
      `🎟️ Mystery Claw Claim Ticket!\n` +
      `${chosenPrizes.length === 1 ? "My Pick" : "My Picks"}:\n${lines}\n` +
      `Date: ${formatToday()}\n` +
      `${dealNote}`;

    const origLabel = chosenPrizes.length === 1 ? "📋 Copy My Pick" : "📋 Copy My Picks";
    try {
      await navigator.clipboard.writeText(text);
      btnCopyPick.textContent = "Copied! 💖";
    } catch {
      window.prompt("Copy your claim ticket:", text);
    }
    setTimeout(() => {
      btnCopyPick.textContent = origLabel;
    }, 2200);
  }

  // ---------- Lightweight Confetti ----------
  let confettiAnimId = null;

  function launchConfetti() {
    const ctx = confettiCanvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    confettiCanvas.width = w * dpr;
    confettiCanvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ["#ff8db6", "#8be8cb", "#ffe37d", "#c9b3ff", "#ff9f7f", "#ffffff"];
    const pieces = Array.from({ length: 85 }, () => ({
      x: Math.random() * w,
      y: -20 - Math.random() * h * 0.45,
      size: 6 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 2.4,
      vy: 2.3 + Math.random() * 3.2,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.16,
      color: colors[Math.floor(Math.random() * colors.length)],
      isCircle: Math.random() < 0.35,
    }));

    const startTime = performance.now();
    if (confettiAnimId) cancelAnimationFrame(confettiAnimId);

    function frame(now) {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, w, h);

      let active = 0;
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        if (p.y < h + 20) active++;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = elapsed > 2600 ? Math.max(0, 1 - (elapsed - 2600) / 1000) : 1;
        if (p.isCircle) {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        }
        ctx.restore();
      }

      if (active > 0 && elapsed < 3600) {
        confettiAnimId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, w, h);
        confettiAnimId = null;
      }
    }

    confettiAnimId = requestAnimationFrame(frame);
  }

  // ---------- Game Setup / Reset ----------
  function buildStagedDeck() {
    const shuffledGifts = shuffle(GIFT_ITEMS);
    const shuffledNonGifts = shuffle(NON_GIFT_ITEMS);

    // Top rack & first 3 catches: exactly 1 real gift + 2 non-gifts (shuffled)
    const firstThree = shuffle([
      shuffledGifts[0],
      shuffledNonGifts[0],
      shuffledNonGifts[1],
    ]);

    // Bottom rack & remaining 5 catches: remaining 4 gifts + remaining 1 non-gift (shuffled)
    const remainingFive = shuffle([
      ...shuffledGifts.slice(1),
      shuffledNonGifts[2],
    ]);

    return [...firstThree, ...remainingFive];
  }

  function initGame() {
    coins = STARTING_COINS;
    collectedPrizes = [];
    gameState = "idle";
    kissTapCount = 0;
    pendingPickPrize = null;
    chosenPrizes = [];
    bonusPickReason = "";
    pickBannerEl.textContent = "✨ All 7 unlocked! Tap your favorite prize on the shelf below ✨";

    const stagedItems = buildStagedDeck();
    revealQueue = [...stagedItems];
    const shuffledColors = shuffle(SHELL_COLORS);

    capsules = CAPSULE_SLOTS.map((slot, idx) => ({
      slotIndex: idx,
      x: slot.x,
      y: slot.y,
      row: slot.row,
      color: shuffledColors[idx],
      item: stagedItems[idx],
      caught: false,
    }));

    modalReveal.classList.add("hidden");
    modalCoins.classList.add("hidden");
    modalConfirm.classList.add("hidden");
    modalTicket.classList.add("hidden");
    stageToastEl.classList.add("hidden");
    clawHeadEl.classList.remove("closed");
    heldCapsuleSlotEl.innerHTML = "";

    setClawPosition(56, IDLE_CABLE_PX);
    renderCapsules();
    renderShelf();
    renderHUD();
  }

  // ---------- Event Wiring ----------
  btnDrop.addEventListener("click", handleDrop);
  hudCoinsBtn.addEventListener("click", () => {
    if (coins === 0 && gameState === "idle" && collectedPrizes.length < REAL_PRIZE_TOTAL) {
      openCoinsModal();
    }
  });

  btnMute.addEventListener("click", () => {
    const muted = AudioFX.toggleMute();
    muteIconEl.textContent = muted ? "🔇" : "🔊";
    btnMute.setAttribute("aria-label", muted ? "Unmute sound" : "Mute sound");
  });

  btnRevealOk.addEventListener("click", closeRevealModal);
  btnSendKiss.addEventListener("click", handleSendKiss);
  btnCoinsBack.addEventListener("click", closeCoinsModal);

  btnConfirmYes.addEventListener("click", confirmFinalPick);
  btnConfirmNo.addEventListener("click", closeConfirmModal);

  btnChooseMore.addEventListener("click", handleChooseMore);
  btnCopyPick.addEventListener("click", handleCopyPick);
  btnPlayAgain.addEventListener("click", initGame);

  // Space / Enter shortcut on desktop
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" && gameState === "idle" && modalReveal.classList.contains("hidden") && modalCoins.classList.contains("hidden")) {
      e.preventDefault();
      handleDrop();
    }
  });

  // Boot
  initGame();
  requestAnimationFrame(tickClaw);
})();
