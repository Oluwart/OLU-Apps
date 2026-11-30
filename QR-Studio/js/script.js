
/* =====================================
   QR STUDIO - APPLICATION LOGIC
===================================== */

document.addEventListener("DOMContentLoaded", () => {

  // ELEMENTS
  const typeButtons = document.querySelectorAll(".type-btn");
  const inputPanels = document.querySelectorAll(".input-panel");

  const generateBtn = document.getElementById("generateBtn");
  const clearBtn = document.getElementById("clearBtn");
  const regenerateBtn = document.getElementById("regenerateBtn");

  const resultsSection = document.getElementById("resultsSection");
  const errorMessage = document.getElementById("errorMessage");

  const qrCanvas = document.getElementById("qrCanvas");
  const foregroundColor = document.getElementById("foregroundColor");
  const backgroundColor = document.getElementById("backgroundColor");
  const qrSize = document.getElementById("qrSize");
  const errorCorrection = document.getElementById("errorCorrection");

  const logoInput = document.getElementById("logoInput");
  const removeLogoBtn = document.getElementById("removeLogo");

  const historyList = document.getElementById("historyList");
  const clearHistoryBtn = document.getElementById("clearHistory");

  const themeToggle = document.getElementById("themeToggle");

  // APPLICATION STATE
  let currentType = "url";
  let currentPayload = "";
  let currentLabel = "";
  let currentLogo = null;
  let logoImage = null;

  let history = [];

  const HISTORY_KEY = "qrStudioHistory";
  const THEME_KEY = "qrStudioTheme";

  const typeLabels = {
    url: "Website",
    text: "Text",
    email: "Email",
    phone: "Phone",
    wifi: "Wi-Fi"
  };

  const typeIcons = {
    url: "↗",
    text: "≡",
    email: "✉",
    phone: "⌕",
    wifi: "◉"
  };

  // CHECK LIBRARY
  if (typeof QRCode === "undefined") {
    showError("QR library could not load. Check your internet connection and refresh.");
    generateBtn.disabled = true;
    return;
  }

  // INITIALIZATION
  document.getElementById("currentYear").textContent =
    new Date().getFullYear();

  loadTheme();
  loadHistory();

  // =====================================
  // TYPE SELECTION
  // =====================================

  typeButtons.forEach(button => {
    button.addEventListener("click", () => {
      currentType = button.dataset.type;

      typeButtons.forEach(btn => btn.classList.remove("active"));
      button.classList.add("active");

      inputPanels.forEach(panel => {
        panel.classList.toggle(
          "hidden",
          panel.dataset.panel !== currentType
        );
      });

      hideError();
    });
  });

  // =====================================
  // INPUT HELPERS
  // =====================================

  function getValue(id) {
    return document.getElementById(id).value.trim();
  }

  function escapeWifi(value) {
    return value.replace(/([\\;,:"])/g, "\\$1");
  }

  function getQRData() {
    let payload = "";
    let label = "";

    switch (currentType) {

      case "url": {
        const value = getValue("urlInput");

        if (!value) {
          throw new Error("Please enter a website URL.");
        }

        let parsedURL;

        try {
          parsedURL = new URL(value);
        } catch {
          throw new Error("Please enter a valid website URL.");
        }

        if (!["http:", "https:"].includes(parsedURL.protocol)) {
          throw new Error("Only HTTP and HTTPS website addresses are supported.");
        }

        payload = parsedURL.href;
        label = parsedURL.hostname;
        break;
      }

      case "text": {
        const value = getValue("textInput");

        if (!value) {
          throw new Error("Please enter some text.");
        }

        payload = value;
        label = value.substring(0, 35);
        break;
      }

      case "email": {
        const address = getValue("emailInput");
        const subject = getValue("emailSubject");
        const body = getValue("emailBody");

        if (!address) {
          throw new Error("Please enter an email address.");
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(address)) {
          throw new Error("Please enter a valid email address.");
        }

        payload = `mailto:${address}`;

        const params = new URLSearchParams();

        if (subject) params.set("subject", subject);
        if (body) params.set("body", body);

        if (params.toString()) {
          payload += `?${params.toString()}`;
        }

        label = address;
        break;
      }

      case "phone": {
        const phone = getValue("phoneInput");

        if (!phone) {
          throw new Error("Please enter a phone number.");
        }

        if (!/^\+?[\d\s().-]{5,20}$/.test(phone)) {
          throw new Error("Please enter a valid phone number.");
        }

        payload = `tel:${phone.replace(/[\s().-]/g, "")}`;
        label = phone;
        break;
      }

      case "wifi": {
        const ssid = getValue("wifiName");
        const password = document.getElementById("wifiPassword").value;
        const security = getValue("wifiSecurity");

        if (!ssid) {
          throw new Error("Please enter your Wi-Fi network name.");
        }

        if (security !== "nopass" && !password) {
          throw new Error("Please enter your Wi-Fi password.");
        }

        payload =
          `WIFI:T:${security};S:${escapeWifi(ssid)};` +
          `P:${escapeWifi(password)};;`;

        label = ssid;
        break;
      }

      default:
        throw new Error("Please select a QR code type.");
    }

    if (payload.length > 4000) {
      throw new Error("Your content is too long. Please use shorter information.");
    }

    return { payload, label };
  }

  // =====================================
  // ERROR MESSAGES
  // =====================================

  function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove("hidden");
  }

  function hideError() {
    errorMessage.textContent = "";
    errorMessage.classList.add("hidden");
  }

  // =====================================
  // QR GENERATION
  // =====================================

  async function generateQR(payload, label, saveToHistory = true) {

    try {
      if (!payload) return;

      const size = Number(qrSize.value);
      const correction = currentLogo ? "H" : errorCorrection.value;

      // Keep the selected correction level visible.
      if (currentLogo) {
        errorCorrection.value = "H";
      }

      await QRCode.toCanvas(qrCanvas, payload, {
        width: size,
        margin: 3,
        errorCorrectionLevel: correction,
        color: {
          dark: foregroundColor.value,
          light: backgroundColor.value
        }
      });

      // Add logo to center if selected.
      if (logoImage) {
        const ctx = qrCanvas.getContext("2d");

        const logoSize = size * 0.19;
        const x = (size - logoSize) / 2;
        const y = (size - logoSize) / 2;

        const padding = size * 0.025;
        const boxSize = logoSize + padding * 2;

        ctx.fillStyle = backgroundColor.value;
        ctx.beginPath();
        ctx.roundRect(
          x - padding,
          y - padding,
          boxSize,
          boxSize,
          size * 0.025
        );
        ctx.fill();

        ctx.drawImage(logoImage, x, y, logoSize, logoSize);
      }

      currentPayload = payload;
      currentLabel = label;

      resultsSection.classList.remove("hidden");

      if (saveToHistory) {
        addToHistory({
          type: currentType,
          payload,
          label,
          date: new Date().toISOString()
        });
      }

      hideError();

    } catch (error) {
      console.error(error);
      showError("Could not generate QR code. Please try again.");
    }
  }

  // MAIN GENERATE BUTTON
  generateBtn.addEventListener("click", async () => {

    try {
      hideError();

      const data = getQRData();

      await generateQR(data.payload, data.label);

      resultsSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });

    } catch (error) {
      showError(error.message);
    }
  });

  // UPDATE QR CODE
  regenerateBtn.addEventListener("click", () => {
    if (currentPayload) {
      generateQR(currentPayload, currentLabel, false);
    }
  });

  // =====================================
  // CUSTOMIZATION
  // =====================================

  function updateColorLabels() {
    document.getElementById("foregroundValue").textContent =
      foregroundColor.value.toUpperCase();

    document.getElementById("backgroundValue").textContent =
      backgroundColor.value.toUpperCase();
  }

  foregroundColor.addEventListener("input", () => {
    updateColorLabels();

    if (currentPayload) {
      generateQR(currentPayload, currentLabel, false);
    }
  });

  backgroundColor.addEventListener("input", () => {
    updateColorLabels();

    if (currentPayload) {
      generateQR(currentPayload, currentLabel, false);
    }
  });

  qrSize.addEventListener("change", () => {
    if (currentPayload) {
      generateQR(currentPayload, currentLabel, false);
    }
  });

  errorCorrection.addEventListener("change", () => {
    if (currentPayload) {
      generateQR(currentPayload, currentLabel, false);
    }
  });

  // =====================================
  // LOGO UPLOAD
  // =====================================

  logoInput.addEventListener("change", () => {

    const file = logoInput.files[0];

    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      showError("Please select a PNG, JPG or WEBP image.");
      logoInput.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showError("Logo must be smaller than 2MB.");
      logoInput.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = event => {

      const img = new Image();

      img.onload = () => {
        currentLogo = event.target.result;
        logoImage = img;

        removeLogoBtn.classList.remove("hidden");

        // High error correction is recommended when adding a logo.
        errorCorrection.value = "H";

        if (currentPayload) {
          generateQR(currentPayload, currentLabel, false);
        }
      };

      img.onerror = () => {
        showError("Could not load this image.");
      };

      img.src = event.target.result;
    };

    reader.readAsDataURL(file);
  });

  removeLogoBtn.addEventListener("click", () => {
    currentLogo = null;
    logoImage = null;
    logoInput.value = "";

    removeLogoBtn.classList.add("hidden");

    if (currentPayload) {
      generateQR(currentPayload, currentLabel, false);
    }
  });

  // =====================================
  // PNG DOWNLOAD
  // =====================================

  document.getElementById("downloadPng").addEventListener("click", () => {

    if (!currentPayload) return;

    const link = document.createElement("a");

    link.download = "qr-studio-code.png";
    link.href = qrCanvas.toDataURL("image/png");

    link.click();
  });

  // =====================================
  // SVG DOWNLOAD
  // =====================================

  document.getElementById("downloadSvg").addEventListener("click", async () => {

    if (!currentPayload) return;

    try {

      const correction = currentLogo ? "H" : errorCorrection.value;
      const size = Number(qrSize.value);

      let svg = await QRCode.toString(currentPayload, {
        type: "svg",
        width: size,
        margin: 3,
        errorCorrectionLevel: correction,
        color: {
          dark: foregroundColor.value,
          light: backgroundColor.value
        }
      });

      // Add uploaded logo to SVG as an embedded image.
      if (currentLogo) {

        const match = svg.match(/viewBox=["']([^"']+)["']/);

        if (match) {
          const values = match[1].trim().split(/\s+/).map(Number);
          const viewWidth = values[2];
          const viewHeight = values[3];

          const logoSize = Math.min(viewWidth, viewHeight) * 0.19;
          const x = (viewWidth - logoSize) / 2;
          const y = (viewHeight - logoSize) / 2;
          const padding = logoSize * 0.13;

          const overlay = `
            <rect x="${x-padding}" y="${y-padding}"
              width="${logoSize+padding*2}"
              height="${logoSize+padding*2}"
              rx="${logoSize*0.12}"
              fill="${backgroundColor.value}"/>
            <image href="${currentLogo}"
              x="${x}" y="${y}"
              width="${logoSize}" height="${logoSize}"
              preserveAspectRatio="xMidYMid meet"/>
          `;

          svg = svg.replace("</svg>", `${overlay}</svg>`);
        }
      }

      const blob = new Blob([svg], {
        type: "image/svg+xml;charset=utf-8"
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "qr-studio-code.svg";
      link.click();

      URL.revokeObjectURL(url);

    } catch (error) {
      console.error(error);
      showError("Could not download SVG. Please try again.");
    }
  });

  // =====================================
  // CLEAR FORM
  // =====================================

  clearBtn.addEventListener("click", () => {

    document.querySelectorAll(
      ".input-panel input, .input-panel textarea"
    ).forEach(input => {
      input.value = "";
    });

    document.getElementById("wifiSecurity").value = "WPA";

    currentPayload = "";
    currentLabel = "";

    currentLogo = null;
    logoImage = null;

    logoInput.value = "";
    removeLogoBtn.classList.add("hidden");

    resultsSection.classList.add("hidden");

    qrCanvas.getContext("2d").clearRect(
      0, 0, qrCanvas.width, qrCanvas.height
    );

    foregroundColor.value = "#111827";
    backgroundColor.value = "#ffffff";
    qrSize.value = "384";
    errorCorrection.value = "M";

    updateColorLabels();
    hideError();
  });

  // =====================================
  // HISTORY - LOCAL STORAGE
  // =====================================

  function loadHistory() {
    try {
      history = JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];

      if (!Array.isArray(history)) {
        history = [];
      }
    } catch {
      history = [];
    }

    renderHistory();
  }

  function saveHistory() {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (error) {
      console.warn("History could not be saved.", error);
    }
  }

  function addToHistory(item) {

    history = history.filter(entry =>
      !(entry.type === item.type && entry.payload === item.payload)
    );

    history.unshift(item);

    // Keep the latest 9 QR codes.
    history = history.slice(0, 9);

    saveHistory();
    renderHistory();
  }

  function renderHistory() {

    if (!history.length) {

      historyList.innerHTML = `
        <div class="empty-history">
          <span>▦</span>
          <p>No QR codes generated yet.</p>
          <small>Your recent creations will appear here.</small>
        </div>
      `;

      return;
    }

    historyList.innerHTML = history.map((item, index) => {

      const safeLabel = escapeHTML(item.label);
      const safeDate = new Date(item.date).toLocaleDateString();

      return `
        <div class="history-item">
          <div class="history-icon">${typeIcons[item.type] || "▦"}</div>

          <div class="history-info">
            <h4 title="${safeLabel}">${safeLabel}</h4>
            <p>${typeLabels[item.type] || "QR Code"} · ${safeDate}</p>
          </div>

          <button class="history-load" data-index="${index}">
            Open
          </button>
        </div>
      `;

    }).join("");

    historyList.querySelectorAll(".history-load").forEach(button => {

      button.addEventListener("click", () => {

        const item = history[Number(button.dataset.index)];

        if (!item) return;

        currentType = item.type;

        typeButtons.forEach(btn => {
          btn.classList.toggle("active", btn.dataset.type === currentType);
        });

        inputPanels.forEach(panel => {
          panel.classList.toggle(
            "hidden",
            panel.dataset.panel !== currentType
          );
        });

        // History entries retain the original QR content.
        generateQR(item.payload, item.label, false);

        resultsSection.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

      });

    });
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  clearHistoryBtn.addEventListener("click", () => {

    if (!history.length) return;

    if (confirm("Are you sure you want to clear your QR code history?")) {
      history = [];
      saveHistory();
      renderHistory();
    }
  });

  // =====================================
  // DARK / LIGHT MODE
  // =====================================

  function loadTheme() {

    const savedTheme = localStorage.getItem(THEME_KEY);

    if (savedTheme === "dark") {
      document.body.classList.add("dark-mode");
      themeToggle.textContent = "☀";
    } else {
      themeToggle.textContent = "☾";
    }
  }

  themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("dark-mode");

    const dark = document.body.classList.contains("dark-mode");

    localStorage.setItem(THEME_KEY, dark ? "dark" : "light");

    themeToggle.textContent = dark ? "☀" : "☾";
  });

  // INITIAL COLOR LABELS
  updateColorLabels();

});
