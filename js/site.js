/* ============================================================================
   Puzzli Site Runtime — Theme, Dynamic App Simulator, Document-to-Report
   Convergence Engine & Interactive Security Kill-Switch Proof
   ============================================================================ */
(function () {
  const THEME_KEY = "puzzli_theme";
  const REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}
    window.dispatchEvent(new CustomEvent("puzzli:themechange", { detail: { theme } }));
  }

  (function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (_) {}
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (prefersDark ? "dark" : "light"));
  })();

  document.addEventListener("DOMContentLoaded", function () {
    /* 1. Theme Toggle */
    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const cur = document.documentElement.getAttribute("data-theme");
        applyTheme(cur === "dark" ? "light" : "dark");
      });
    }

    /* 2. Mobile Menu */
    const menuBtn = document.getElementById("mobile-menu-btn");
    const mobileNav = document.getElementById("mobile-nav");
    if (menuBtn && mobileNav) {
      menuBtn.addEventListener("click", () => {
        const open = mobileNav.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(open));
      });
    }

    /* 3. Scroll Reveal */
    const reveals = document.querySelectorAll(".reveal");
    if (reveals.length) {
      if (REDUCED || !("IntersectionObserver" in window)) {
        reveals.forEach((el) => el.classList.add("is-visible"));
      } else {
        const io = new IntersectionObserver(
          (entries) => {
            entries.forEach((e) => {
              if (e.isIntersecting) {
                e.target.classList.add("is-visible");
                io.unobserve(e.target);
              }
            });
          },
          { threshold: 0.08 }
        );
        reveals.forEach((el) => io.observe(el));
      }
    }

    /* 4. Copyable Prompt Buttons (/guide/) */
    document.querySelectorAll("[data-copy-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.getElementById(btn.getAttribute("data-copy-target"));
        if (!target) return;
        const done = () => {
          const prev = btn.textContent;
          btn.textContent = "✓ 복사됨";
          setTimeout(() => { btn.textContent = prev; }, 1500);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(target.textContent.trim()).then(done).catch(done);
        } else {
          done();
        }
      });
    });

    /* 5. Dynamic Desktop App Simulator */
    const shell = document.getElementById("puzzli-simulator");
    if (shell) initDynamicSimulator(shell);

    /* 6. Tangible Document-to-Report Convergence Stage */
    const mergeStage = document.getElementById("doc-merge-stage");
    if (mergeStage) initDocConvergence(mergeStage);

    /* 7. Interactive Security Kill-Switch Proof */
    document.querySelectorAll("[data-arch-card]").forEach(initSecurityKillSwitch);

    /* 8. Download OS Switcher (Windows / macOS) */
    document.querySelectorAll("[data-os-box]").forEach((box) => {
      const osTabs = Array.from(box.querySelectorAll("[data-os-tab]"));
      const osPanels = Array.from(box.querySelectorAll("[data-os-panel]"));
      osTabs.forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = btn.getAttribute("data-os-tab");
          osTabs.forEach((b) => b.classList.toggle("active", b === btn));
          osPanels.forEach((p) => { p.style.display = p.getAttribute("data-os-panel") === target ? "" : "none"; });
        });
      });
    });

    /* 9. Guide Prompt Category Filter (All / Office / Developer) */
    document.querySelectorAll("[data-recipe-filter]").forEach((bar) => {
      const filterBtns = Array.from(bar.querySelectorAll("[data-filter]"));
      const grid = bar.parentElement && bar.parentElement.querySelector("[data-recipe-grid]");
      if (!grid) return;
      const cards = Array.from(grid.querySelectorAll("[data-recipe-cat]"));
      filterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const cat = btn.getAttribute("data-filter");
          filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
          cards.forEach((card) => {
            card.style.display = (cat === "all" || card.getAttribute("data-recipe-cat") === cat) ? "" : "none";
          });
        });
      });
    });

    /* 10. Real App Screenshot Showcase Switcher (Zero-Flicker Preload & Decode) */
    document.querySelectorAll("[data-screen-showcase]").forEach((box) => {
      const tabs = Array.from(box.querySelectorAll("[data-screen-tab]"));
      const panels = Array.from(box.querySelectorAll("[data-screen-panel]"));
      const hint = box.querySelector(".ed-viewer-hint");
      const hasLiveChat = Boolean(box.querySelector("#puzzli-live-chat"));

      // Eagerly decode every tab screenshot in background so first click renders in 0ms
      const decodePromises = new Map();
      panels.forEach((p) => {
        const isActive = p.classList.contains("active");
        p.setAttribute("aria-hidden", String(!isActive));
        const img = p.querySelector("img");
        if (img) {
          img.removeAttribute("loading");
          if (typeof img.decode === "function") {
            decodePromises.set(p, img.decode().catch(() => {}));
          }
        }
      });

      let switchSeq = 0;
      tabs.forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = btn.getAttribute("data-screen-tab");
          const targetPanel = panels.find((p) => p.getAttribute("data-screen-panel") === target);
          const seq = ++switchSeq;

          tabs.forEach((b) => {
            const active = b === btn;
            b.classList.toggle("active", active);
            b.setAttribute("aria-selected", String(active));
          });

          const commitSwitch = () => {
            if (seq !== switchSeq) return;
            panels.forEach((p) => {
              const active = p === targetPanel;
              p.classList.toggle("active", active);
              p.setAttribute("aria-hidden", String(!active));
            });
            if (hint && hasLiveChat) {
              hint.textContent = target === "chat" ? "입력창에 직접 질문해 보세요" : "화면 클릭 시 원본 확대";
            }
          };

          const targetImg = targetPanel && targetPanel.querySelector("img");
          if (targetImg && !targetImg.complete && typeof targetImg.decode === "function") {
            const pending = decodePromises.get(targetPanel) || targetImg.decode().catch(() => {});
            Promise.race([pending, new Promise((r) => setTimeout(r, 350))]).then(commitSwitch);
          } else {
            commitSwitch();
          }
        });
      });
    });

    /* 10-B. Interactive Live Local AI Chat Demo */
    const liveChat = document.getElementById("puzzli-live-chat");
    if (liveChat) initLiveChatDemo(liveChat);

    /* 10-C. Bento Mini Handoff Copy Feedback */
    document.querySelectorAll("[data-mini-copy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sample = "[Puzzli 브리핑]\n- 어제 한 일: 로그인 오류 처리 및 변경 파일 3건 정리\n- 오늘 첫 할 일: 토큰 만료 문구 확인 후 로컬 테스트 실행";
        const done = () => {
          const prev = btn.textContent;
          btn.textContent = "✓ 복사됨";
          btn.classList.add("copied");
          setTimeout(() => {
            btn.textContent = prev;
            btn.classList.remove("copied");
          }, 1500);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(sample).then(done).catch(done);
        } else {
          done();
        }
      });
    });

    /* 11. Click-to-Zoom Screenshot Lightbox */
    const zoomables = Array.from(document.querySelectorAll("[data-lightbox-src]"));
    if (zoomables.length) {
      const modal = document.createElement("div");
      modal.className = "puzzli-lightbox";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("aria-label", "스크린샷 크게 보기");
      modal.innerHTML =
        '<div class="puzzli-lightbox-inner">' +
        '  <div class="puzzli-lightbox-bar">' +
        '    <span class="puzzli-lightbox-caption"></span>' +
        '    <button type="button" class="puzzli-lightbox-close" aria-label="닫기">닫기 (Esc)</button>' +
        '  </div>' +
        '  <img src="" alt="" />' +
        '</div>';
      document.body.appendChild(modal);

      const modalImg = modal.querySelector("img");
      const modalCap = modal.querySelector(".puzzli-lightbox-caption");
      const closeBtn = modal.querySelector(".puzzli-lightbox-close");

      function openLightbox(src, caption) {
        modalImg.src = src;
        modalImg.alt = caption || "Puzzli 앱 스크린샷";
        modalCap.textContent = caption || "Puzzli 앱 화면";
        modal.classList.add("open");
        document.body.style.overflow = "hidden";
      }

      function closeLightbox() {
        modal.classList.remove("open");
        document.body.style.overflow = "";
      }

      zoomables.forEach((el) => {
        el.addEventListener("click", () => {
          const src = el.getAttribute("data-lightbox-src");
          const caption = el.getAttribute("data-lightbox-caption") || "";
          if (src) openLightbox(src, caption);
        });
      });

      closeBtn.addEventListener("click", closeLightbox);
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeLightbox();
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal.classList.contains("open")) closeLightbox();
      });
    }
  });

  /* ==================== DOCUMENT-TO-REPORT CONVERGENCE ==================== */
  function initDocConvergence(stage) {
    const sheets = Array.from(stage.querySelectorAll("[data-merge-sheet]"));
    const blockedSheet = stage.querySelector("[data-blocked-sheet]");
    const report = stage.querySelector("#merged-report-sheet");
    const lens = stage.querySelector("#readonly-lens");
    const tag = stage.querySelector("#readonly-tag-text");
    const lines = Array.from(stage.querySelectorAll("[data-merge-line]"));
    const slider = document.getElementById("story-progress");
    const pct = document.getElementById("story-percent");
    const steps = Array.from(document.querySelectorAll("[data-story-jump]"));

    let progress = 0.08;
    let targetProgress = 1.0;
    let userControlled = false;
    let autoDir = 1;

    // Start anchor positions (% of stage) when spread out (0%) vs parked on rim (100%)
    const anchors = [
      { sx: 6,  sy: 12, ex: 3,  ey: 8,  rotS: -4, rotE: -2 }, // .hwpx
      { sx: 65, sy: 12, ex: 68, ey: 8,  rotS: 4,  rotE: 2  }, // .pdf
      { sx: 6,  sy: 64, ex: 3,  ey: 68, rotS: 3,  rotE: 1  }  // .docx
    ];

    function render(p) {
      const pctVal = Math.round(p * 100);
      if (slider) slider.value = String(pctVal);
      if (pct) pct.textContent = `${pctVal}%`;

      steps.forEach((s, idx) => {
        const active = (idx === 0 && pctVal < 36) || (idx === 1 && pctVal >= 36 && pctVal < 72) || (idx === 2 && pctVal >= 72);
        s.classList.toggle("active", active);
      });

      if (tag) {
        if (pctVal < 36) tag.textContent = "1단계 · 오피스 5종·HTML 로컬 감지 (.env 자동 제외)";
        else if (pctVal < 72) tag.textContent = "2단계 · BM25 + 한글 자모 로컬 검색 (클라우드 차단)";
        else tag.textContent = "3단계 · 출처가 연결된 통합 보고서 1장 완성";
      }

      // Source sheets pull inward toward lens at 45%, then park cleanly in background as Report emerges
      const scanWeight = Math.sin(Math.min(1, p / 0.75) * Math.PI); // peaks around 0.37..0.5
      const reportWeight = Math.max(0, Math.min(1, (p - 0.38) / 0.52));

      sheets.forEach((el, i) => {
        const a = anchors[i];
        const pull = scanWeight * 0.24;
        const x = a.sx + (34 - a.sx) * pull + (a.ex - a.sx) * reportWeight;
        const y = a.sy + (38 - a.sy) * pull + (a.ey - a.sy) * reportWeight;
        const sc = 1 - reportWeight * 0.14;
        const op = 1 - reportWeight * 0.34;
        const rot = a.rotS * (1 - reportWeight) + a.rotE * reportWeight;
        el.style.left = `${x.toFixed(1)}%`;
        el.style.top = `${y.toFixed(1)}%`;
        el.style.transform = `scale(${sc.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
        el.style.opacity = op.toFixed(2);
        el.classList.toggle("is-scanning", pctVal >= 34 && pctVal < 76);
      });

      // Blocked .env sheet stays pushed out & faded
      if (blockedSheet) {
        blockedSheet.style.left = `${(65 + p * 5).toFixed(1)}%`;
        blockedSheet.style.top = `${(64 + p * 6).toFixed(1)}%`;
        blockedSheet.style.opacity = (0.95 - p * 0.48).toFixed(2);
        blockedSheet.style.transform = `scale(${(1 - p * 0.12).toFixed(3)}) rotate(${(3 + p * 4).toFixed(1)}deg)`;
      }

      // Read-only dashed lens pulses during middle scanning phase
      if (lens) {
        const lScale = 0.75 + scanWeight * 0.34;
        lens.style.transform = `translate(-50%, -50%) scale(${lScale.toFixed(3)}) rotate(${(p * 55).toFixed(1)}deg)`;
        lens.style.opacity = (0.28 + scanWeight * 0.65).toFixed(2);
      }

      // SVG connector lines draw from the 3 source sheets into the center report
      lines.forEach((line) => {
        const drawP = Math.max(0, Math.min(1, (p - 0.18) / 0.52));
        line.style.strokeDashoffset = String((1 - drawP) * 260);
        line.style.opacity = (drawP * 0.85).toFixed(2);
      });

      // Final Assembled Report Sheet rises cleanly into foreground focus!
      if (report) {
        const rScale = 0.72 + reportWeight * 0.28;
        const rY = (1 - reportWeight) * 24;
        report.style.opacity = reportWeight.toFixed(2);
        report.style.transform = `translate(-50%, calc(-50% + ${rY.toFixed(1)}px)) scale(${rScale.toFixed(3)})`;
        report.style.pointerEvents = reportWeight > 0.6 ? "auto" : "none";
      }
    }

    if (slider) {
      slider.addEventListener("input", () => {
        userControlled = true;
        targetProgress = Number(slider.value) / 100;
        progress = targetProgress;
        render(progress);
      });
    }

    steps.forEach((step) => {
      step.addEventListener("click", () => {
        userControlled = true;
        targetProgress = Number(step.getAttribute("data-story-jump") || 50) / 100;
      });
    });

    if (REDUCED) {
      render(0.96);
      return;
    }

    // Gentle auto-play loop showcasing 0% -> 100% convergence until user interacts
    let pauseFrames = 0;
    function tick() {
      requestAnimationFrame(tick);
      if (!userControlled) {
        if (pauseFrames > 0) {
          pauseFrames -= 1;
        } else {
          progress += 0.0042 * autoDir;
          if (progress >= 1.0) {
            progress = 1.0;
            autoDir = -1;
            pauseFrames = 140; // Hold completed report sheet clearly so user reads it!
          } else if (progress <= 0.06) {
            progress = 0.06;
            autoDir = 1;
            pauseFrames = 65; // Pause briefly on spread-out original files
          }
        }
      } else {
        progress += (targetProgress - progress) * 0.12;
      }
      render(progress);
    }
    requestAnimationFrame(tick);
  }

  /* ==================== SECURITY KILL-SWITCH INTERACTION ==================== */
  function initSecurityKillSwitch(card) {
    const btn = card.querySelector("[data-kill-btn]");
    const statusText = card.querySelector("[data-arch-status]");
    const pipeLabel = card.querySelector("[data-pipe-label]");
    const cacheChip = card.querySelector("[data-cache-chip]");
    if (!btn) return;

    let revoked = false;
    btn.addEventListener("click", () => {
      revoked = !revoked;
      card.classList.toggle("revoked", revoked);
      if (revoked) {
        btn.textContent = "연결 복구 테스트";
        if (statusText) statusText.textContent = "권한 회수됨 · 0.18초 만에 중단";
        if (pipeLabel) pipeLabel.textContent = "차단됨 (토큰 취소)";
        if (cacheChip) cacheChip.textContent = "메모리 캐시 0 B 파기";
      } else {
        btn.textContent = "권한 회수 테스트";
        if (statusText) statusText.textContent = "내 PC 로컬 격리 · 중계 0";
        if (pipeLabel) pipeLabel.textContent = "로컬 루프백 / TLS 직통";
        if (cacheChip) cacheChip.textContent = "사내 문서 클라우드 차단 활성";
      }
    });
  }

  /* ==================== DYNAMIC DESKTOP APP SIMULATOR ==================== */
  function initDynamicSimulator(shell) {
    const tabs = Array.from(shell.querySelectorAll("[data-win-tab]"));
    const panels = Array.from(shell.querySelectorAll("[data-win-panel]"));
    const thumb = shell.querySelector(".segmented-thumb");
    const replayBtn = document.getElementById("sim-replay-btn");
    const autoBtn = document.getElementById("sim-auto-btn");
    const tabOrder = tabs.map((b) => b.getAttribute("data-win-tab"));
    const DWELL_MS = 2800;

    function moveThumb(activeBtn) {
      if (!thumb || !activeBtn) return;
      thumb.style.width = `${activeBtn.offsetWidth}px`;
      thumb.style.transform = `translateX(${activeBtn.offsetLeft - 3}px)`;
    }

    let currentTab = tabOrder[0] || "coding";
    let runCounter = 0;
    let timers = [];
    let autoPlay = true;
    let dwellTimer = null;
    let scenarioDone = false;

    function clearDwell() {
      if (dwellTimer) { clearTimeout(dwellTimer); dwellTimer = null; }
      tabs.forEach((btn) => {
        const bar = btn.querySelector(".tab-progress");
        if (bar) {
          bar.classList.remove("is-filling");
          bar.style.transition = "none";
          bar.style.transform = "scaleX(0)";
        }
      });
    }

    function syncAutoBtn() {
      if (!autoBtn) return;
      autoBtn.classList.toggle("is-on", autoPlay);
      autoBtn.setAttribute("aria-pressed", String(autoPlay));
    }

    function stopAuto() {
      autoPlay = false;
      clearDwell();
      syncAutoBtn();
    }

    function startDwell(runId, customMs) {
      clearDwell();
      if (!autoPlay || shell.offsetParent === null) return;
      const waitMs = typeof customMs === "number" ? customMs : DWELL_MS;
      const activeBtn = tabs.find((b) => b.getAttribute("data-win-tab") === currentTab);
      const bar = activeBtn && activeBtn.querySelector(".tab-progress");
      if (bar) {
        bar.style.transition = "none";
        bar.style.transform = "scaleX(0)";
        bar.classList.add("is-filling");
        void bar.offsetWidth;
        bar.style.transition = `transform ${waitMs}ms linear`;
        bar.style.transform = "scaleX(1)";
      }
      dwellTimer = setTimeout(() => {
        if (runId !== runCounter || !autoPlay || shell.offsetParent === null) return;
        const nextIdx = (tabOrder.indexOf(currentTab) + 1) % tabOrder.length;
        switchTab(tabOrder[nextIdx], true);
      }, waitMs);
    }

    function clearTimers() { timers.forEach(clearTimeout); timers = []; clearDwell(); }
    function schedule(fn, delay, runId) {
      timers.push(setTimeout(() => { if (runId === runCounter) fn(); }, REDUCED ? 0 : delay));
    }
    function setSlot(el, text) {
      el.textContent = text;
      el.style.animation = "none";
      void el.offsetWidth;
      el.style.animation = "";
    }
    function animateNumber(el, from, to, duration, suffix, runId) {
      if (!el) return;
      if (REDUCED) { el.textContent = `${to}${suffix}`; return; }
      const start = performance.now();
      function frame(now) {
        if (runId !== runCounter) return;
        const p = Math.min(1, (now - start) / duration);
        el.textContent = `${Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)))}${suffix}`;
        if (p < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    const SCENARIOS = {
      coding: {
        statuses: ["터미널 세션 상태 감지 중", "브리핑 문서 64KB 발췌 중", "작업 지시서 생성 중", "완료 · 즉시 실행 가능"],
        stream: "핵심 섹션(남은 일·실측 기록)을 64KB 예산으로 발췌했습니다. Claude Code·Codex 터미널에 바로 붙여넣을 작업 지시서가 준비됐습니다."
      },
      docs: {
        statuses: ["오피스 5종(.hwpx·.docx·.xlsx) 파싱 중", "BM25 + 자모 오타 보정 검색 중", "클라우드 전송 차단 확인 중", "완료 · 외부 유출 0 Bytes"],
        stream: "퍼즐릭스 사내규정(.docx)과 복지·경비 규정(.xlsx)에서 관련 조항을 찾았습니다. 모든 검색은 내 PC 로컬에서만 처리됐으며 출처 클릭 시 원문이 강조됩니다."
      },
      chat: {
        statuses: ["PC 사양 자동 감지 중", "Gemma 4 로컬 추론 준비 중", "실시간 스트리밍 완료"],
        stream: "내 PC 사양에 맞는 로컬 AI(Ollama · Gemma 4)를 원클릭으로 연결했습니다. 평소엔 빠르게 답하고, 필요할 때만 '✨ 깊게 생각하기'를 켤 수 있어요."
      }
    };

    function runChoreography(tabName) {
      clearTimers();
      scenarioDone = false;
      runCounter += 1;
      const runId = runCounter;
      const panel = shell.querySelector(`[data-win-panel="${tabName}"]`);
      if (!panel) return;

      const sc = SCENARIOS[tabName];
      const files = Array.from(panel.querySelectorAll(".win-tree-item"));
      const userBubble = panel.querySelector(".win-bubble-user");
      const thinkBar = panel.querySelector(".sim-thinking-bar");
      const slotEl = panel.querySelector(".sim-slot-text");
      const tools = Array.from(panel.querySelectorAll(".sim-tool-chip"));
      const streamTarget = panel.querySelector("[data-sim-stream]");
      const citeGroup = panel.querySelector("[data-sim-cites]");
      const diffLines = Array.from(panel.querySelectorAll(".diff-line"));
      const perfFill = panel.querySelector(".perf-bar-fill");
      const perfMs = panel.querySelector("[data-sim-ms]");
      const reportRows = Array.from(panel.querySelectorAll(".report-row"));
      const flowPaths = Array.from(panel.querySelectorAll(".flow-path"));
      const flowNodes = Array.from(panel.querySelectorAll(".flow-node"));
      const tokCounter = panel.querySelector("[data-sim-tok]");

      files.forEach((f) => f.classList.remove("scanning", "active"));
      if (userBubble) userBubble.classList.remove("show");
      if (thinkBar) thinkBar.classList.remove("show", "done");
      tools.forEach((t) => t.classList.remove("show"));
      if (streamTarget) streamTarget.innerHTML = "";
      if (citeGroup) citeGroup.style.opacity = "0";
      diffLines.forEach((l) => l.classList.remove("show"));
      if (perfFill) perfFill.style.width = "0%";
      if (perfMs) perfMs.textContent = "123ms";
      reportRows.forEach((r) => r.classList.remove("pulse"));
      flowPaths.forEach((p) => p.classList.remove("drawn"));
      flowNodes.forEach((n) => n.classList.remove("lit"));
      if (tokCounter) tokCounter.textContent = "0 tok/s";

      schedule(() => userBubble && userBubble.classList.add("show"), 80, runId);
      schedule(() => {
        if (thinkBar) thinkBar.classList.add("show");
        if (slotEl) setSlot(slotEl, sc.statuses[0]);
      }, 300, runId);

      files.forEach((file, idx) => {
        schedule(() => {
          files.forEach((f) => f.classList.remove("scanning"));
          if (!file.classList.contains("blocked")) file.classList.add("scanning");
        }, 340 + idx * 230, runId);
      });
      schedule(() => {
        files.forEach((f) => f.classList.remove("scanning"));
        const primary = panel.querySelector("[data-primary-file]") || files[0];
        if (primary) primary.classList.add("active");
      }, 340 + files.length * 230 + 100, runId);

      sc.statuses.slice(1, -1).forEach((phrase, idx) => {
        schedule(() => slotEl && setSlot(slotEl, phrase), 840 + idx * 520, runId);
      });
      tools.forEach((chip, idx) => schedule(() => chip.classList.add("show"), 940 + idx * 220, runId));

      schedule(() => {
        if (!streamTarget) return;
        const text = sc.stream;
        if (REDUCED) {
          streamTarget.textContent = text;
          if (citeGroup) citeGroup.style.opacity = "1";
          if (thinkBar) thinkBar.classList.add("done");
          if (slotEl) setSlot(slotEl, sc.statuses[sc.statuses.length - 1]);
          scenarioDone = true;
          startDwell(runId);
          return;
        }
        let i = 0;
        function step() {
          if (runId !== runCounter) return;
          i += 2;
          streamTarget.innerHTML = text.slice(0, i) + (i < text.length ? '<span class="sim-caret"></span>' : "");
          if (i < text.length) {
            timers.push(setTimeout(step, 22));
          } else {
            if (citeGroup) { citeGroup.style.transition = "opacity 0.4s"; citeGroup.style.opacity = "1"; }
            if (thinkBar) thinkBar.classList.add("done");
            if (slotEl) setSlot(slotEl, sc.statuses[sc.statuses.length - 1]);
            scenarioDone = true;
            startDwell(runId);
          }
        }
        step();
      }, 1420, runId);

      if (tabName === "coding") {
        diffLines.forEach((line, idx) => schedule(() => line.classList.add("show"), 1280 + idx * 165, runId));
        schedule(() => {
          if (perfFill) perfFill.style.width = "92%";
          animateNumber(perfMs, 123, 58, 700, "ms", runId);
        }, 1860, runId);
      } else if (tabName === "docs") {
        schedule(() => reportRows[0] && reportRows[0].classList.add("pulse"), 2050, runId);
        schedule(() => {
          if (reportRows[0]) reportRows[0].classList.remove("pulse");
          if (reportRows[2]) reportRows[2].classList.add("pulse");
        }, 2650, runId);
      } else if (tabName === "chat") {
        flowNodes.forEach((node, idx) => schedule(() => node.classList.add("lit"), 1260 + idx * 290, runId));
        flowPaths.forEach((path, idx) => schedule(() => path.classList.add("drawn"), 1420 + idx * 290, runId));
        schedule(() => animateNumber(tokCounter, 0, 94, 880, " tok/s", runId), 1460, runId);
      }
    }

    function switchTab(tabName, fromAuto) {
      if (!fromAuto) stopAuto();
      currentTab = tabName;
      let activeBtn = null;
      tabs.forEach((btn) => {
        const isAct = btn.getAttribute("data-win-tab") === tabName;
        btn.classList.toggle("active", isAct);
        if (isAct) activeBtn = btn;
      });
      panels.forEach((p) => { p.style.display = p.getAttribute("data-win-panel") === tabName ? "" : "none"; });
      moveThumb(activeBtn);
      runChoreography(tabName);
    }

    tabs.forEach((btn) => btn.addEventListener("click", () => switchTab(btn.getAttribute("data-win-tab"), false)));
    if (replayBtn) replayBtn.addEventListener("click", () => runChoreography(currentTab));
    if (autoBtn) {
      autoBtn.addEventListener("click", () => {
        autoPlay = !autoPlay;
        syncAutoBtn();
        if (autoPlay) {
          if (scenarioDone) startDwell(runCounter, 650);
        } else {
          clearDwell();
        }
      });
    }

    shell.querySelectorAll("[data-cite-row]").forEach((cite) => {
      cite.addEventListener("click", () => {
        stopAuto();
        const rowId = cite.getAttribute("data-cite-row");
        shell.querySelectorAll("[data-cite-row]").forEach((c) => c.classList.remove("active"));
        cite.classList.add("active");
        shell.querySelectorAll('[data-win-panel="docs"] .report-row').forEach((r) => {
          r.classList.toggle("pulse", r.getAttribute("data-row-id") === rowId);
        });
      });
    });

    const copyReportBtn = shell.querySelector("[data-sim-copy-report]");
    if (copyReportBtn) {
      copyReportBtn.addEventListener("click", () => {
        stopAuto();
        const prev = copyReportBtn.textContent;
        copyReportBtn.textContent = "✓ 복사됨";
        setTimeout(() => { copyReportBtn.textContent = prev; }, 1400);
      });
    }

    const diffModeBtn = shell.querySelector("[data-sim-diff-toggle]");
    if (diffModeBtn) {
      let applied = false;
      diffModeBtn.addEventListener("click", () => {
        stopAuto();
        applied = !applied;
        const delLine = shell.querySelector(".diff-del");
        if (delLine) delLine.style.display = applied ? "none" : "block";
        diffModeBtn.textContent = applied ? "Diff 비교" : "적용 미리보기";
      });
    }

    syncAutoBtn();
    requestAnimationFrame(() => moveThumb(tabs[0]));
    window.addEventListener("resize", () => moveThumb(tabs.find((t) => t.classList.contains("active"))));
    runChoreography(currentTab);
  }

  /* ==========================================================================
     INTERACTIVE LIVE LOCAL AI CHAT DEMO (Hero Tab 1 over chat-home.webp)
     ========================================================================== */
  function initLiveChatDemo(root) {
    const scrollEl = root.querySelector("[data-live-scroll]");
    const emptyEl = root.querySelector("[data-live-empty]");
    const form = root.querySelector("[data-live-form]");
    const input = root.querySelector("[data-live-input]");
    const ragBtn = root.querySelector("[data-live-rag]");
    const thinkBtn = root.querySelector("[data-live-think]");
    const resetBtn = root.querySelector("[data-live-reset]");
    if (!scrollEl || !form || !input) return;

    let ragOn = true;
    let thinkOn = false;
    let busy = false;
    let activeTimers = [];

    function clearTimers() {
      activeTimers.forEach((id) => clearTimeout(id));
      activeTimers = [];
    }

    function pickReply(q) {
      const s = q.toLowerCase();
      if (/리만|제타|zeta|riemann|소수\s*분포/.test(s)) {
        return {
          status: thinkOn ? "✨ 깊게 생각하기 · 해석적 수론 개념 정리 중…" : "gemma4:e4b 로컬 추론 중…",
          text:
            "리만 제타 함수(Riemann Zeta Function)는 복소수 s에 대해 다음과 같이 정의되는 함수입니다.\n\n" +
            "  ζ(s) = 1 + 1/2ˢ + 1/3ˢ + 1/4ˢ + … = Σ (1 / nˢ)   (Re(s) > 1)\n\n" +
            "• 소수와의 연결 (오일러 곱): ζ(s)는 모든 소수 p에 대한 곱 ∏ (1 - p⁻ˢ)⁻¹로 표현되어 소수 분포의 비밀을 담고 있습니다.\n" +
            "• 해석적 연속: Re(s) ≤ 1 영역까지 복소평면 전체(s ≠ 1)로 확장할 수 있으며, ζ(2) = π²/6처럼 유명한 값을 가집니다.\n" +
            "• 리만 가설: ζ(s) = 0이 되는 비자명 영점의 실수부가 모두 Re(s) = 1/2 직선 위에 있다는 현대 수학 최대의 미해결 난제입니다.",
          sources: ["gemma4:e4b · 로컬 지식 추론", "외부 전송 0%"]
        };
      }
      if (/경비|규정|정산|식대|문서|pdf|hwpx|docx|xlsx|pptx|요약/.test(s)) {
        return {
          status: ragOn ? "사내 문서 BM25 + 자모 보정 검색 중…" : "gemma4:e4b 로컬 추론 중…",
          text:
            "내 PC에 연결된 사내 문서에서 관련 조항을 찾았습니다.\n\n" +
            "• 야근 식대·출장 교통비는 법인카드 영수증 첨부 시 월말 정산에 반영됩니다.\n" +
            "• 모든 HWPX·PDF·DOCX·XLSX·PPTX 파싱은 내 PC 내부에서만 처리되며 외부로 전송되지 않습니다.",
          sources: ragOn ? ["출처 1 · 복지_경비규정.xlsx", "출처 2 · 퍼즐릭스_사내규정.docx"] : []
        };
      }
      if (/브리핑|어제|작업|복귀|폴더|프로젝트|이어/.test(s)) {
        return {
          status: "프로젝트 변경 지문 확인 · 3줄 브리핑 생성 중…",
          text:
            "최근 작업 폴더의 Git 상태와 직접 기록 메모를 바탕으로 정리했습니다.\n\n" +
            "1. 지금 어디까지: 로그인 오류 처리 및 변경 파일 3건 정리 완료\n" +
            "2. 남은 상태: 미커밋 3건 · 토큰 만료 안내 문구 검수 대기\n" +
            "3. 다음 한 가지: 안내 문구 확인 후 로컬 회귀 테스트 실행",
          sources: ["Git status · main", "브리핑 보드 · 작업 지시서 복사 가능"]
        };
      }
      if (/claude|codex|클로드|코덱스|터미널|cli|powershell|실행/.test(s)) {
        return {
          status: "Code 탭 내장 터미널 구성 확인 중…",
          text:
            "Code 탭에서 프로젝트별 탭이나 화면 분할로 평소 쓰던 CLI를 그대로 실행할 수 있습니다.\n\n" +
            "• 지원 프리셋: PowerShell · Claude Code · Codex · Antigravity\n" +
            "• 입력 대기('내 차례') 알림이 뜨면 해당 터미널로 바로 이동해 작업을 이어갑니다.",
          sources: ["Code 탭 · 멀티 CLI 터미널", "AI 미설치 상태에서도 즉시 사용"]
        };
      }
      if (/보안|유출|오프라인|로컬|gemma|사양|ram|gpu/.test(s)) {
        return {
          status: "로컬 실행 경계 및 하드웨어 프로파일 확인 중…",
          text:
            "Puzzli AI는 개발사 중계 서버가 없는 로컬-퍼스트 구조입니다.\n\n" +
            "• RAM 16GB 이상 PC에서는 Ollama · Gemma 4 모델을 원클릭으로 자동 추천·연결합니다.\n" +
            "• .env·비밀키 파일은 자동 제외되며, 승인 없이 원본 문서나 코드를 수정하지 않습니다.",
          sources: ["Rust + Tauri 2 네이티브", "외부 중계 0 Bytes"]
        };
      }
      return {
        status: thinkOn ? "✨ 깊게 생각하기 · gemma4:e4b 추론 중…" : "gemma4:e4b 로컬 추론 중…",
        text:
          "질문하신 \"" + q + "\"에 대해 내 PC 로컬 AI(Gemma 4)가 바로 응답합니다.\n\n" +
          "실제 Windows 앱에서는 이 채팅창에서 사내·개인 오피스 문서 검색, 스크린샷 이미지 분석, 그리고 Code 탭의 브리핑 보드·Claude Code·Codex 터미널까지 한 흐름으로 이어서 작업할 수 있습니다.",
        sources: ragOn ? ["내 PC 로컬 AI · gemma4:e4b", "외부 전송 0%"] : ["내 PC 로컬 AI · gemma4:e4b"]
      };
    }

    function sendPrompt(rawText) {
      const q = (rawText || "").trim();
      if (!q || busy) return;
      busy = true;
      input.value = "";

      if (emptyEl) emptyEl.style.display = "none";
      scrollEl.classList.add("has-messages");
      if (resetBtn) resetBtn.style.display = "inline-flex";

      // User message bubble
      const userRow = document.createElement("div");
      userRow.className = "ed-msg-row user";
      const userBubble = document.createElement("div");
      userBubble.className = "ed-msg-bubble";
      userBubble.textContent = q;
      userRow.appendChild(userBubble);
      scrollEl.appendChild(userRow);

      // AI message container
      const plan = pickReply(q);
      const aiRow = document.createElement("div");
      aiRow.className = "ed-msg-row ai";

      const meta = document.createElement("div");
      meta.className = "ed-msg-meta";
      meta.innerHTML = '<span class="ed-think-dot" aria-hidden="true"></span><span></span>';
      const metaText = meta.querySelector("span:last-child");
      metaText.textContent = thinkOn ? "✨ 깊게 생각하기 · " + plan.status : plan.status;

      const aiBubble = document.createElement("div");
      aiBubble.className = "ed-msg-bubble";
      aiBubble.style.display = "none";

      aiRow.appendChild(meta);
      aiRow.appendChild(aiBubble);
      scrollEl.appendChild(aiRow);
      scrollEl.scrollTop = scrollEl.scrollHeight;

      const thinkDelay = REDUCED ? 80 : (thinkOn ? 720 : 460);
      activeTimers.push(setTimeout(() => {
        aiBubble.style.display = "block";
        const chars = Array.from(plan.text);
        let idx = 0;

        function step() {
          if (REDUCED) {
            aiBubble.textContent = plan.text;
            finish();
            return;
          }
          idx = Math.min(chars.length, idx + 3);
          aiBubble.innerHTML = "";
          aiBubble.appendChild(document.createTextNode(chars.slice(0, idx).join("")));
          if (idx < chars.length) {
            const cur = document.createElement("span");
            cur.className = "ed-typing-cursor";
            aiBubble.appendChild(cur);
            scrollEl.scrollTop = scrollEl.scrollHeight;
            activeTimers.push(setTimeout(step, 20));
          } else {
            finish();
          }
        }

        function finish() {
          meta.innerHTML = '<span>✓ gemma4:e4b · 내 PC 로컬 응답 완료</span>';
          if (plan.sources && plan.sources.length) {
            const srcWrap = document.createElement("div");
            srcWrap.className = "ed-msg-sources";
            plan.sources.forEach((s) => {
              const tag = document.createElement("span");
              tag.className = "ed-msg-source-tag";
              tag.textContent = s;
              srcWrap.appendChild(tag);
            });
            aiRow.appendChild(srcWrap);
          }
          scrollEl.scrollTop = scrollEl.scrollHeight;
          busy = false;
        }

        step();
      }, thinkDelay));
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      sendPrompt(input.value);
    });

    root.querySelectorAll("[data-live-prompt]").forEach((chip) => {
      chip.addEventListener("click", () => {
        sendPrompt(chip.getAttribute("data-live-prompt") || chip.textContent);
      });
    });

    if (ragBtn) {
      ragBtn.addEventListener("click", () => {
        ragOn = !ragOn;
        ragBtn.classList.toggle("active", ragOn);
        ragBtn.setAttribute("aria-pressed", String(ragOn));
        ragBtn.textContent = ragOn ? "사내문서 ON" : "사내문서 OFF";
      });
    }

    if (thinkBtn) {
      thinkBtn.addEventListener("click", () => {
        thinkOn = !thinkOn;
        thinkBtn.classList.toggle("active", thinkOn);
        thinkBtn.setAttribute("aria-pressed", String(thinkOn));
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        clearTimers();
        busy = false;
        Array.from(scrollEl.querySelectorAll(".ed-msg-row")).forEach((n) => n.remove());
        scrollEl.classList.remove("has-messages");
        if (emptyEl) emptyEl.style.display = "flex";
        resetBtn.style.display = "none";
        input.focus();
      });
    }

    /* One-shot auto-typing intro demo: "리만 제타함수에 대해 알려줘" */
    let autoCanceled = false;
    const cancelAuto = () => { autoCanceled = true; };
    input.addEventListener("focus", cancelAuto, { once: true });
    input.addEventListener("keydown", cancelAuto, { once: true });
    root.querySelectorAll("[data-live-prompt]").forEach((c) => c.addEventListener("click", cancelAuto, { once: true }));

    const introPrompt = "리만 제타함수에 대해 알려줘";
    activeTimers.push(setTimeout(() => {
      if (autoCanceled || busy || input.value.trim()) return;
      if (REDUCED) {
        sendPrompt(introPrompt);
        return;
      }
      const chars = Array.from(introPrompt);
      let i = 0;
      function typeChar() {
        if (autoCanceled) return;
        i += 1;
        input.value = chars.slice(0, i).join("");
        if (i < chars.length) {
          activeTimers.push(setTimeout(typeChar, 55));
        } else {
          activeTimers.push(setTimeout(() => {
            if (!autoCanceled) sendPrompt(introPrompt);
          }, 320));
        }
      }
      typeChar();
    }, 650));
  }
})();
