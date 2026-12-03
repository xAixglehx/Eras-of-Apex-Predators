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

// Create one section card per predator from the JSON array
function renderPredatorSections(predators) {
  const container = document.getElementById("predator-sections");
  container.innerHTML = "";

  predators.forEach(function (predator) {
    const section = document.createElement("section");
    section.className = "predator-card";
    section.id = predator.id;
    section.dataset.group = predator.filterGroup;

    // Build stats HTML
    const statsHtml = Object.entries(predator.stats)
      .map(function ([label, value]) {
        return `
          <div class="stat-row">
            <span class="stat-label">${label}</span>
            <span>${value}</span>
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
      <div class="card-header">
        <div>
          <span class="era-tag ${predator.isBonus ? "bonus" : ""}">
            ${predator.era} &bull; ${predator.role}
          </span>
          <h2>${predator.name}</h2>
          <p class="scientific-name">${predator.scientificName}</p>
        </div>
        <p class="time-span">${predator.timeSpan}</p>
      </div>

      <div class="card-body">
        <!-- Left column: 3D model viewer -->
        <div>
          <div class="viewer-box">
            <model-viewer
              src="${predator.modelPath}"
              alt="3D model of ${predator.name}"
              camera-controls
              auto-rotate
              shadow-intensity="0.8"
              camera-orbit="${predator.cameraViews[0].orbit}">
            </model-viewer>
            <div class="model-fallback" hidden>
              <strong>3D Model Placeholder</strong>
              <p>Place <code>${predator.modelPath}</code> in your project folder to view this model.</p>
            </div>
          </div>

          <div class="viewer-controls">
            <button class="control-btn toggle-rotate-btn active">Pause Rotate</button>
            ${cameraButtonsHtml}
          </div>
          <p class="viewer-hint">Drag to rotate &bull; Scroll to zoom</p>
        </div>

        <!-- Right column: Interactive tabs from JSON -->
        <div>
          <div class="tab-buttons">
            <button class="tab-btn active" data-tab="overview">Overview</button>
            <button class="tab-btn" data-tab="stats">Stats</button>
            <button class="tab-btn" data-tab="facts">Facts</button>
          </div>

          <div class="tab-panel active" data-panel="overview">
            <p class="summary-text">${predator.summary}</p>
            <div class="placeholder-box">
              <h3 class="context-title">${predator.habitatDetails.title}</h3>
              <ul class="context-list">
                <li><strong>Habitat:</strong> ${predator.habitatDetails.habitat}</li>
                <li><strong>Fossil Sites:</strong> ${predator.habitatDetails.fossilSites}</li>
                <li><strong>Primary Prey:</strong> ${predator.habitatDetails.primaryPrey}</li>
                <li><strong>Size Context:</strong> ${predator.habitatDetails.sizeComparison}</li>
              </ul>
            </div>
          </div>

          <div class="tab-panel" data-panel="stats">
            <div class="stats-list">
              ${statsHtml}
            </div>
          </div>

          <div class="tab-panel" data-panel="facts">
            <div class="fact-box">
              <p class="fact-counter">Fact 1 of ${predator.facts.length}</p>
              <p class="fact-text">${predator.facts[0]}</p>
            </div>
            <button class="control-btn next-fact-btn">Next Fact</button>
          </div>
        </div>
      </div>
    `;

    container.appendChild(section);
    setupCardInteractions(section, predator);
  });
}

// Wire up 3D controls, tabs, and fact cycling for one card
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

  // Switch between Overview, Stats, and Facts tabs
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
    factCounter.textContent = `Fact ${factIndex + 1} of ${predator.facts.length}`;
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
        <tr>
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

// Filter which predator sections are visible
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
