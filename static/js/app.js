/**
 * Famous Quotes Web Application - Client-Side Logic
 * Pure Vanilla JavaScript (No frameworks required)
 */

document.addEventListener("DOMContentLoaded", () => {
  // --- Application State ---
  const state = {
    currentCategory: "all",
    searchQuery: "",
    spotlightQuote: null,
    totalQuotesCount: 0
  };

  // --- DOM Elements ---
  const elements = {
    // Theme toggle
    themeToggle: document.getElementById("theme-toggle"),
    themeIcon: document.querySelector(".theme-icon"),

    // Spotlight elements
    spotlightText: document.getElementById("spotlight-text"),
    spotlightAuthor: document.getElementById("spotlight-author"),
    spotlightYear: document.getElementById("spotlight-year"),
    spotlightCategory: document.getElementById("spotlight-category"),
    btnRandom: document.getElementById("btn-random"),
    btnCopySpotlight: document.getElementById("btn-copy-spotlight"),
    btnFavSpotlight: document.getElementById("btn-fav-spotlight"),
    spotlightFavIcon: document.getElementById("spotlight-fav-icon"),
    spotlightFavLabel: document.getElementById("spotlight-fav-label"),
    pillFavorites: document.getElementById("pill-favorites"),
    favCountBadge: document.getElementById("fav-count"),

    // Controls elements
    searchInput: document.getElementById("search-input"),
    btnClearSearch: document.getElementById("btn-clear-search"),
    categorySelect: document.getElementById("category-select"),
    categoryPills: document.getElementById("category-pills"),
    resultsCount: document.getElementById("results-count"),
    btnResetFilters: document.getElementById("btn-reset-filters"),
    btnExportCSV: document.getElementById("btn-export-csv"),

    // Grid and Feedback
    quotesGrid: document.getElementById("quotes-grid"),
    emptyState: document.getElementById("empty-state"),
    emptyStateTitle: document.getElementById("empty-state-title"),
    emptyStateText: document.getElementById("empty-state-text"),
    btnEmptyReset: document.getElementById("btn-empty-reset"),
    toast: document.getElementById("toast")
  };

  // --- Favorites Management (localStorage) ---
  const FAVORITES_STORAGE_KEY = "quotes-favorites";

  function getFavorites() {
    try {
      const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map(Number).filter(n => !isNaN(n) && Number.isInteger(n));
      }
      return [];
    } catch (e) {
      console.error("Error reading favorites from localStorage:", e);
      return [];
    }
  }

  function saveFavorites(favoritesArray) {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoritesArray));
    } catch (e) {
      console.error("Error saving favorites to localStorage:", e);
    }
  }

  function isFavorite(id) {
    const favs = getFavorites();
    return favs.includes(Number(id));
  }

  function updateFavoriteBadge() {
    const favs = getFavorites();
    if (elements.favCountBadge) {
      elements.favCountBadge.textContent = favs.length;
    }
  }

  function toggleFavorite(id) {
    const numId = Number(id);
    let favs = getFavorites();
    let isAdded = false;

    if (favs.includes(numId)) {
      favs = favs.filter(item => item !== numId);
      isAdded = false;
    } else {
      favs.push(numId);
      isAdded = true;
    }

    saveFavorites(favs);
    updateFavoriteBadge();
    return isAdded;
  }

  function updateSpotlightFavButton(isFav) {
    if (!elements.btnFavSpotlight) return;
    elements.btnFavSpotlight.classList.toggle("active", isFav);
    if (elements.spotlightFavIcon) {
      elements.spotlightFavIcon.textContent = isFav ? "❤️" : "🤍";
    }
    if (elements.spotlightFavLabel) {
      elements.spotlightFavLabel.textContent = isFav ? "Favorited" : "Favorite";
    }
    elements.btnFavSpotlight.title = isFav ? "Remove from favorites" : "Save to favorites";
    elements.btnFavSpotlight.setAttribute("aria-label", isFav ? "Remove spotlight quote from favorites" : "Save spotlight quote to favorites");
  }

  // --- Theme Management (Light / Dark) ---
  function initTheme() {
    const savedTheme = localStorage.getItem("quotes-theme") || 
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    setTheme(savedTheme);

    elements.themeToggle.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "light";
      const nextTheme = current === "dark" ? "light" : "dark";
      setTheme(nextTheme);
    });
  }

  function setTheme(theme) {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      elements.themeIcon.textContent = "☀️";
      elements.themeToggle.title = "Switch to Light Mode";
    } else {
      document.documentElement.removeAttribute("data-theme");
      elements.themeIcon.textContent = "🌙";
      elements.themeToggle.title = "Switch to Dark Mode";
    }
    localStorage.setItem("quotes-theme", theme);
  }

  // --- Utilities ---
  function escapeHTML(str) {
    if (!str && str !== 0) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function escapeRegExp(str) {
    if (!str) return "";
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  /**
   * Safely highlight matching search keywords within text.
   * Splits text and escapes all HTML entities to prevent HTML injection / XSS.
   */
  function highlightMatch(text, query) {
    if (!text && text !== 0) return "";
    const strText = String(text);
    if (!query || !query.trim()) {
      return escapeHTML(strText);
    }

    const trimmed = query.trim();
    const words = Array.from(new Set(trimmed.split(/\s+/).filter(w => w.length > 0)))
      .sort((a, b) => b.length - a.length);

    if (words.length === 0) {
      return escapeHTML(strText);
    }

    const pattern = words.map(escapeRegExp).join("|");
    const regex = new RegExp(`(${pattern})`, "gi");

    const parts = strText.split(regex);
    return parts.map(part => {
      if (!part) return "";
      const isMatch = words.some(w => w.toLowerCase() === part.toLowerCase());
      if (isMatch) {
        return `<mark class="highlight">${escapeHTML(part)}</mark>`;
      }
      return escapeHTML(part);
    }).join("");
  }

  function debounce(fn, delay = 250) {
    let timeoutId;
    return function (...args) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  let toastTimeout;
  function showToast(message = "Quote copied to clipboard!") {
    elements.toast.textContent = message;
    elements.toast.classList.add("show");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      elements.toast.classList.remove("show");
    }, 2400);
  }

  async function copyToClipboard(quoteText, quoteAuthor, button) {
    const textToCopy = quoteAuthor ? `"${quoteText}" — ${quoteAuthor}` : `"${quoteText}"`;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        // Fallback for non-https or older browsers
        const textarea = document.createElement("textarea");
        textarea.value = textToCopy;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }

      showToast("Quote copied to clipboard! 📋");

      if (button) {
        const originalHTML = button.innerHTML;
        button.innerHTML = `<span>✓</span> <span>Copied!</span>`;
        setTimeout(() => {
          button.innerHTML = originalHTML;
        }, 1800);
      }
    } catch (err) {
      console.error("Clipboard error:", err);
      showToast("Unable to copy to clipboard");
    }
  }

  // --- API Functions ---

  /**
   * Fetch a random quote from the Flask backend.
   */
  async function fetchRandomQuote() {
    try {
      elements.spotlightText.style.opacity = "0.3";
      
      let url = "/api/quotes/random";
      if (state.currentCategory !== "all") {
        url += `?category=${encodeURIComponent(state.currentCategory)}`;
      }

      const res = await fetch(url);
      const data = await res.json();

      if (data.success && data.quote) {
        state.spotlightQuote = data.quote;
        displaySpotlightQuote(data.quote);
      }
    } catch (err) {
      console.error("Error fetching random quote:", err);
      elements.spotlightText.textContent = "Could not load quote. Please try again.";
    } finally {
      elements.spotlightText.style.opacity = "1";
    }
  }

  function displaySpotlightQuote(quote) {
    elements.spotlightText.textContent = quote.quote;
    elements.spotlightAuthor.textContent = quote.author;
    elements.spotlightYear.textContent = quote.year ? `(${quote.year < 0 ? Math.abs(quote.year) + " BC" : quote.year})` : "";
    elements.spotlightCategory.textContent = quote.category || "General";
    updateSpotlightFavButton(isFavorite(quote.id));
  }

  /**
   * Fetch list of categories from the backend to populate filter pills & dropdown.
   */
  async function fetchCategories() {
    try {
      const res = await fetch("/api/categories");
      const data = await res.json();

      if (data.success && Array.isArray(data.categories)) {
        renderCategories(data.categories);
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  }

  function renderCategories(categories) {
    // Clear dynamic pills (keep 'All' and 'Favorites' pills)
    const existingPills = elements.categoryPills.querySelectorAll(".pill:not([data-category='all']):not([data-category='favorites'])");
    existingPills.forEach(p => p.remove());

    // Reset dropdown (keep 'All Categories' and 'Favorites')
    elements.categorySelect.innerHTML = `
      <option value="all">All Categories</option>
      <option value="favorites">❤️ Favorites</option>
    `;

    categories.forEach(cat => {
      // Append Pill
      const pill = document.createElement("button");
      pill.className = "pill";
      pill.setAttribute("data-category", cat);
      pill.textContent = cat;
      elements.categoryPills.appendChild(pill);

      // Append Option
      const option = document.createElement("option");
      option.value = cat;
      option.textContent = cat;
      elements.categorySelect.appendChild(option);
    });
  }

  /**
   * Load and render filtered quotes into the grid.
   */
  async function loadQuotes() {
    try {
      const params = new URLSearchParams();

      if (state.currentCategory === "favorites") {
        const favIds = getFavorites();
        if (favIds.length === 0) {
          renderQuotesGrid([]);
          updateResultsCount(0);
          return;
        }
        params.append("ids", favIds.join(","));
      } else if (state.currentCategory && state.currentCategory !== "all") {
        params.append("category", state.currentCategory);
      }

      if (state.searchQuery) {
        params.append("search", state.searchQuery);
      }

      const queryString = params.toString();
      const url = `/api/quotes${queryString ? "?" + queryString : ""}`;

      const res = await fetch(url);
      const data = await res.json();

      if (data.success) {
        if (!state.totalQuotesCount && !state.searchQuery && state.currentCategory === "all") {
          state.totalQuotesCount = data.count;
        }
        renderQuotesGrid(data.quotes);
        updateResultsCount(data.count);
      }
    } catch (err) {
      console.error("Error loading quotes:", err);
      elements.quotesGrid.innerHTML = `<p class="error-msg">Error loading quotes. Check your connection.</p>`;
    }
  }

  function renderQuotesGrid(quotes) {
    elements.quotesGrid.innerHTML = "";

    if (!quotes || quotes.length === 0) {
      elements.emptyState.classList.remove("hidden");
      if (elements.emptyStateTitle && elements.emptyStateText) {
        if (state.currentCategory === "favorites") {
          if (state.searchQuery) {
            elements.emptyStateTitle.textContent = "No matching favorite quotes found";
            elements.emptyStateText.textContent = `No saved favorites matched "${state.searchQuery}". Try a different keyword.`;
            elements.btnEmptyReset.textContent = "Show All Favorites";
          } else {
            elements.emptyStateTitle.textContent = "No favorite quotes yet";
            elements.emptyStateText.textContent = "Click the heart button (🤍) on any quote to save it to your favorites.";
            elements.btnEmptyReset.textContent = "Show All Quotes";
          }
        } else {
          elements.emptyStateTitle.textContent = "No matching quotes found";
          elements.emptyStateText.textContent = "Try searching for a different keyword or resetting your category filter.";
          elements.btnEmptyReset.textContent = "Show All Quotes";
        }
      }
      return;
    }

    elements.emptyState.classList.add("hidden");

    const fragment = document.createDocumentFragment();

    quotes.forEach(item => {
      const card = document.createElement("article");
      card.className = "quote-card";

      const formattedYear = item.year 
        ? (item.year < 0 ? `${Math.abs(item.year)} BC` : item.year) 
        : "";

      const isFav = isFavorite(item.id);
      const highlightedQuote = highlightMatch(item.quote, state.searchQuery);
      const highlightedAuthor = highlightMatch(item.author, state.searchQuery);

      card.innerHTML = `
        <div class="card-top">
          <span class="category-badge">${escapeHTML(item.category || "General")}</span>
          <span class="card-quote-mark">“</span>
        </div>
        <p class="card-text">${highlightedQuote}</p>
        <div class="card-footer">
          <div class="card-author-block">
            <span class="card-author">— ${highlightedAuthor}</span>
            ${formattedYear ? `<span class="card-year">${escapeHTML(formattedYear)}</span>` : ""}
          </div>
          <div class="card-actions">
            <button class="card-fav-btn ${isFav ? "active" : ""}" 
                    title="${isFav ? "Remove from favorites" : "Save to favorites"}" 
                    aria-label="${isFav ? "Remove from favorites" : "Save to favorites"}" 
                    data-id="${item.id}">
              <span class="fav-icon">${isFav ? "❤️" : "🤍"}</span>
            </button>
            <button class="card-copy-btn" title="Copy this quote" data-quote="${escapeHTML(item.quote)}" data-author="${escapeHTML(item.author)}">
              📋 Copy
            </button>
          </div>
        </div>
      `;

      fragment.appendChild(card);
    });

    elements.quotesGrid.appendChild(fragment);
  }

  function updateResultsCount(count) {
    const isFiltered = (state.currentCategory !== "all") || (state.searchQuery.length > 0);
    
    if (state.currentCategory === "favorites") {
      elements.resultsCount.textContent = `Showing ${count} favorite quote${count === 1 ? "" : "s"}`;
    } else if (state.totalQuotesCount) {
      elements.resultsCount.textContent = `Showing ${count} of ${state.totalQuotesCount} quotes`;
    } else {
      elements.resultsCount.textContent = `Showing ${count} quotes`;
    }

    if (isFiltered) {
      elements.btnResetFilters.classList.remove("hidden");
    } else {
      elements.btnResetFilters.classList.add("hidden");
    }
  }

  function setCategory(category) {
    state.currentCategory = category;

    // Update active pill
    const pills = elements.categoryPills.querySelectorAll(".pill");
    pills.forEach(pill => {
      if (pill.getAttribute("data-category").toLowerCase() === category.toLowerCase()) {
        pill.classList.add("active");
      } else {
        pill.classList.remove("active");
      }
    });

    // Update select dropdown
    elements.categorySelect.value = category;

    // Reload quotes list
    loadQuotes();
  }

  function resetAllFilters() {
    state.searchQuery = "";
    elements.searchInput.value = "";
    elements.btnClearSearch.classList.remove("visible");
    setCategory("all");
  }

  // --- Event Listeners ---

  // Random quote button
  elements.btnRandom.addEventListener("click", () => {
    fetchRandomQuote();
  });

  // Copy spotlight quote
  elements.btnCopySpotlight.addEventListener("click", () => {
    if (state.spotlightQuote) {
      copyToClipboard(
        state.spotlightQuote.quote,
        state.spotlightQuote.author,
        elements.btnCopySpotlight
      );
    }
  });

  // Favorite spotlight quote
  if (elements.btnFavSpotlight) {
    elements.btnFavSpotlight.addEventListener("click", () => {
      if (!state.spotlightQuote) return;
      const quoteId = state.spotlightQuote.id;
      const isAdded = toggleFavorite(quoteId);
      updateSpotlightFavButton(isAdded);

      // Sync matching card in grid if visible
      const matchingGridBtn = elements.quotesGrid.querySelector(`.card-fav-btn[data-id="${quoteId}"]`);
      if (matchingGridBtn) {
        matchingGridBtn.classList.toggle("active", isAdded);
        matchingGridBtn.setAttribute("title", isAdded ? "Remove from favorites" : "Save to favorites");
        matchingGridBtn.setAttribute("aria-label", isAdded ? "Remove from favorites" : "Save to favorites");
        const iconSpan = matchingGridBtn.querySelector(".fav-icon");
        if (iconSpan) iconSpan.textContent = isAdded ? "❤️" : "🤍";
      }

      if (state.currentCategory === "favorites") {
        loadQuotes();
      }

      showToast(isAdded ? "Quote added to favorites! ❤️" : "Quote removed from favorites 🤍");
    });
  }

  // Search input with debounce
  const debouncedSearch = debounce((query) => {
    state.searchQuery = query.trim();
    loadQuotes();
  }, 250);

  elements.searchInput.addEventListener("input", (e) => {
    const val = e.target.value;
    if (val.length > 0) {
      elements.btnClearSearch.classList.add("visible");
    } else {
      elements.btnClearSearch.classList.remove("visible");
    }
    debouncedSearch(val);
  });

  // Clear search input button
  elements.btnClearSearch.addEventListener("click", () => {
    elements.searchInput.value = "";
    elements.btnClearSearch.classList.remove("visible");
    state.searchQuery = "";
    elements.searchInput.focus();
    loadQuotes();
  });

  // Category select dropdown
  elements.categorySelect.addEventListener("change", (e) => {
    setCategory(e.target.value);
  });

  // Category pills delegation
  elements.categoryPills.addEventListener("click", (e) => {
    const pill = e.target.closest(".pill");
    if (!pill) return;
    const cat = pill.getAttribute("data-category");
    if (cat) {
      setCategory(cat);
    }
  });

  // Card click event delegation (Copy and Favorite buttons)
  elements.quotesGrid.addEventListener("click", (e) => {
    // Check Copy button
    const copyBtn = e.target.closest(".card-copy-btn");
    if (copyBtn) {
      const quoteText = copyBtn.getAttribute("data-quote");
      const quoteAuthor = copyBtn.getAttribute("data-author");
      copyToClipboard(quoteText, quoteAuthor, copyBtn);
      return;
    }

    // Check Favorite button
    const favBtn = e.target.closest(".card-fav-btn");
    if (favBtn) {
      const quoteId = favBtn.getAttribute("data-id");
      if (!quoteId) return;
      const isAdded = toggleFavorite(quoteId);

      if (state.currentCategory === "favorites" && !isAdded) {
        // If unfavorited while in favorites view, reload list so quote disappears
        loadQuotes();
      } else {
        favBtn.classList.toggle("active", isAdded);
        favBtn.setAttribute("title", isAdded ? "Remove from favorites" : "Save to favorites");
        favBtn.setAttribute("aria-label", isAdded ? "Remove from favorites" : "Save to favorites");
        const iconSpan = favBtn.querySelector(".fav-icon");
        if (iconSpan) iconSpan.textContent = isAdded ? "❤️" : "🤍";

        // Sync spotlight card if displaying this same quote
        if (state.spotlightQuote && Number(state.spotlightQuote.id) === Number(quoteId)) {
          updateSpotlightFavButton(isAdded);
        }
      }

      showToast(isAdded ? "Quote added to favorites! ❤️" : "Quote removed from favorites 🤍");
    }
  });

  // Reset filter buttons
  elements.btnResetFilters.addEventListener("click", resetAllFilters);
  elements.btnEmptyReset.addEventListener("click", () => {
    if (state.currentCategory === "favorites" && state.searchQuery) {
      state.searchQuery = "";
      elements.searchInput.value = "";
      elements.btnClearSearch.classList.remove("visible");
      loadQuotes();
    } else {
      resetAllFilters();
    }
  });

  // Export to CSV button
  if (elements.btnExportCSV) {
    elements.btnExportCSV.addEventListener("click", () => {
      exportQuotesToCSV();
    });
  }

  /**
   * Export quotes matching current filter and search criteria to a CSV file.
   */
  async function exportQuotesToCSV() {
    try {
      const params = new URLSearchParams();
      if (state.currentCategory === "favorites") {
        const favIds = getFavorites();
        if (favIds.length === 0) {
          showToast("No favorite quotes to export");
          return;
        }
        params.append("ids", favIds.join(","));
      } else if (state.currentCategory && state.currentCategory !== "all") {
        params.append("category", state.currentCategory);
      }
      if (state.searchQuery) {
        params.append("search", state.searchQuery);
      }

      const queryString = params.toString();
      const exportUrl = `/api/quotes/export${queryString ? "?" + queryString : ""}`;

      showToast("Preparing CSV download... 📥");

      const res = await fetch(exportUrl);
      if (!res.ok) {
        throw new Error(`Export failed with status: ${res.status}`);
      }

      const blob = await res.blob();

      // Extract filename from Content-Disposition header if present
      let filename = "quotes.csv";
      const disposition = res.headers.get("Content-Disposition");
      if (disposition && disposition.includes("filename=")) {
        const matches = disposition.match(/filename="?([^";]+)"?/);
        if (matches && matches[1]) {
          filename = matches[1];
        }
      }

      // Trigger file download via temporary anchor element
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(downloadUrl);

      showToast("Quotes exported to CSV! 📥");
    } catch (err) {
      console.error("Error exporting quotes to CSV:", err);
      showToast("Failed to export quotes to CSV");
    }
  }

  // --- Initialization ---
  function init() {
    initTheme();
    updateFavoriteBadge();
    fetchCategories();
    fetchRandomQuote();
    loadQuotes();
  }

  init();
});
