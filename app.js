const STORAGE_THEME = "lumen-theme";
const STORAGE_TILES = "lumen-tiles";
const STORAGE_GALLERY = "lumen-gallery";
const STORAGE_ENERGY = "lumen-energy";
const STORAGE_ACTIVITY = "lumen-activity";
const STORAGE_VIEW = "lumen-view";
const ENERGY_MAX = 100;
const ENERGY_MID = 10;
const ENERGY_HIGH = 50;
const ACTIVITY_LIMIT = 40;

const VIEWS = ["home", "board", "gallery", "activity", "settings"];

const galleryItems = [
  {
    src: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
    alt: "Sunlit open office with wood desks",
    caption: "Morning light across an open desk"
  },
  {
    src: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=1200&q=80",
    alt: "Laptop on a wooden table near a window",
    caption: "Focus hour by the window"
  },
  {
    src: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80",
    alt: "Team collaborating around a table",
    caption: "Shared energy in the room"
  },
  {
    src: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=80",
    alt: "Modern lounge seating with plants",
    caption: "Soft corners for deep work"
  }
];

const state = {
  view: "home",
  energy: 0,
  tiles: [],
  selectedTileId: null,
  galleryIndex: 0,
  isDark: false,
  isMenuOpen: false,
  activity: [],
  lastKey: "",
  lastAction: "Page ready",
  toastTimer: null,
  pulseTimer: null
};

const body = document.querySelector(".js-body");
const statusLine = document.querySelector(".js-status-line");
const menuToggle = document.querySelector(".js-menu-toggle");
const mobileMenu = document.querySelector(".js-mobile-menu");
const menuBackdrop = document.querySelector(".js-menu-backdrop");
const themeToggle = document.querySelector(".js-theme-toggle");
const themeLabel = document.querySelector(".js-theme-label");
const navButtons = document.querySelectorAll(".nav-btn");
const mobileButtons = document.querySelectorAll(".mobile-menu__btn");
const viewHome = document.querySelector(".js-view-home");
const viewBoard = document.querySelector(".js-view-board");
const viewGallery = document.querySelector(".js-view-gallery");
const viewActivity = document.querySelector(".js-view-activity");
const viewSettings = document.querySelector(".js-view-settings");
const goBoardBtn = document.querySelector(".js-go-board");
const pulseBtn = document.querySelector(".js-pulse-btn");
const settingsPulseBtn = document.querySelector(".js-settings-pulse");
const settingsThemeBtn = document.querySelector(".js-settings-theme");
const clearStorageBtn = document.querySelector(".js-clear-storage");
const settingsThemeNote = document.querySelector(".js-settings-theme-note");
const storageNote = document.querySelector(".js-storage-note");
const energyValue = document.querySelector(".js-energy-value");
const energyFill = document.querySelector(".js-energy-fill");
const energyMeter = document.querySelector(".js-energy-meter");
const energyBar = document.querySelector(".js-energy-bar");
const energyLevel = document.querySelector(".js-energy-level");
const energyBand = document.querySelector(".js-energy-band");
const statTiles = document.querySelector(".js-stat-tiles");
const statPinned = document.querySelector(".js-stat-pinned");
const statGallery = document.querySelector(".js-stat-gallery");
const statTheme = document.querySelector(".js-stat-theme");
const tileGrid = document.querySelector(".js-tile-grid");
const emptyState = document.querySelector(".js-empty-state");
const composer = document.querySelector(".js-composer");
const tileInput = document.querySelector(".js-tile-input");
const tilePriority = document.querySelector(".js-tile-priority");
const focusHint = document.querySelector(".js-focus-hint");
const clearInputBtn = document.querySelector(".js-clear-input");
const removeTileBtn = document.querySelector(".js-remove-tile");
const resetBoardBtn = document.querySelector(".js-reset-board");
const liveFeedback = document.querySelector(".js-live-feedback");
const gallery = document.querySelector(".js-gallery");
const galleryImage = document.querySelector(".js-gallery-image");
const galleryCaption = document.querySelector(".js-gallery-caption");
const galleryIndexEl = document.querySelector(".js-gallery-index");
const galleryPrev = document.querySelector(".js-gallery-prev");
const galleryNext = document.querySelector(".js-gallery-next");
const galleryThumbs = document.querySelector(".js-gallery-thumbs");
const activityList = document.querySelector(".js-activity-list");
const activityEmpty = document.querySelector(".js-activity-empty");
const activityCount = document.querySelector(".js-activity-count");
const clearActivityBtn = document.querySelector(".js-clear-activity");
const activeViewEl = document.querySelector(".js-active-view");
const viewportSize = document.querySelector(".js-viewport-size");
const lastKeyEl = document.querySelector(".js-last-key");
const lastActionEl = document.querySelector(".js-last-action");
const pinnedCount = document.querySelector(".js-pinned-count");
const footerYear = document.querySelector(".js-footer-year");
const toast = document.querySelector(".js-toast");

const viewMap = {
  home: viewHome,
  board: viewBoard,
  gallery: viewGallery,
  activity: viewActivity,
  settings: viewSettings
};

function createId(prefix) {
  return prefix + "-" + String(Date.now()) + "-" + String(Math.floor(Math.random() * 10000));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");

  if (state.toastTimer !== null) {
    window.clearTimeout(state.toastTimer);
  }

  state.toastTimer = window.setTimeout(function hideToast() {
    toast.classList.remove("is-visible");
    state.toastTimer = null;
  }, 2200);
}

function setFeedback(message, tone) {
  liveFeedback.textContent = message;
  liveFeedback.classList.remove("is-success", "is-error");

  if (tone === "success") {
    liveFeedback.classList.add("is-success");
  }

  if (tone === "error") {
    liveFeedback.classList.add("is-error");
  }
}

function setLastAction(message) {
  state.lastAction = message;
  lastActionEl.textContent = message;
}

function logAction(message) {
  setLastAction(message);
  pushActivity(message);
}

function pushActivity(message) {
  state.activity.unshift({
    id: createId("act"),
    text: message,
    time: new Date().toLocaleTimeString(),
    pinned: false
  });

  if (state.activity.length > ACTIVITY_LIMIT) {
    state.activity.length = ACTIVITY_LIMIT;
  }

  persistActivity();
  renderActivity();
}

function clampEnergy(value) {
  if (value < 0) {
    return 0;
  }

  if (value > ENERGY_MAX) {
    return ENERGY_MAX;
  }

  return value;
}

function getEnergyBand(value) {
  if (value < ENERGY_MID) {
    return "low";
  }

  if (value < ENERGY_HIGH) {
    return "mid";
  }

  return "high";
}

function getEnergyLabel(band) {
  if (band === "low") {
    return "Warming up";
  }

  if (band === "mid") {
    return "In flow";
  }

  return "Fully charged";
}

function renderEnergy() {
  const percent = Math.round((state.energy / ENERGY_MAX) * 100);
  const band = getEnergyBand(state.energy);

  energyValue.textContent = String(state.energy);
  energyFill.style.width = percent + "%";
  energyBar.setAttribute("aria-valuenow", String(state.energy));
  energyLevel.textContent = getEnergyLabel(band);
  energyBand.textContent = band.charAt(0).toUpperCase() + band.slice(1);

  energyMeter.classList.toggle("is-active", state.energy > 0);
  energyMeter.classList.toggle("is-low", band === "low");
  energyMeter.classList.toggle("is-mid", band === "mid");
  energyMeter.classList.toggle("is-high", band === "high");
}

function persistEnergy() {
  window.localStorage.setItem(STORAGE_ENERGY, String(state.energy));
}

function loadEnergy() {
  const parsed = Number(window.localStorage.getItem(STORAGE_ENERGY));

  if (Number.isFinite(parsed)) {
    state.energy = clampEnergy(parsed);
  }
}

function evaluateEnergyThreshold(previous, next) {
  if (previous < ENERGY_MID && next >= ENERGY_MID) {
    showToast("Flow unlocked at 10 energy");
  }

  if (previous < ENERGY_HIGH && next >= ENERGY_HIGH) {
    showToast("High energy unlocked at 50");
  }
}

function bumpEnergy(amount) {
  const previous = state.energy;
  state.energy = clampEnergy(state.energy + amount);
  evaluateEnergyThreshold(previous, state.energy);
  persistEnergy();
  renderEnergy();
}

function applyTheme(isDark) {
  state.isDark = isDark;
  body.classList.toggle("is-dark", isDark);
  themeToggle.setAttribute("aria-pressed", isDark ? "true" : "false");
  themeLabel.textContent = isDark ? "Dark" : "Light";
  settingsThemeNote.textContent = "Current theme: " + (isDark ? "Dark" : "Light");
  statTheme.textContent = isDark ? "Dark" : "Light";
  statusLine.textContent = isDark ? "Dark mode on" : "Desk ready";
}

function persistTheme() {
  window.localStorage.setItem(STORAGE_THEME, state.isDark ? "dark" : "light");
}

function loadTheme() {
  applyTheme(window.localStorage.getItem(STORAGE_THEME) === "dark");
}

function processThemeToggle() {
  applyTheme(!state.isDark);
  persistTheme();
  logAction(state.isDark ? "Theme switched to dark" : "Theme switched to light");
  showToast(state.isDark ? "Dark mode saved" : "Light mode saved");
  bumpEnergy(4);
}

function renderMenu() {
  mobileMenu.classList.toggle("is-open", state.isMenuOpen);
  menuToggle.classList.toggle("is-open", state.isMenuOpen);
  menuBackdrop.classList.toggle("is-visible", state.isMenuOpen);
  menuBackdrop.hidden = !state.isMenuOpen;
  menuToggle.setAttribute("aria-expanded", state.isMenuOpen ? "true" : "false");
  menuToggle.setAttribute("aria-label", state.isMenuOpen ? "Close menu" : "Open menu");
}

function openMenu() {
  state.isMenuOpen = true;
  renderMenu();
  logAction("Menu opened");
}

function closeMenu() {
  if (!state.isMenuOpen) {
    return;
  }

  state.isMenuOpen = false;
  renderMenu();
  logAction("Menu closed");
}

function processMenuToggle() {
  if (state.isMenuOpen) {
    closeMenu();
    return;
  }

  openMenu();
  bumpEnergy(2);
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function renderViewChrome() {
  for (let i = 0; i < navButtons.length; i += 1) {
    const btn = navButtons[i];
    const isActive = btn.getAttribute("data-view") === state.view;
    btn.classList.toggle("is-active", isActive);
  }

  for (let i = 0; i < mobileButtons.length; i += 1) {
    const btn = mobileButtons[i];
    const isActive = btn.getAttribute("data-view") === state.view;
    btn.classList.toggle("is-active", isActive);
  }

  activeViewEl.textContent = capitalize(state.view);
}

function renderViews() {
  for (let i = 0; i < VIEWS.length; i += 1) {
    const name = VIEWS[i];
    const node = viewMap[name];
    const isActive = name === state.view;
    node.classList.toggle("is-active", isActive);
    node.hidden = !isActive;
  }

  renderViewChrome();
}

function persistView() {
  window.localStorage.setItem(STORAGE_VIEW, state.view);
}

function loadView() {
  const saved = window.localStorage.getItem(STORAGE_VIEW);

  if (VIEWS.indexOf(saved) !== -1) {
    state.view = saved;
  }
}

function processViewChange(viewName) {
  if (VIEWS.indexOf(viewName) === -1 || viewName === state.view) {
    closeMenu();
    return;
  }

  state.view = viewName;
  persistView();
  renderViews();
  closeMenu();
  logAction("Opened " + capitalize(viewName) + " view");
  bumpEnergy(2);

  if (viewName === "board") {
    tileInput.focus();
  }

  if (viewName === "gallery") {
    gallery.focus();
  }
}

function handleNavClick(event) {
  const target = event.currentTarget;
  processViewChange(target.getAttribute("data-view"));
}

function countPinnedTiles() {
  let total = 0;

  for (let i = 0; i < state.tiles.length; i += 1) {
    if (state.tiles[i].pinned) {
      total += 1;
    }
  }

  return total;
}

function renderStats() {
  const pinned = countPinnedTiles();
  statTiles.textContent = String(state.tiles.length);
  statPinned.textContent = String(pinned);
  pinnedCount.textContent = String(pinned);
  statGallery.textContent = String(state.galleryIndex + 1) + " / " + String(galleryItems.length);
}

function persistTiles() {
  window.localStorage.setItem(STORAGE_TILES, JSON.stringify(state.tiles));
}

function loadTiles() {
  const saved = window.localStorage.getItem(STORAGE_TILES);

  if (!saved) {
    state.tiles = [
      { id: createId("tile"), label: "Kickoff sketch", priority: "normal", pinned: false },
      { id: createId("tile"), label: "Color pass", priority: "high", pinned: true }
    ];
    persistTiles();
    return;
  }

  try {
    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      throw new Error("Invalid tiles payload");
    }

    state.tiles = parsed.map(function mapTile(item) {
      return {
        id: typeof item.id === "string" ? item.id : createId("tile"),
        label: typeof item.label === "string" ? item.label : "Untitled",
        priority: item.priority === "high" || item.priority === "low" ? item.priority : "normal",
        pinned: Boolean(item.pinned)
      };
    });
  } catch (error) {
    state.tiles = [];
    window.localStorage.removeItem(STORAGE_TILES);
    setFeedback("Board data recovered after a storage error.", "error");
    logAction("Recovered from corrupt tile data");
  }
}

function clearTileGrid() {
  while (tileGrid.firstChild) {
    tileGrid.removeChild(tileGrid.firstChild);
  }
}

function findTileIndex(id) {
  for (let i = 0; i < state.tiles.length; i += 1) {
    if (state.tiles[i].id === id) {
      return i;
    }
  }

  return -1;
}

function selectTile(id) {
  state.selectedTileId = id;
  renderTiles();
  logAction("Selected a board tile");
  bumpEnergy(3);
}

function togglePin(id) {
  const index = findTileIndex(id);

  if (index === -1) {
    return;
  }

  state.tiles[index].pinned = !state.tiles[index].pinned;
  persistTiles();
  renderTiles();
  logAction(state.tiles[index].pinned ? "Pinned a tile" : "Unpinned a tile");
  showToast(state.tiles[index].pinned ? "Tile pinned" : "Tile unpinned");
  bumpEnergy(5);
}

function createTileElement(tile) {
  const item = document.createElement("li");
  item.className = "tile js-tile";
  item.dataset.id = tile.id;
  item.setAttribute("role", "button");
  item.setAttribute("tabindex", "0");
  item.setAttribute("aria-pressed", tile.id === state.selectedTileId ? "true" : "false");

  item.classList.toggle("is-selected", tile.id === state.selectedTileId);
  item.classList.toggle("is-pinned", tile.pinned);
  item.classList.toggle("is-high", tile.priority === "high");
  item.classList.toggle("is-low", tile.priority === "low");

  const label = document.createElement("p");
  label.className = "tile__label";
  label.textContent = tile.label;

  const meta = document.createElement("p");
  meta.className = "tile__meta";
  meta.textContent = (tile.pinned ? "Pinned · " : "") + capitalize(tile.priority) + " · dblclick to pin";

  item.appendChild(label);
  item.appendChild(meta);

  item.addEventListener("click", function onTileClick() {
    selectTile(tile.id);
  });

  item.addEventListener("dblclick", function onTileDblClick() {
    togglePin(tile.id);
  });

  item.addEventListener("mouseenter", function onTileEnter() {
    item.classList.add("is-hovered");
    setLastAction("Hovering “" + tile.label + "”");
  });

  item.addEventListener("mouseleave", function onTileLeave() {
    item.classList.remove("is-hovered");
  });

  item.addEventListener("keydown", function onTileKey(event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectTile(tile.id);
    }

    if (event.key === "p" || event.key === "P") {
      togglePin(tile.id);
    }

    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      selectTile(tile.id);
      processRemoveTile();
    }
  });

  return item;
}

function renderTiles() {
  clearTileGrid();

  for (let i = 0; i < state.tiles.length; i += 1) {
    tileGrid.appendChild(createTileElement(state.tiles[i]));
  }

  emptyState.classList.toggle("is-visible", state.tiles.length === 0);
  removeTileBtn.disabled = state.selectedTileId === null;
  renderStats();
}

function normalizeLabel(value) {
  return value.trim().replace(/\s+/g, " ");
}

function addTile(label, priority) {
  const clean = normalizeLabel(label);

  if (!clean) {
    tileInput.classList.add("is-invalid");
    setFeedback("Enter a label before adding a tile.", "error");
    return false;
  }

  tileInput.classList.remove("is-invalid");

  state.tiles.unshift({
    id: createId("tile"),
    label: clean,
    priority: priority,
    pinned: false
  });

  persistTiles();
  renderTiles();
  setFeedback("Added “" + clean + "” to the board.", "success");
  logAction("Added a new tile");
  showToast("Tile added");
  bumpEnergy(6);
  return true;
}

function processComposerSubmit(event) {
  event.preventDefault();
  const added = addTile(tileInput.value, tilePriority.value);

  if (added) {
    tileInput.value = "";
    tilePriority.value = "normal";
    tileInput.focus();
  }
}

function processClearInput() {
  tileInput.value = "";
  tilePriority.value = "normal";
  tileInput.classList.remove("is-invalid");
  setFeedback("Input cleared.", "success");
  logAction("Composer cleared");
  tileInput.focus();
}

function processInputFocus() {
  focusHint.textContent = "Field focused — press Enter to add";
  focusHint.classList.add("is-focused");
  setLastAction("Composer focused");
}

function processInputBlur() {
  focusHint.textContent = "Field idle";
  focusHint.classList.remove("is-focused");
  setLastAction("Composer blurred");
}

function processInputChange() {
  tileInput.classList.remove("is-invalid");
}

function processRemoveTile() {
  if (state.selectedTileId === null) {
    setFeedback("Select a tile before removing it.", "error");
    return;
  }

  const index = findTileIndex(state.selectedTileId);

  if (index === -1) {
    state.selectedTileId = null;
    renderTiles();
    return;
  }

  const removedLabel = state.tiles[index].label;
  state.tiles.splice(index, 1);
  state.selectedTileId = null;
  persistTiles();
  renderTiles();
  setFeedback("Removed “" + removedLabel + "”.", "success");
  logAction("Removed a tile");
  showToast("Tile removed");
  bumpEnergy(3);
}

function processResetBoard() {
  state.tiles = [];
  state.selectedTileId = null;
  persistTiles();
  renderTiles();
  setFeedback("Board cleared.", "success");
  logAction("Board reset");
  showToast("Board reset");
}

function pulseDesk() {
  body.classList.add("is-pulsing");
  bumpEnergy(8);
  logAction("Desk pulsed");
  showToast("Desk pulse sent");

  if (state.pulseTimer !== null) {
    window.clearTimeout(state.pulseTimer);
  }

  state.pulseTimer = window.setTimeout(function endPulse() {
    body.classList.remove("is-pulsing");
    state.pulseTimer = null;
  }, 700);
}

function persistGallery() {
  window.localStorage.setItem(STORAGE_GALLERY, String(state.galleryIndex));
}

function loadGallery() {
  const saved = Number(window.localStorage.getItem(STORAGE_GALLERY));

  if (Number.isInteger(saved) && saved >= 0 && saved < galleryItems.length) {
    state.galleryIndex = saved;
  }
}

function clearThumbs() {
  while (galleryThumbs.firstChild) {
    galleryThumbs.removeChild(galleryThumbs.firstChild);
  }
}

function renderThumbs() {
  clearThumbs();

  for (let i = 0; i < galleryItems.length; i += 1) {
    const item = galleryItems[i];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "thumb js-gallery-thumb";
    btn.setAttribute("aria-label", "Show " + item.caption);
    btn.classList.toggle("is-active", i === state.galleryIndex);

    const img = document.createElement("img");
    img.src = item.src;
    img.alt = item.alt;
    img.width = 160;
    img.height = 64;

    btn.appendChild(img);

    btn.addEventListener("click", function onThumbClick() {
      processGalleryJump(i);
    });

    btn.addEventListener("mouseenter", function onThumbHover() {
      setLastAction("Hovering gallery thumb " + String(i + 1));
    });

    galleryThumbs.appendChild(btn);
  }
}

function renderGallery() {
  const item = galleryItems[state.galleryIndex];
  galleryImage.src = item.src;
  galleryImage.alt = item.alt;
  galleryCaption.textContent = item.caption;
  galleryIndexEl.textContent = String(state.galleryIndex + 1) + " / " + String(galleryItems.length);
  renderThumbs();
  renderStats();
}

function shiftGallery(step) {
  gallery.classList.add("is-switching");

  let next = state.galleryIndex + step;

  if (next < 0) {
    next = galleryItems.length - 1;
  }

  if (next >= galleryItems.length) {
    next = 0;
  }

  state.galleryIndex = next;
  persistGallery();
  renderGallery();
  logAction(step > 0 ? "Gallery moved forward" : "Gallery moved back");
  bumpEnergy(2);

  window.setTimeout(function endSwitch() {
    gallery.classList.remove("is-switching");
  }, 280);
}

function processGalleryJump(index) {
  if (index === state.galleryIndex) {
    return;
  }

  gallery.classList.add("is-switching");
  state.galleryIndex = index;
  persistGallery();
  renderGallery();
  logAction("Jumped to gallery frame " + String(index + 1));
  bumpEnergy(2);

  window.setTimeout(function endSwitch() {
    gallery.classList.remove("is-switching");
  }, 280);
}

function processGalleryPrev() {
  shiftGallery(-1);
}

function processGalleryNext() {
  shiftGallery(1);
}

function persistActivity() {
  window.localStorage.setItem(STORAGE_ACTIVITY, JSON.stringify(state.activity));
}

function loadActivity() {
  const saved = window.localStorage.getItem(STORAGE_ACTIVITY);

  if (!saved) {
    state.activity = [];
    return;
  }

  try {
    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      throw new Error("Invalid activity payload");
    }

    state.activity = parsed.map(function mapActivity(item) {
      return {
        id: typeof item.id === "string" ? item.id : createId("act"),
        text: typeof item.text === "string" ? item.text : "Event",
        time: typeof item.time === "string" ? item.time : "",
        pinned: Boolean(item.pinned)
      };
    });
  } catch (error) {
    state.activity = [];
    window.localStorage.removeItem(STORAGE_ACTIVITY);
  }
}

function clearActivityList() {
  while (activityList.firstChild) {
    activityList.removeChild(activityList.firstChild);
  }
}

function toggleActivityPin(id) {
  for (let i = 0; i < state.activity.length; i += 1) {
    if (state.activity[i].id === id) {
      state.activity[i].pinned = !state.activity[i].pinned;
      persistActivity();
      renderActivity();
      logAction(state.activity[i].pinned ? "Pinned activity entry" : "Unpinned activity entry");
      return;
    }
  }
}

function createActivityElement(entry) {
  const item = document.createElement("li");
  item.className = "activity-item js-activity-item";
  item.classList.toggle("is-pinned", entry.pinned);

  const text = document.createElement("p");
  text.className = "activity-item__text";
  text.textContent = entry.text;

  const meta = document.createElement("p");
  meta.className = "activity-item__meta";
  meta.textContent = entry.time + (entry.pinned ? " · pinned" : " · double-click to pin");

  item.appendChild(text);
  item.appendChild(meta);

  item.addEventListener("dblclick", function onActivityDblClick() {
    toggleActivityPin(entry.id);
  });

  item.addEventListener("mouseenter", function onActivityEnter() {
    item.classList.add("is-hovered");
  });

  item.addEventListener("mouseleave", function onActivityLeave() {
    item.classList.remove("is-hovered");
  });

  return item;
}

function renderActivity() {
  clearActivityList();

  for (let i = 0; i < state.activity.length; i += 1) {
    activityList.appendChild(createActivityElement(state.activity[i]));
  }

  activityCount.textContent = String(state.activity.length);
  activityEmpty.classList.toggle("is-visible", state.activity.length === 0);
}

function processClearActivity() {
  state.activity = [];
  persistActivity();
  renderActivity();
  setLastAction("Activity log cleared");
  showToast("Activity cleared");
  bumpEnergy(2);
}

function updateViewport() {
  viewportSize.textContent = String(window.innerWidth) + " × " + String(window.innerHeight);
}

function processResize() {
  updateViewport();
  setLastAction("Viewport resized");
}

function processRuntimeError(event) {
  setFeedback("A runtime error was caught safely.", "error");
  logAction("Error handled");
  showToast("Error caught: " + String(event.message || "unknown"));
}

function processClearStorage() {
  window.localStorage.removeItem(STORAGE_TILES);
  window.localStorage.removeItem(STORAGE_GALLERY);
  window.localStorage.removeItem(STORAGE_ENERGY);
  window.localStorage.removeItem(STORAGE_ACTIVITY);
  window.localStorage.removeItem(STORAGE_VIEW);

  state.tiles = [];
  state.selectedTileId = null;
  state.galleryIndex = 0;
  state.energy = 0;
  state.activity = [];
  state.view = "home";

  persistTiles();
  persistGallery();
  persistEnergy();
  persistActivity();
  persistView();

  renderTiles();
  renderGallery();
  renderEnergy();
  renderActivity();
  renderViews();

  storageNote.textContent = "Saved data cleared";
  logAction("Cleared saved data");
  showToast("Storage cleared");
}

function updateFooterYear() {
  footerYear.textContent = "Lumen Desk · " + String(new Date().getFullYear());
}

function processGlobalKeydown(event) {
  const tag = event.target instanceof HTMLElement ? event.target.tagName.toLowerCase() : "";
  const typing = tag === "input" || tag === "textarea" || tag === "select";

  state.lastKey = event.key;
  lastKeyEl.textContent = event.key;

  if (event.key === "Escape" && state.isMenuOpen) {
    event.preventDefault();
    closeMenu();
    return;
  }

  if (!typing && event.key >= "1" && event.key <= "5") {
    event.preventDefault();
    processViewChange(VIEWS[Number(event.key) - 1]);
    return;
  }

  if (!typing && (event.key === "n" || event.key === "N")) {
    event.preventDefault();
    processViewChange("board");
    tileInput.focus();
    return;
  }

  if (!typing && (event.key === "t" || event.key === "T")) {
    event.preventDefault();
    processThemeToggle();
    return;
  }

  if (!typing && (event.key === "m" || event.key === "M")) {
    event.preventDefault();
    processMenuToggle();
    return;
  }

  if (document.activeElement === gallery || gallery.contains(document.activeElement)) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      shiftGallery(1);
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      shiftGallery(-1);
    }
  }
}

function bindEvents() {
  menuToggle.addEventListener("click", processMenuToggle);
  menuBackdrop.addEventListener("click", closeMenu);
  themeToggle.addEventListener("click", processThemeToggle);
  settingsThemeBtn.addEventListener("click", processThemeToggle);
  pulseBtn.addEventListener("click", pulseDesk);
  settingsPulseBtn.addEventListener("click", pulseDesk);
  goBoardBtn.addEventListener("click", function goBoard() {
    processViewChange("board");
  });
  clearStorageBtn.addEventListener("click", processClearStorage);
  composer.addEventListener("submit", processComposerSubmit);
  clearInputBtn.addEventListener("click", processClearInput);
  tileInput.addEventListener("focus", processInputFocus);
  tileInput.addEventListener("blur", processInputBlur);
  tileInput.addEventListener("input", processInputChange);
  removeTileBtn.addEventListener("click", processRemoveTile);
  resetBoardBtn.addEventListener("click", processResetBoard);
  galleryPrev.addEventListener("click", processGalleryPrev);
  galleryNext.addEventListener("click", processGalleryNext);
  clearActivityBtn.addEventListener("click", processClearActivity);
  document.addEventListener("keydown", processGlobalKeydown);
  window.addEventListener("resize", processResize);
  window.addEventListener("error", processRuntimeError);

  for (let i = 0; i < navButtons.length; i += 1) {
    navButtons[i].addEventListener("click", handleNavClick);
  }

  for (let i = 0; i < mobileButtons.length; i += 1) {
    mobileButtons[i].addEventListener("click", handleNavClick);
  }
}

function boot() {
  loadTheme();
  loadTiles();
  loadGallery();
  loadEnergy();
  loadActivity();
  loadView();
  renderMenu();
  renderViews();
  renderTiles();
  renderEnergy();
  renderGallery();
  renderActivity();
  updateViewport();
  updateFooterYear();
  bindEvents();
  logAction("Page loaded");
  showToast("Lumen Desk is live");
}

document.addEventListener("DOMContentLoaded", boot);
