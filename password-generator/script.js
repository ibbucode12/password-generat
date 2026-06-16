// DOM Elements
const passwordOutput = document.getElementById("password-output");
const copyBtn = document.getElementById("copy-btn");
const lengthSlider = document.getElementById("length-slider");
const lengthVal = document.getElementById("length-val");
const uppercaseCb = document.getElementById("uppercase");
const lowercaseCb = document.getElementById("lowercase");
const numbersCb = document.getElementById("numbers");
const symbolsCb = document.getElementById("symbols");
const generateBtn = document.getElementById("generate-btn");
const multiGenerateBtn = document.getElementById("multi-generate-btn");
const historyToggleBtn = document.getElementById("history-toggle-btn");
const historyPanel = document.getElementById("history-panel");
const historyList = document.getElementById("history-list");
const clearHistoryBtn = document.getElementById("clear-history-btn");
const strengthBars = document.querySelectorAll(".bar");
const strengthLabel = document.getElementById("strength-label");
const toggleAdvancedBtn = document.getElementById("toggle-advanced");
const advancedContent = document.getElementById("advanced-content");
const excludeAmbiguousCb = document.getElementById("exclude-ambiguous");
const excludeDuplicateCb = document.getElementById("exclude-duplicate");
const customCharsInput = document.getElementById("custom-chars");
const passphraseModeCb = document.getElementById("passphrase-mode");
const excludeCharsInput = document.getElementById("exclude-chars");
const prefixInput = document.getElementById("prefix-input");
const suffixInput = document.getElementById("suffix-input");

const passphraseWords = [
  "cyber", "quantum", "matrix", "neutron", "plasma", "shield", "vortex", "vector",
  "hazard", "beacon", "cosmic", "helium", "silicon", "carbon", "orbit", "gravity",
  "vibrant", "neon", "amber", "cobalt", "crimson", "shadow", "ghost", "phantom",
  "frozen", "flame", "hybrid", "glitch", "pixel", "binary", "system", "engine",
  "server", "network", "client", "crypto", "cipher", "secret", "device", "sensor",
  "signal", "laser", "radar", "sonar", "fusion", "fission", "static", "dynamic",
  "random", "secure", "locked", "safety", "patent", "policy", "custom", "legacy",
  "future", "memory", "storage", "cloud", "backup", "restore", "upload", "online"
];

const pwdCounter = document.getElementById("pwd-counter");
const multiPasswordsContainer = document.getElementById("multi-passwords-container");

// Character sets
const uppercaseChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const lowercaseChars = "abcdefghijklmnopqrstuvwxyz";
const numberChars = "0123456789";
const symbolChars = "!@#$%^&*()_+~`|}{[]:;?><,./-=";
const ambiguousChars = "0O1li|`";

// Copy to Clipboard with fallback support
function copyToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text);
  } else {
    return new Promise((resolve, reject) => {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        const successful = document.execCommand("copy");
        document.body.removeChild(textarea);
        if (successful) resolve();
        else reject(new Error("Fallback copy failed"));
      } catch (err) {
        document.body.removeChild(textarea);
        reject(err);
      }
    });
  }
}

// State
let passwordHistory = [];
let passwordCounter = 0;

// Load history from localStorage
function loadHistory() {
  const saved = localStorage.getItem("passwordHistory");
  if (saved) {
    passwordHistory = JSON.parse(saved);
    updateHistoryDisplay();
  }
}

// Save history to localStorage
function saveHistory() {
  localStorage.setItem(
    "passwordHistory",
    JSON.stringify(passwordHistory.slice(0, 20)),
  );
}

// Update password counter display
function updateCounter() {
  passwordCounter++;
  pwdCounter.textContent = `Passwords Generated: ${passwordCounter}`;
}

// Clean charset based on options
function getCleanCharset(charset) {
  let clean = charset;
  if (excludeAmbiguousCb.checked) {
    clean = clean.replace(new RegExp(`[${ambiguousChars}]`, "g"), "");
  }
  if (excludeCharsInput.value) {
    const escaped = excludeCharsInput.value.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    clean = clean.replace(new RegExp(`[${escaped}]`, "g"), "");
  }
  return clean;
}

function generatePassword() {
  const length = parseInt(lengthSlider.value);
  let password = "";

  if (passphraseModeCb.checked) {
    const wordCount = Math.max(2, Math.floor(length / 6));
    let words = [];
    for (let i = 0; i < wordCount; i++) {
      let word = passphraseWords[Math.floor(Math.random() * passphraseWords.length)];
      if (uppercaseCb.checked) {
        word = word.charAt(0).toUpperCase() + word.slice(1);
      }
      words.push(word);
    }
    password = words.join("-");
    if (numbersCb.checked) {
      password += Math.floor(Math.random() * 10);
    }
    if (symbolsCb.checked) {
      const syms = "!@#$%^&*";
      password += syms[Math.floor(Math.random() * syms.length)];
    }
    // Apply character exclusions to the passphrase
    if (excludeCharsInput.value) {
      const escaped = excludeCharsInput.value.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      password = password.replace(new RegExp(`[${escaped}]`, "g"), "");
    }
  } else {
    let charset = "";
    if (uppercaseCb.checked) charset += uppercaseChars;
    if (lowercaseCb.checked) charset += lowercaseChars;
    if (numbersCb.checked) charset += numberChars;
    if (symbolsCb.checked) charset += symbolChars;
    if (customCharsInput.value) charset += customCharsInput.value;

    // Apply exclusions
    charset = getCleanCharset(charset);

    if (charset === "") {
      passwordOutput.textContent = "Select options!";
      updateStrength(0);
      return "";
    }

    // Ensure at least one character from each selected set
    let guaranteedChars = "";
    if (uppercaseCb.checked) {
      const cleaned = getCleanCharset(uppercaseChars);
      if (cleaned)
        guaranteedChars += cleaned[Math.floor(Math.random() * cleaned.length)];
    }
    if (lowercaseCb.checked) {
      const cleaned = getCleanCharset(lowercaseChars);
      if (cleaned)
        guaranteedChars += cleaned[Math.floor(Math.random() * cleaned.length)];
    }
    if (numbersCb.checked) {
      const cleaned = getCleanCharset(numberChars);
      if (cleaned)
        guaranteedChars += cleaned[Math.floor(Math.random() * cleaned.length)];
    }
    if (symbolsCb.checked) {
      const cleaned = getCleanCharset(symbolChars);
      if (cleaned)
        guaranteedChars += cleaned[Math.floor(Math.random() * cleaned.length)];
    }

    for (let i = guaranteedChars.length; i < length; i++) {
      password += charset[Math.floor(Math.random() * charset.length)];
    }

    // Mix guaranteed characters into password
    password += guaranteedChars;
    password = password
      .split("")
      .sort(() => 0.5 - Math.random())
      .join("");

    // Handle exclude duplicates
    if (excludeDuplicateCb.checked) {
      password = [...new Set(password)].join("");
      if (password.length < length) {
        password = password.padEnd(length, charset[0]);
      }
    }

    // Trim to exact length
    password = password.substring(0, length);
  }

  // Prepend prefix and append suffix
  const prefix = prefixInput.value;
  const suffix = suffixInput.value;
  password = prefix + password + suffix;

  passwordOutput.textContent = password;
  updateStrength(
    calculateStrength(
      length,
      uppercaseCb.checked,
      lowercaseCb.checked,
      numbersCb.checked,
      symbolsCb.checked,
    ),
  );

  updateCounter();
  addToHistory(password);

  return password;
}

// Calculate password strength
function calculateStrength(length, hasUpper, hasLower, hasNum, hasSym) {
  if (length < 1) return 0;
  let strength = 0;
  if (length >= 8) strength += 1;
  if (length >= 12) strength += 1;
  let types = [hasUpper, hasLower, hasNum, hasSym].filter(Boolean).length;
  if (types >= 3) strength += 1;
  if (types === 4 && length >= 14) strength += 1;

  return Math.min(4, Math.max(1, strength));
}

// Update strength display
function updateStrength(strength) {
  strengthBars.forEach((bar, index) => {
    if (index < strength) {
      bar.classList.add("active");
    } else {
      bar.classList.remove("active");
    }
  });

  const labels = ["Weak", "Fair", "Good", "Strong"];
  if (strength === 0) {
    strengthLabel.textContent = "None";
  } else {
    strengthLabel.textContent = labels[strength - 1];
  }
}

// Add password to history
function addToHistory(password) {
  const timestamp = new Date().toLocaleTimeString();
  passwordHistory.unshift({ password, timestamp });
  if (passwordHistory.length > 20) passwordHistory.pop();
  saveHistory();
  updateHistoryDisplay();
}

// Update history display
function updateHistoryDisplay() {
  if (passwordHistory.length === 0) {
    historyList.innerHTML =
      '<p class="empty-message">No passwords generated yet</p>';
    return;
  }

  historyList.innerHTML = passwordHistory
    .map(
      (item, index) => `
        <div class="history-item" onclick="copyFromHistory(event, '${item.password}')">
            <div class="history-item-content">
                <span class="history-pwd-text">${item.password}</span>
                <span class="history-timestamp">${item.timestamp}</span>
            </div>
            <span class="history-copy-icon" title="Copy">📋</span>
        </div>
    `,
    )
    .join("");
}

// Copy from history
function copyFromHistory(event, password) {
  copyToClipboard(password).then(() => {
    const target = event.currentTarget;
    const copyIcon = target.querySelector('.history-copy-icon');
    if (copyIcon) {
      const originalText = copyIcon.textContent;
      copyIcon.textContent = "✅";
      setTimeout(() => {
        copyIcon.textContent = originalText;
      }, 1000);
    }
  });
}

// Show copy feedback
function showCopyFeedback() {
  const originalColor = copyBtn.style.color;
  copyBtn.style.color = "var(--secondary-neon)";
  const originalText = copyBtn.textContent;
  copyBtn.innerHTML =
    '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg>';
  setTimeout(() => {
    copyBtn.style.color = originalColor;
    copyBtn.innerHTML =
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';
  }, 1000);
}

// Generate multiple passwords
function generateMultiplePasswords() {
  multiPasswordsContainer.innerHTML = "";
  for (let i = 0; i < 5; i++) {
    const password = generatePassword();
    if (!password) continue;
    const card = document.createElement("div");
    card.className = "password-card";
    card.innerHTML = `
            <span>${password}</span>
            <span class="copy-icon" onclick="copyPassword(event, '${password}')" title="Copy">📋</span>
        `;
    multiPasswordsContainer.appendChild(card);
  }
}

// Copy specific password
function copyPassword(event, password) {
  copyToClipboard(password).then(() => {
    const target = event.currentTarget || event.target;
    const originalText = target.textContent;
    target.textContent = "✅";
    setTimeout(() => {
      target.textContent = originalText;
    }, 1000);
  });
}

// Update slider fill
function updateSliderFill() {
  const val = lengthSlider.value;
  const min = lengthSlider.min;
  const max = lengthSlider.max;
  const percentage = ((val - min) / (max - min)) * 100;
  lengthSlider.style.background = `linear-gradient(to right, var(--primary-neon) 0%, var(--secondary-neon) ${percentage}%, rgba(255, 255, 255, 0.1) ${percentage}%)`;
}

// Event Listeners

// Slider
lengthSlider.addEventListener("input", (e) => {
  lengthVal.textContent = e.target.value;
  updateSliderFill();
  generatePassword();
});

// Copy button
copyBtn.addEventListener("click", () => {
  if (
    passwordOutput.textContent &&
    passwordOutput.textContent !== "Select options!"
  ) {
    copyToClipboard(passwordOutput.textContent).then(() => {
      showCopyFeedback();
    });
  }
});

// Generate button
generateBtn.addEventListener("click", generatePassword);

// Multi-generate button
multiGenerateBtn.addEventListener("click", generateMultiplePasswords);

// History toggle
historyToggleBtn.addEventListener("click", () => {
  historyPanel.classList.toggle("show");
});

// Clear history
clearHistoryBtn.addEventListener("click", () => {
  if (confirm("Clear all password history?")) {
    passwordHistory = [];
    saveHistory();
    updateHistoryDisplay();
    multiPasswordsContainer.innerHTML = "";
  }
});

// Toggle advanced options
toggleAdvancedBtn.addEventListener("click", () => {
  advancedContent.classList.toggle("show");
});

// Checkboxes - regenerate on change
uppercaseCb.addEventListener("change", generatePassword);
lowercaseCb.addEventListener("change", generatePassword);
numbersCb.addEventListener("change", generatePassword);
symbolsCb.addEventListener("change", generatePassword);
excludeAmbiguousCb.addEventListener("change", generatePassword);
excludeDuplicateCb.addEventListener("change", generatePassword);
passphraseModeCb.addEventListener("change", generatePassword);
// Custom characters input
customCharsInput.addEventListener("input", generatePassword);
excludeCharsInput.addEventListener("input", generatePassword);
prefixInput.addEventListener("input", generatePassword);
suffixInput.addEventListener("input", generatePassword);

// Keyboard shortcuts
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    generatePassword();
  }
  if (
    e.ctrlKey &&
    e.key === "c" &&
    passwordOutput.textContent !== "Select options!"
  ) {
    copyToClipboard(passwordOutput.textContent).then(() => {
      showCopyFeedback();
    }).catch(err => {
      console.warn("Keyboard shortcut copy failed", err);
    });
  }
});

// Initialize
loadHistory();
updateSliderFill();
generatePassword();
