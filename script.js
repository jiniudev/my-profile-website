const bootEl = document.getElementById("boot-status");
const clockEl = document.getElementById("clock");
const biosScreen = document.getElementById("bios-screen");
const biosLines = document.getElementById("bios-lines");
const biosMemoryRow = document.getElementById("bios-memory-row");
const biosMemoryCount = document.getElementById("bios-memory-count");
const biosProgressBar = document.getElementById("bios-progress-bar");
const biosPrompt = document.getElementById("bios-prompt");
const terminal = document.querySelector(".terminal");
const consoleSection = document.getElementById("console");
const consoleHistory = document.getElementById("console-history");
const consoleInput = document.getElementById("console-input");
const consoleMirror = document.getElementById("console-mirror");

const PROMPT_USER = "guest@profile";
const PROMPT_PATH = ":~$";

const projects = [
  {
    name: "KZR Orion FGC Controller",
    description: "Custom FGC controller for smash bros that I designed and built",
    status: "completed but with an asterisk",
    details:
      "For my high school senior year personal project, I designed and built a custom controller specifically for fighting games. I used a Raspberry Pi Pico as the microcontroller and designed a PCB in KiCad. I also designed and produced a custom laser-cut enclosure for it, giving it a professional finish. I used the GP2040-CE firnware. It is compatible with any game systems (and also Windows and Linux and also probably macOS but i havent tried cuz im too broke for Apple",
    type: "hardware",
    started: "2026-04",
  },
  {
    name: "PV Cell I-V Curve Simulator",
    description: "Models a single diode equivalent circuit of a photovoltaic cell and plots I-V and P-V curves under varying temperature and irradiance",
    status: "in progress",
    details:
      "Models a PV module as a photocurrent source + diode + series/shunt resistances and solves the implicit I-V equation numerically across a voltage sweep",
    type: "software (MATLABS)",
    started: "2026-02",
  },
  {
    name: "chromium fork browser",
    description: "making a custom browser",
    status: "planned",
    details:
      "I plan on make a custom fork of thorium browser and make it my own",
    type: "software (chromium fork)",
    started: "TBD",
  },
];

function formatProjectDetail(project, number) {
  return [
    `~/projects/${project.name.toLowerCase().replace(/\s+/g, "-")}`,
    "─".repeat(36),
    `name         : ${project.name}`,
    `status       : ${project.status}`,
    `project type : ${project.type}`,
    `started      : ${project.started}`,
    "",
    project.details,
  ].join("\n");
}

const commands = {
  help() {
    return [
      "Available commands:",
      "  help          show this message",
      "  clear         clear the console",
      "  whoami        display info about me",
      "  about         read about.txt",
      "  ls            list social links",
      "  projects      list projects",
      "  open <n>      view project details",
      "  date          show current date/time",
      "  echo <text>   print text",
      "  megadeath     wouldn't you like to know weatherboy",
      "",
      "Unknown commands are kept in history with no output.",
    ].join("\n");
  },
  clear() {
    return { clear: true };
  },
  whoami() {
    return { reveal: "whoami-section" };
  },
  about() {
    return { reveal: "about-section" };
  },
  ls() {
    return [
      "drwxr-xr-x  github.com/jiniudev",
      "drwxr-xr-x  https://https://gitlab.com/jiniu1",
      "drwxr-xr-x  https://linkedin.com/in/lee-jiniu",
      "-rw-r--r--  mailto:jiniu@jiniu.mozmail.com",
    ].join("\n");
  },
  projects() {
    const lines = ["~/projects", "─".repeat(36)];

    projects.forEach((project, index) => {
      lines.push(`[${index + 1}] ${project.name}`);
      lines.push(`    ${project.description}`);
      lines.push(`    status: ${project.status}`);
      if (index < projects.length - 1) lines.push("");
    });

    lines.push("");
    lines.push("use open <number> for more detailed information");
    lines.push(`example: open 1`);

    return lines.join("\n");
  },
  open(id) {
    const number = Number.parseInt(id, 10);

    if (!id || Number.isNaN(number) || number < 1 || number > projects.length) {
      return [
        "Usage: open <number>",
        `Example: open 1`,
        `Valid range: 1-${projects.length}`,
      ].join("\n");
    }

    return formatProjectDetail(projects[number - 1], number);
  },
  date() {
    return new Date().toString();
  },
  echo(...args) {
    return args.join(" ");
  },
  megadeath() {
    return { megadeath: true };
  },
};

const biosSteps = [
  { text: "ProfileBIOS Setup Utility", className: "highlight" },
  { text: "Copyright (C) 2026, JINIU Systems", className: "dim" },
  { text: "", delay: 200 },
  { text: "CPU  : Intel i67 89200k", ok: true },
  { text: "Cache: L1 32KB / L2 256KB / L3 12MB", className: "dim" },
  { text: "", delay: 150 },
  { type: "memory" },
  { text: "", delay: 200 },
  { text: "Primary Master  : PROFILE-SYS SSD 512GB", ok: true },
  { text: "Primary Slave   : None", className: "dim" },
  { text: "Detecting network adapters...", delay: 300 },
  { text: "  RTL8139 Ethernet Controller", ok: true, indent: true },
  { text: "  Wi-Fi 6 AX200 Wireless", ok: true, indent: true },
  { text: "", delay: 200 },
  { text: "Loading profile modules", ok: true, slow: true },
  { text: "Initializing terminal interface", ok: true, slow: true },
  { text: "Loading project directory", ok: true, slow: true },
  { text: "", delay: 250 },
  { text: "All systems operational.", className: "highlight" },
  { text: "", delay: 250 },
  { text: "모든 시스템 정상 작동 중.", className: "highlight" },
];

const TARGET_MEMORY_KB = 32768;
const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const REVEAL_CHAR_DELAY = 12;
const REVEAL_CHAR_DELAY_FAST = 6;
const REVEAL_BOOT_CHAR_DELAY = 10;
const REVEAL_BOOT_PAUSE = 70;

const CONSOLE_INPUT_CHAR_DELAY = 8;
const CONSOLE_OUTPUT_CHAR_DELAY = 10;

const GLITCH_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*<>?/\\|[]{}01";

const WELCOME_MESSAGE = [
  "Welcome to JiniuDEV.",
  "",
  "Try these commands to get started:",
  "  whoami    view my profile",
  "  about     read my bio",
  "  ls        list social links",
  "  projects  browse my projects",
  "",
  "Type help for the full command list.",
].join("\n");

let revealUnits = [];
let isConsoleBusy = false;
let mirrorSyncPromise = null;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function addBiosLine(text, options = {}) {
  const line = document.createElement("p");
  line.className = "bios-line";
  if (options.className) line.classList.add(options.className);
  if (options.ok) line.classList.add("ok");
  if (options.indent) line.style.paddingLeft = "1rem";
  line.textContent = text;
  biosLines.appendChild(line);
  biosLines.scrollTop = biosLines.scrollHeight;
}

function setProgress(percent) {
  if (biosProgressBar) biosProgressBar.style.width = `${percent}%`;
}

async function runMemoryTest() {
  biosMemoryRow.hidden = false;
  const steps = REDUCED_MOTION ? 1 : 24;
  const increment = Math.ceil(TARGET_MEMORY_KB / steps);

  for (let kb = 0; kb <= TARGET_MEMORY_KB; kb += increment) {
    biosMemoryCount.textContent = Math.min(kb, TARGET_MEMORY_KB).toLocaleString("en-US");
    setProgress((kb / TARGET_MEMORY_KB) * 35);
    await delay(REDUCED_MOTION ? 0 : 40 + Math.random() * 30);
  }

  biosMemoryCount.textContent = TARGET_MEMORY_KB.toLocaleString("en-US");
}

async function runBiosSequence() {
  if (!biosScreen || !biosLines) {
    finishBoot();
    return;
  }

  if (REDUCED_MOTION) {
    addBiosLine("System ready.", { className: "highlight" });
    setProgress(100);
    await delay(400);
    finishBoot();
    return;
  }

  let progress = 0;

  for (const step of biosSteps) {
    if (step.type === "memory") {
      await runMemoryTest();
      progress = 40;
      continue;
    }

    const wait = step.delay ?? (step.slow ? 500 + Math.random() * 400 : 220 + Math.random() * 180);

    if (step.text) {
      addBiosLine(step.text, step);
      progress = Math.min(progress + (step.slow ? 8 : 4), 95);
      setProgress(progress);
    }

    await delay(wait);
  }

  setProgress(100);
  biosPrompt.hidden = false;

  await waitForContinue();
  finishBoot();
}

function waitForContinue() {
  return new Promise((resolve) => {
    const finish = () => {
      document.removeEventListener("keydown", onKey);
      biosScreen.removeEventListener("click", onClick);
      resolve();
    };

    const onKey = () => finish();
    const onClick = () => finish();

    document.addEventListener("keydown", onKey);
    biosScreen.addEventListener("click", onClick);

    setTimeout(finish, 3500);
  });
}

function finishBoot() {
  document.body.classList.remove("is-booting");
  document.body.classList.add("is-ready", "is-revealing");

  if (terminal) {
    terminal.removeAttribute("aria-hidden");
  }

  if (biosScreen) {
    biosScreen.classList.add("is-exiting");
    biosScreen.setAttribute("aria-hidden", "true");
    setTimeout(() => biosScreen.remove(), 700);
  }

  updateClock();
  setInterval(updateClock, 1000);

  revealProfileContent().then(async () => {
    document.body.classList.remove("is-revealing");
    initConsole();
    isConsoleBusy = true;
    consoleInput.disabled = true;
    await showWelcomeMessage();
    finishConsoleAction();
  });
}

function prepareRevealUnits() {
  revealUnits = [];

  const ascii = terminal?.querySelector(".ascii-art");
  if (ascii) {
    const lines = ascii.textContent.split("\n");
    ascii.textContent = "";

    lines.forEach((line) => {
      const row = document.createElement("span");
      row.className = "ascii-line reveal-unit";
      row.textContent = line;
      row.style.display = "block";
      ascii.appendChild(row);
      revealUnits.push({ el: row, kind: "plain", fast: true });
    });
  }

  if (bootEl) {
    revealUnits.push({ el: bootEl, boot: true });
  }

  terminal?.querySelectorAll(".block").forEach((block) => {
    if (block.id === "console") {
      revealUnits.push({ el: block, kind: "instant" });
      return;
    }

    if (block.classList.contains("command-gated")) return;

    const prompt = block.querySelector(".prompt-line");
    if (prompt) {
      revealUnits.push({ el: prompt, kind: "prompt" });
    }

    const output = block.querySelector(".output");
    if (output) {
      output.querySelectorAll(":scope > *").forEach((child) => {
        const kind = child.matches("li") ? "link" : "plain";
        revealUnits.push({ el: child, kind });
      });
    }

    block.querySelectorAll(".links-hint").forEach((hint) => {
      revealUnits.push({ el: hint, kind: "plain" });
    });
  });

  const footer = terminal?.querySelector(".terminal-footer");
  if (footer) {
    revealUnits.push({ el: footer, kind: "footer" });
  }

  revealUnits.forEach(({ el }) => el.classList.add("reveal-unit"));
}

function collectSectionRevealUnits(section) {
  const units = [];
  const prompt = section.querySelector(".prompt-line");

  if (prompt) {
    units.push({ el: prompt, kind: "prompt" });
  }

  const output = section.querySelector(".output");
  if (output) {
    output.querySelectorAll(":scope > *").forEach((child) => {
      units.push({ el: child, kind: child.matches("li") ? "link" : "plain" });
    });
  }

  units.forEach(({ el }) => el.classList.add("reveal-unit"));
  return units;
}

async function revealGatedSection(sectionId) {
  const section = document.getElementById(sectionId);
  if (!section) return;

  if (section.classList.contains("is-unlocked")) {
    section.scrollIntoView({ block: "start", behavior: "smooth" });
    scrollToLatestConsole(true);
    return;
  }

  section.hidden = false;
  section.classList.add("is-unlocked");

  const units = collectSectionRevealUnits(section);

  if (REDUCED_MOTION) {
    units.forEach(({ el }) => el.classList.add("is-visible"));
    section.scrollIntoView({ block: "start", behavior: "auto" });
    scrollToLatestConsole(true);
    return;
  }

  for (const unit of units) {
    await revealUnit(unit);
  }

  scrollToLatestConsole(true);
}

async function showWelcomeMessage() {
  if (!consoleHistory) return;

  const motd = document.createElement("div");
  motd.className = "console-motd";
  consoleHistory.appendChild(motd);
  scrollToLatestConsole(true);

  if (REDUCED_MOTION) {
    motd.textContent = WELCOME_MESSAGE;
    return;
  }

  await typeInto(motd, WELCOME_MESSAGE, CONSOLE_OUTPUT_CHAR_DELAY, { scroll: true });
}

async function typeInto(element, text, delayMs, options = {}) {
  const { scroll = false } = options;

  for (const char of text) {
    element.textContent += char;
    if (scroll) scrollToLatestConsole(true);
    await delay(delayMs);
  }

  if (scroll) scrollToLatestConsole(true);
}

async function typePlainElement(el, delayMs) {
  const text = el.textContent;
  el.textContent = "";
  el.classList.add("is-visible");
  await typeInto(el, text, delayMs);
}

async function typePromptLine(el, delayMs) {
  el.classList.add("is-visible");
  const command = el.querySelector(".command");

  if (!command) {
    await typePlainElement(el, delayMs);
    return;
  }

  const commandText = command.textContent;
  command.textContent = "";
  await typeInto(command, commandText, delayMs);
}

async function typeLinkItem(el, delayMs) {
  el.classList.add("is-visible");
  const link = el.querySelector("a");

  if (!link) {
    await typePlainElement(el, delayMs);
    return;
  }

  const linkText = link.textContent;
  link.textContent = "";
  await typeInto(link, linkText, delayMs);
}

async function typeFooter(footer, delayMs) {
  footer.classList.add("is-visible");
  const paragraph = footer.querySelector("p");
  const clock = footer.querySelector("#clock");

  if (!paragraph || !clock) {
    await typePlainElement(footer, delayMs);
    return;
  }

  const clockText = clock.textContent;
  const fullText = paragraph.textContent;
  const clockIndex = fullText.indexOf(clockText);
  const beforeText = clockIndex >= 0 ? fullText.slice(0, clockIndex) : fullText;
  const afterText = clockIndex >= 0 ? fullText.slice(clockIndex + clockText.length) : "";

  paragraph.textContent = "";

  const beforeSpan = document.createElement("span");
  const afterSpan = document.createElement("span");

  paragraph.append(beforeSpan, clock, afterSpan);

  await typeInto(beforeSpan, beforeText, delayMs);
  clock.textContent = clockText;
  await typeInto(afterSpan, afterText, delayMs);
}

async function revealBootStatus(el) {
  const messages = [
    "Checking if epstein is alive...",
    "Mounting /home/profile...",
    "Starting network stack...",
    "Profile system ready.",
  ];

  el.classList.add("is-visible");

  for (const message of messages) {
    el.textContent = "";
    await typeInto(el, message, REVEAL_BOOT_CHAR_DELAY);
    await delay(REVEAL_BOOT_PAUSE);
  }
}

async function revealUnit(unit) {
  const { el, boot, kind, fast } = unit;

  if (boot) {
    await revealBootStatus(el);
    return;
  }

  if (kind === "instant") {
    el.classList.add("is-visible");
    return;
  }

  el.scrollIntoView({ block: "nearest", behavior: "smooth" });
  const delayMs = fast ? REVEAL_CHAR_DELAY_FAST : REVEAL_CHAR_DELAY;

  if (kind === "prompt") {
    await typePromptLine(el, delayMs);
  } else if (kind === "link") {
    await typeLinkItem(el, delayMs);
  } else if (kind === "footer") {
    await typeFooter(el, delayMs);
  } else {
    await typePlainElement(el, delayMs);
  }
}

async function revealProfileContent() {
  prepareRevealUnits();

  if (REDUCED_MOTION) {
    for (const { el, boot } of revealUnits) {
      if (boot) {
        el.textContent = "Profile system ready.";
      }
      el.classList.add("is-visible");
    }
    return;
  }

  for (const unit of revealUnits) {
    await revealUnit(unit);
  }
}

function initConsole() {
  if (!consoleInput || !consoleHistory || !consoleMirror) return;

  consoleInput.disabled = false;

  consoleInput.addEventListener("input", () => {
    scheduleMirrorSync();
  });

  consoleInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleConsoleSubmit();
      return;
    }

    if (event.key === "l" && event.ctrlKey) {
      event.preventDefault();
      consoleHistory.innerHTML = "";
    }
  });

  consoleInput.addEventListener("focus", () => {
    consoleSection?.classList.add("is-focused");
  });

  consoleInput.addEventListener("blur", () => {
    consoleSection?.classList.remove("is-focused");
  });

  document.addEventListener("keydown", handleGlobalTyping);
  focusConsole();
}

async function syncConsoleMirror() {
  if (!consoleInput || !consoleMirror) return;

  while (consoleMirror.textContent !== consoleInput.value) {
    const target = consoleInput.value;
    const displayed = consoleMirror.textContent;

    if (displayed.length < target.length) {
      consoleMirror.textContent = displayed + target[displayed.length];
    } else {
      consoleMirror.textContent = displayed.slice(0, -1);
    }

    await delay(CONSOLE_INPUT_CHAR_DELAY);
    scrollToLatestConsole(true);
  }
}

function scheduleMirrorSync() {
  if (!mirrorSyncPromise) {
    mirrorSyncPromise = syncConsoleMirror().finally(() => {
      mirrorSyncPromise = null;
    });
  }

  return mirrorSyncPromise;
}

async function handleConsoleSubmit() {
  if (isConsoleBusy) return;

  await scheduleMirrorSync();

  const line = consoleInput.value;
  consoleInput.value = "";
  consoleMirror.textContent = "";

  await submitConsoleLine(line);
}

function shouldCaptureGlobalTyping() {
  if (document.body.classList.contains("is-booting")) return false;
  if (document.body.classList.contains("is-revealing")) return false;
  if (isConsoleBusy) return false;
  if (!consoleInput || consoleInput.disabled) return false;
  if (document.activeElement === consoleInput) return false;

  const active = document.activeElement;
  if (!active || active === document.body) return true;

  const tag = active.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return false;
  if (active.isContentEditable) return false;

  return true;
}

function handleGlobalTyping(event) {
  if (!shouldCaptureGlobalTyping()) return;

  if (event.metaKey || event.altKey) return;

  if (event.key === "Enter") {
    event.preventDefault();
    focusConsole();
    handleConsoleSubmit();
    return;
  }

  if (event.key === "Backspace") {
    event.preventDefault();
    focusConsole();
    consoleInput.value = consoleInput.value.slice(0, -1);
    scheduleMirrorSync();
    return;
  }

  if (event.key === "l" && event.ctrlKey) {
    event.preventDefault();
    consoleHistory.innerHTML = "";
    return;
  }

  if (event.ctrlKey) return;

  if (event.key.length === 1) {
    event.preventDefault();
    focusConsole();
    consoleInput.value += event.key;
    scheduleMirrorSync();
  }
}

function focusConsole() {
  if (document.body.classList.contains("is-booting")) return;
  if (document.body.classList.contains("is-revealing")) return;
  consoleInput?.focus();
}

async function submitConsoleLine(rawLine) {
  isConsoleBusy = true;
  consoleInput.disabled = true;

  const line = rawLine.trimEnd();
  const entry = createHistoryEntry();
  consoleHistory.appendChild(entry);
  scrollToLatestConsole(true);

  const commandEl = entry.querySelector(".command");
  await typeInto(commandEl, line, CONSOLE_OUTPUT_CHAR_DELAY, { scroll: true });

  if (!line.trim()) {
    finishConsoleAction();
    return;
  }

  const output = runCommand(line);

  if (output === null) {
    finishConsoleAction();
    return;
  }

  if (typeof output === "object" && output.clear) {
    consoleHistory.innerHTML = "";
    finishConsoleAction();
    return;
  }

  if (typeof output === "object" && output.reveal) {
    await revealGatedSection(output.reveal);
    finishConsoleAction();
    return;
  }

  if (typeof output === "object" && output.megadeath) {
    await runMegadeathEffect();
    return;
  }

  await typeHistoryOutput(entry, output);
  finishConsoleAction();
}

function finishConsoleAction() {
  isConsoleBusy = false;
  consoleInput.disabled = false;
  scrollToLatestConsole(true);
  focusConsole();
}

function createHistoryEntry() {
  const entry = document.createElement("div");
  entry.className = "console-entry";

  const promptLine = document.createElement("div");
  promptLine.className = "prompt-line";
  promptLine.innerHTML = `
    <span class="prompt">${PROMPT_USER}</span><span class="path">${PROMPT_PATH}</span>
    <span class="command"></span>
  `;

  entry.appendChild(promptLine);
  return entry;
}

async function typeHistoryOutput(entry, text, dim = false) {
  const output = document.createElement("div");
  output.className = "console-output";
  if (dim) output.classList.add("dim");
  entry.appendChild(output);
  scrollToLatestConsole(true);
  await typeInto(output, text, CONSOLE_OUTPUT_CHAR_DELAY, { scroll: true });
  scrollToLatestConsole(true);
}

function runCommand(line) {
  const trimmed = line.trim();
  const [name, ...args] = trimmed.split(/\s+/);
  const command = name.toLowerCase();

  if (command in commands) {
    return commands[command](...args);
  }

  return null;
}

function scrollToLatestConsole(instant = false) {
  const behavior = instant ? "auto" : "smooth";
  const target =
    consoleSection?.querySelector(".console-input-line") ||
    consoleHistory?.lastElementChild ||
    consoleSection;

  target?.scrollIntoView({ block: "end", behavior });
  window.scrollTo({ top: document.documentElement.scrollHeight, behavior });
}

function randomGlitchString(length) {
  return Array.from(
    { length },
    () => GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)],
  ).join("");
}

function collectTextNodes(root) {
  const nodes = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.textContent.trim()) return NodeFilter.FILTER_REJECT;
      if (node.parentElement?.closest("#connection-lost")) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  while (walker.nextNode()) {
    const node = walker.currentNode;
    nodes.push({ node, original: node.textContent });
  }

  return nodes;
}

async function runMegadeathEffect() {
  isConsoleBusy = true;
  consoleInput.disabled = true;
  document.body.classList.add("megadeath-active");

  if (REDUCED_MOTION) {
    document.body.classList.add("megadeath-blackout");
    showConnectionLost();
    return;
  }

  const textNodes = collectTextNodes(terminal ?? document.body);
  const glitchDuration = 2400;
  const glitchInterval = 35;
  const started = Date.now();

  await new Promise((resolve) => {
    const timer = setInterval(() => {
      textNodes.forEach(({ node, original }) => {
        node.textContent = randomGlitchString(original.length);
      });

      if (Date.now() - started >= glitchDuration) {
        clearInterval(timer);
        resolve();
      }
    }, glitchInterval);
  });

  document.body.classList.remove("megadeath-active");
  document.body.classList.add("megadeath-blackout");

  await delay(400);
  showConnectionLost();
}

function showConnectionLost() {
  let overlay = document.getElementById("connection-lost");

  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "connection-lost";
    overlay.className = "connection-lost";
    overlay.innerHTML = '<p class="connection-lost-text">CONNECTION LOST</p>';
    document.body.appendChild(overlay);
  }

  overlay.classList.add("is-visible");
  overlay.setAttribute("aria-live", "assertive");
}

function updateClock() {
  if (!clockEl) return;
  const now = new Date();
  clockEl.textContent = now.toLocaleTimeString("en-US", { hour12: false });
}

runBiosSequence();
