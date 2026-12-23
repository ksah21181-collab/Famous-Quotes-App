# 💬 Famous Quotes Web Application

A clean, modern, and beginner-friendly web application built with **Python Flask**, **HTML5**, **CSS3**, and **vanilla JavaScript**. It showcases timeless quotes from renowned historical thinkers, scientists, leaders, and philosophers, featuring an interactive random quote spotlight, real-time debounced search, category filtering, one-click clipboard copying, and a persistent Dark/Light theme.

---

## 📋 Table of Contents

- [Features](#-features)
- [Technologies Used](#-technologies-used)
- [Project Folder Structure](#-project-folder-structure)
- [Installation and Setup](#-installation-and-setup)
- [How to Run the Application Locally](#-how-to-run-the-application-locally)
- [Available API Endpoints](#-available-api-endpoints)
- [How to Run the Tests](#-how-to-run-the-tests)
- [How to Add or Edit Quotes](#-how-to-add-or-edit-quotes)

---

## ✨ Features

- **Spotlight Hero Section**: Highlights a featured quote at the top of the page with stylish quotation mark typography, author citation, and category badge.
- **Random Quote Generator**: Click the **"New Random Quote"** button to fetch a fresh quote instantly with a smooth fade animation—no page reload required.
- **Favorites & Bookmarks**: Save and unsave favorite quotes with a single click using the heart icon button (`❤️` / `🤍`) on any quote card or the spotlight card. Favorites are persisted across page refreshes in browser `localStorage`.
- **Favorites Filter**: Filter your collection with the **"❤️ Favorites"** filter pill or dropdown option, complete with a live badge counter showing your total saved quotes. Supports searching within favorites, exporting only favorite quotes, and graceful empty states.
- **Live Search with Debounce & Keyword Highlighting**: Filter quotes in real time by author name (e.g., *Einstein*, *Socrates*, *Jobs*) or quote keywords (e.g., *code*, *habit*, *dream*). Features safe real-time keyword highlighting across matching quote bodies and author names, alongside a 250ms debounce delay to optimize network performance.
- **Category Filter Pills & Dropdown**: Instantly browse quotes across 8 curated categories (*Inspiration, Philosophy, Science, Life, Technology, Leadership, Humor, Wisdom*).
- **One-Click Clipboard Copy**: Click the copy button on the spotlight card or any quote card to copy `"Quote text" — Author` directly to your clipboard, complete with an animated `"✓ Copied!"` indicator and a temporary toast notification.
- **Export to CSV**: Download all, category-filtered, or favorited quotes into an RFC 4180-compliant CSV file via the "Export to CSV" button. Handles special characters (commas, quotes, newlines) and includes a UTF-8 BOM for out-of-the-box compatibility with Microsoft Excel, Google Sheets, and spreadsheet applications.
- **Light & Dark Theme Switcher**: Toggle effortlessly between dark and light modes using the header theme button. The user's preference is automatically remembered using `localStorage`.
- **Responsive Card Grid**: Built using modern CSS Grid with fluid autofill columns, providing a seamless browsing experience across desktop, tablet, and mobile devices.
- **Graceful Empty State**: Displays a friendly message and a one-click reset button when search queries yield no results or when no favorites have been saved yet.
- **Lightweight JSON Data Store**: Stored in a portable `quotes.json` file—no SQL or external database configuration needed.

---

## 🛠️ Technologies Used

- **Backend**:
  - **Python 3.8+**
  - **Flask (>= 3.0.0)**: Lightweight WSGI web framework for route handling and REST API endpoints.
  - **unittest**: Python standard library test framework for automated testing.
- **Frontend**:
  - **HTML5**: Semantic elements (`<header>`, `<main>`, `<section>`, `<article>`, `<blockquote>`, `<cite>`).
  - **CSS3**: CSS Custom Properties (variables) for theme management, Flexbox, and CSS Grid.
  - **Vanilla JavaScript (ES6+)**: Modern `fetch()` API, DOM manipulation, event delegation, and asynchronous debouncing—without external libraries or frameworks.
- **Data**:
  - **JSON**: Simple, flat-file data persistence for quote records.

---

## 📁 Project Folder Structure

```
famous-quotes-app/
│
├── app.py                  # Flask web server, route handling & REST API logic
├── quotes.json             # Curated dataset of 32 quotes across 8 categories
├── requirements.txt        # Python package dependencies (Flask)
├── README.md               # Complete project documentation and guide
│
├── static/                 # Static frontend assets
│   ├── css/
│   │   └── style.css       # Layout, styling, CSS variables & animations
│   └── js/
│       └── app.js          # Pure vanilla JavaScript (Fetch API, DOM rendering)
│
├── templates/              # Jinja2 HTML templates
│   └── index.html          # Semantic HTML5 single-page interface
│
└── tests/                  # Automated test suite
    └── test_app.py         # 27 unit tests for Flask routes, REST API, CSV export, search & favorites
```

---

## ⚙️ Installation and Setup

### 1. Prerequisites
Ensure you have **Python 3.8 or higher** installed:
```powershell
python --version
```

### 2. Navigate to Project Directory
```powershell
cd "famous-quotes-app"
```

### 3. (Optional) Create and Activate a Virtual Environment
It is good practice to isolate Python dependencies:

- **Windows (PowerShell)**:
  ```powershell
  python -m venv venv
  .\venv\Scripts\Activate.ps1
  ```
- **macOS / Linux**:
  ```bash
  python3 -m venv venv
  source venv/bin/activate
  ```

### 4. Install Dependencies
Install Flask using the provided `requirements.txt`:
```powershell
pip install -r requirements.txt
```

---

## 🚀 How to Run the Application Locally

1. Start the Flask development server:
   ```powershell
   python app.py
   ```

2. Open your web browser and navigate to:
   ```
   http://127.0.0.1:5000
   ```

3. Press `CTRL + C` in your terminal to stop the server when finished.

---

## 🔌 Available API Endpoints

The Flask backend provides RESTful JSON endpoints for programmatic access:

| Endpoint | Method | Query Parameters | Description |
|---|---|---|---|
| `/` | `GET` | *None* | Renders the primary HTML user interface. |
| `/api/quotes` | `GET` | `search`, `category`, `author`, `ids` | Returns an array of matching quote objects (supports ID filtering for favorites). |
| `/api/quotes/random` | `GET` | `category` *(optional)* | Returns a single random quote (optionally filtered by category). |
| `/api/quotes/export` | `GET` | `search`, `category`, `author`, `ids` | Exports matching quotes as a downloadable CSV file (`text/csv`). |
| `/api/categories` | `GET` | *None* | Returns an alphabetically sorted list of unique categories. |
| `/api/authors` | `GET` | *None* | Returns an alphabetically sorted list of unique authors. |

### Sample API Responses

#### 1. Retrieve a Random Quote (`GET /api/quotes/random`)
```json
{
  "success": true,
  "quote": {
    "id": 1,
    "quote": "The only way to do great work is to love what you do.",
    "author": "Steve Jobs",
    "category": "Inspiration",
    "year": 2005
  }
}
```

#### 2. Search Quotes (`GET /api/quotes?search=einstein`)
```json
{
  "success": true,
  "count": 3,
  "quotes": [
    {
      "id": 2,
      "quote": "In the middle of difficulty lies opportunity.",
      "author": "Albert Einstein",
      "category": "Science",
      "year": 1930
    }
  ]
}
```

#### 3. List Categories (`GET /api/categories`)
```json
{
  "success": true,
  "count": 8,
  "categories": [
    "Humor",
    "Inspiration",
    "Leadership",
    "Life",
    "Philosophy",
    "Science",
    "Technology",
    "Wisdom"
  ]
}
```

#### 4. Export Quotes to CSV (`GET /api/quotes/export?category=Science`)
```text
HTTP/1.1 200 OK
Content-Type: text/csv; charset=utf-8
Content-Disposition: attachment; filename="quotes_science.csv"

id,quote,author,category,year
2,"In the middle of difficulty lies opportunity.","Albert Einstein",Science,1930
14,"Nothing in life is to be feared, it is only to be understood.","Marie Curie",Science,1903
...
```

---

## 🧪 How to Run the Tests

The project includes an automated test suite located in `tests/test_app.py` covering route rendering, query filtering, favorites ID filtering, CSV export, random quote selection, and client JS integration.

To run all unit tests:
```powershell
python -m unittest discover -s tests -p "test_*.py" -v
```

### Expected Output
```text
test_api_404_returns_json (test_app.FamousQuotesTestCase.test_api_404_returns_json) ... ok
test_client_js_contains_clipboard_implementation (test_app.FamousQuotesTestCase.test_client_js_contains_clipboard_implementation) ... ok
test_client_js_contains_favorites_implementation (test_app.FamousQuotesTestCase.test_client_js_contains_favorites_implementation) ... ok
test_client_js_contains_search_highlighting_implementation (test_app.FamousQuotesTestCase.test_client_js_contains_search_highlighting_implementation) ... ok
test_css_contains_search_highlight_styling (test_app.FamousQuotesTestCase.test_css_contains_search_highlight_styling) ... ok
test_export_csv_all_quotes (test_app.FamousQuotesTestCase.test_export_csv_all_quotes) ... ok
test_export_csv_handles_special_characters (test_app.FamousQuotesTestCase.test_export_csv_handles_special_characters) ... ok
test_export_csv_with_author_filter (test_app.FamousQuotesTestCase.test_export_csv_with_author_filter) ... ok
test_export_csv_with_category_filter (test_app.FamousQuotesTestCase.test_export_csv_with_category_filter) ... ok
test_export_csv_with_ids_filter (test_app.FamousQuotesTestCase.test_export_csv_with_ids_filter) ... ok
test_export_csv_with_search_filter (test_app.FamousQuotesTestCase.test_export_csv_with_search_filter) ... ok
test_filter_by_author (test_app.FamousQuotesTestCase.test_filter_by_author) ... ok
test_filter_by_category (test_app.FamousQuotesTestCase.test_filter_by_category) ... ok
test_filter_by_ids (test_app.FamousQuotesTestCase.test_filter_by_ids) ... ok
test_filter_by_ids_and_search (test_app.FamousQuotesTestCase.test_filter_by_ids_and_search) ... ok
test_filter_by_invalid_or_nonexistent_ids (test_app.FamousQuotesTestCase.test_filter_by_invalid_or_nonexistent_ids) ... ok
test_get_all_quotes (test_app.FamousQuotesTestCase.test_get_all_quotes) ... ok
test_get_authors (test_app.FamousQuotesTestCase.test_get_authors) ... ok
test_get_categories (test_app.FamousQuotesTestCase.test_get_categories) ... ok
test_get_random_quote (test_app.FamousQuotesTestCase.test_get_random_quote) ... ok
test_homepage_has_clipboard_copy_elements (test_app.FamousQuotesTestCase.test_homepage_has_clipboard_copy_elements) ... ok
test_homepage_has_export_csv_button (test_app.FamousQuotesTestCase.test_homepage_has_export_csv_button) ... ok
test_homepage_has_favorites_ui_elements (test_app.FamousQuotesTestCase.test_homepage_has_favorites_ui_elements) ... ok
test_homepage_loads (test_app.FamousQuotesTestCase.test_homepage_loads) ... ok
test_random_quote_nonexistent_category (test_app.FamousQuotesTestCase.test_random_quote_nonexistent_category) ... ok
test_random_quote_with_category (test_app.FamousQuotesTestCase.test_random_quote_with_category) ... ok
test_search_by_keyword (test_app.FamousQuotesTestCase.test_search_by_keyword) ... ok

----------------------------------------------------------------------
Ran 27 tests in 0.095s

OK
```

---

## 💡 How to Add or Edit Quotes

You can add quotes anytime by modifying `quotes.json`:

```json
{
  "id": 33,
  "quote": "Your inspiring quote text here.",
  "author": "Author Name",
  "category": "Inspiration",
  "year": 2024
}
```

Simply save the file and refresh your browser. The new quote and category will appear in the search, random generator, and category filters automatically!
