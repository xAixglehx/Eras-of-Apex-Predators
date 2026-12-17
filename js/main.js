// Load predator data from local JSON when the page finishes loading
document.addEventListener("DOMContentLoaded", function () {
  loadPredatorData();
  setupFilterButtons();
});

// Fetch the local JSON file and render the page
async function loadPredatorData() {
  const statusBox = document.getElementById("status-message");

  try {
    const response = await fetch("data/predators.json");
    if (!response.ok) {
      throw new Error("Could not load data/predators.json");
    }

    const data = await response.json();

    // Update header text from JSON
    document.getElementById("site-title").textContent = data.siteTitle;
    document.getElementById("site-subtitle").textContent = data.siteSubtitle;

    renderPredatorSections(data.predators);
    renderComparisonTable(data.predators);
  } catch (error) {
    statusBox.hidden = false;
    statusBox.textContent =
      "Unable to load local JSON or 3D models. If you opened index.html directly, run it through a local server (such as VS Code Live Server) so fetch() is allowed.";
    console.error(error);
  }
}

// Create one era-themed exhibit section per predator from the JSON array
function renderPredatorSections(predators) {
  const container = document.getElementById("predator-sections");
  container.innerHTML = "";

  predators.forEach(function (predator) {
    const section = document.createElement("section");
    section.className = "predator-card era-exhibit";
    section.id = predator.id;
    section.dataset.group = predator.filterGroup;
    section.dataset.era = predator.filterGroup;

    // Build stats HTML
    const statsHtml = Object.entries(predator.stats)
      .map(function ([label, value]) {
        return `
          <div class="stat-row">
            <span class="stat-label">${label}</span>
            <span class="stat-value">${value}</span>
          </div>
        `;
      })
      .join("");

    // Build camera angle preset buttons HTML
    const cameraButtonsHtml = predator.cameraViews
      .map(function (view, index) {
        const activeClass = index === 0 ? "active" : "";
        return `<button class="control-btn camera-preset-btn ${activeClass}" data-orbit="${view.orbit}">${view.label} View</button>`;
      })
      .join("");

    section.innerHTML = `
      <header class="exhibit-header">
        <div class="exhibit-title-group">
          <p class="era-tag ${predator.isBonus ? "bonus" : ""}">
            ${predator.era} &bull; ${predator.role}
          </p>
          <h2>${predator.name}</h2>
          <p class="scientific-name">${predator.scientificName}</p>
        </div>
        <p class="time-span">${predator.timeSpan}</p>
      </header>

      <!-- Paired visual showcase: illustration beside interactive 3D model -->
      <div class="specimen-stage">
        <figure class="specimen-plate">
          <div class="plate-frame">
            <img
              src="${predator.illustrationPath}"
              alt="${predator.illustrationAlt}"
              style="object-position: ${predator.illustrationPosition || "center center"}"
              loading="lazy">
          </div>
          <figcaption class="plate-caption">${predator.plateLabel}</figcaption>
        </figure>

        <div class="model-stage">
          <div class="viewer-box">
            <img
              class="viewer-backdrop"
              src="${predator.habitatImagePath}"
              alt=""
              aria-hidden="true"
              loading="lazy">
            <div class="viewer-scrim" aria-hidden="true"></div>
            <model-viewer
              src="${predator.modelPath}"
              alt="3D model of ${predator.name}"
              camera-controls
              auto-rotate
              shadow-intensity="0.9"
              exposure="1.08"
              camera-orbit="${predator.cameraViews[0].orbit}">
            </model-viewer>
            <div class="model-fallback" hidden>
              <strong>3D Model Placeholder</strong>
              <p>Place <code>${predator.modelPath}</code> in your project folder to view this model.</p>
            </div>
          </div>

          <div class="viewer-footer">
            <div class="viewer-controls">
              <button class="control-btn toggle-rotate-btn active">Pause Rotate</button>
              ${cameraButtonsHtml}
            </div>
            <p class="viewer-hint">Drag to rotate &bull; Scroll to zoom</p>
          </div>
        </div>
      </div>

      <!-- Field guide details below the specimen showcase -->
      <div class="exhibit-details">
        <div class="tab-buttons" role="tablist" aria-label="${predator.name} details">
          <button class="tab-btn active" data-tab="overview">Overview</button>
          <button class="tab-btn" data-tab="stats">Anatomy &amp; Stats</button>
          <button class="tab-btn" data-tab="facts">Field Notes</button>
        </div>

        <div class="tab-panel active" data-panel="overview">
          <div class="overview-layout">
            <p class="summary-text">${predator.summary}</p>
            <div class="habitat-context">
              <h3 class="context-title">${predator.habitatDetails.title}</h3>
              <dl class="context-list">
                <div class="context-item">
                  <dt>Habitat</dt>
                  <dd>${predator.habitatDetails.habitat}</dd>
                </div>
                <div class="context-item">
                  <dt>Fossil Sites</dt>
                  <dd>${predator.habitatDetails.fossilSites}</dd>
                </div>
                <div class="context-item">
                  <dt>Primary Prey</dt>
                  <dd>${predator.habitatDetails.primaryPrey}</dd>
                </div>
                <div class="context-item">
                  <dt>Size Context</dt>
                  <dd>${predator.habitatDetails.sizeComparison}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        <div class="tab-panel" data-panel="stats">
          <div class="stats-list">
            ${statsHtml}
          </div>
        </div>

        <div class="tab-panel" data-panel="facts">
          <div class="fact-callout">
            <div class="fact-meta">
              <span class="fact-counter">Field Note 1 of ${predator.facts.length}</span>
              <button class="control-btn next-fact-btn">Next Fact</button>
            </div>
            <p class="fact-text">${predator.facts[0]}</p>
          </div>
        </div>
      </div>
    `;

    container.appendChild(section);
    setupCardInteractions(section, predator);
  });
}

// Wire up 3D controls, tabs, and fact cycling for one exhibit section
function setupCardInteractions(section, predator) {
  const viewer = section.querySelector("model-viewer");
  const fallback = section.querySelector(".model-fallback");
  const rotateBtn = section.querySelector(".toggle-rotate-btn");

  // Show a placeholder message if a .glb file is missing or fails to load
  viewer.addEventListener("error", function () {
    fallback.hidden = false;
  });

  // Toggle auto-rotation on the 3D model
  rotateBtn.addEventListener("click", function () {
    if (viewer.hasAttribute("auto-rotate")) {
      viewer.removeAttribute("auto-rotate");
      rotateBtn.textContent = "Auto Rotate";
      rotateBtn.classList.remove("active");
    } else {
      viewer.setAttribute("auto-rotate", "");
      rotateBtn.textContent = "Pause Rotate";
      rotateBtn.classList.add("active");
    }
  });

  // Move camera to preset angles defined in predators.json
  const cameraBtns = section.querySelectorAll(".camera-preset-btn");
  cameraBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      viewer.cameraOrbit = btn.dataset.orbit;
      cameraBtns.forEach(function (b) {
        b.classList.remove("active");
      });
      btn.classList.add("active");
    });
  });

  // Switch between Overview, Stats, and Field Notes tabs
  const tabBtns = section.querySelectorAll(".tab-btn");
  const tabPanels = section.querySelectorAll(".tab-panel");

  tabBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const target = btn.dataset.tab;

      tabBtns.forEach(function (b) {
        b.classList.remove("active");
      });
      tabPanels.forEach(function (panel) {
        panel.classList.remove("active");
      });

      btn.classList.add("active");
      section.querySelector(`.tab-panel[data-panel="${target}"]`).classList.add("active");
    });
  });

  // Cycle through facts loaded from JSON
  let factIndex = 0;
  const factCounter = section.querySelector(".fact-counter");
  const factText = section.querySelector(".fact-text");
  const nextFactBtn = section.querySelector(".next-fact-btn");

  nextFactBtn.addEventListener("click", function () {
    factIndex = (factIndex + 1) % predator.facts.length;
    factCounter.textContent = `Field Note ${factIndex + 1} of ${predator.facts.length}`;
    factText.textContent = predator.facts[factIndex];
  });
}

// Fill the bottom comparison table using the JSON data
function renderComparisonTable(predators) {
  const tbody = document.getElementById("comparison-body");
  tbody.innerHTML = predators
    .map(function (predator) {
      const sizeValue = predator.stats.Length || predator.stats.Wingspan || "-";
      const weightValue = predator.stats.Weight || "-";

      return `
        <tr data-era="${predator.filterGroup}">
          <td><strong>${predator.name}</strong></td>
          <td>${predator.era}</td>
          <td>${predator.role}</td>
          <td>${sizeValue}</td>
          <td>${weightValue}</td>
        </tr>
      `;
    })
    .join("");
}

// Filter which predator exhibit sections are visible
function setupFilterButtons() {
  const buttons = document.querySelectorAll(".filter-btn");

  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const selected = btn.dataset.filter;

      buttons.forEach(function (b) {
        b.classList.remove("active");
      });
      btn.classList.add("active");

      const cards = document.querySelectorAll(".predator-card");
      cards.forEach(function (card) {
        if (selected === "all" || card.dataset.group === selected) {
          card.classList.remove("is-hidden");
        } else {
          card.classList.add("is-hidden");
        }
      });
    });
  });
}
