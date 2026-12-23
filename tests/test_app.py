"""
Unit tests for the Famous Quotes web application.
Tests Flask routes, REST API endpoints, filtering, and edge cases.
"""

import unittest
import json
import os
import sys
import csv
import io

# Add parent directory to path so app can be imported
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app import app


class FamousQuotesTestCase(unittest.TestCase):
    """Test suite for Famous Quotes Flask application."""

    def setUp(self):
        """Set up test client before each test."""
        app.config["TESTING"] = True
        self.client = app.test_client()

    def test_homepage_loads(self):
        """Verify the homepage renders HTML successfully with status 200."""
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        self.assertIn(b"Famous Quotes", response.data)
        self.assertIn(b"New Random Quote", response.data)

    def test_get_all_quotes(self):
        """Verify GET /api/quotes returns all quotes."""
        response = self.client.get("/api/quotes")
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertTrue(data.get("success"))
        self.assertGreater(data.get("count", 0), 20)
        self.assertIsInstance(data.get("quotes"), list)

    def test_get_random_quote(self):
        """Verify GET /api/quotes/random returns a single valid quote."""
        response = self.client.get("/api/quotes/random")
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertTrue(data.get("success"))
        quote = data.get("quote")
        self.assertIn("quote", quote)
        self.assertIn("author", quote)
        self.assertIn("category", quote)

    def test_filter_by_category(self):
        """Verify category filtering works accurately."""
        response = self.client.get("/api/quotes?category=Philosophy")
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertTrue(data.get("success"))
        quotes = data.get("quotes")
        self.assertGreater(len(quotes), 0)
        for q in quotes:
            self.assertEqual(q.get("category").lower(), "philosophy")

    def test_filter_by_author(self):
        """Verify author filtering works accurately."""
        response = self.client.get("/api/quotes?author=Einstein")
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertTrue(data.get("success"))
        quotes = data.get("quotes")
        self.assertGreater(len(quotes), 0)
        for q in quotes:
            self.assertIn("einstein", q.get("author").lower())

    def test_search_by_keyword(self):
        """Verify keyword search in quote text."""
        response = self.client.get("/api/quotes?search=habit")
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertTrue(data.get("success"))
        quotes = data.get("quotes")
        self.assertGreater(len(quotes), 0)
        self.assertTrue(any("habit" in q.get("quote").lower() for q in quotes))

    def test_random_quote_with_category(self):
        """Verify random quote endpoint filtered by category."""
        response = self.client.get("/api/quotes/random?category=Science")
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertTrue(data.get("success"))
        self.assertEqual(data["quote"]["category"].lower(), "science")

    def test_random_quote_nonexistent_category(self):
        """Verify random quote with invalid category returns 404."""
        response = self.client.get("/api/quotes/random?category=NonExistentCategoryXYZ")
        self.assertEqual(response.status_code, 404)
        data = json.loads(response.data)
        self.assertFalse(data.get("success"))

    def test_get_categories(self):
        """Verify categories endpoint returns unique sorted list."""
        response = self.client.get("/api/categories")
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertTrue(data.get("success"))
        categories = data.get("categories")
        self.assertIsInstance(categories, list)
        self.assertIn("Inspiration", categories)
        self.assertIn("Philosophy", categories)
        # Check sorted
        self.assertEqual(categories, sorted(categories))

    def test_get_authors(self):
        """Verify authors endpoint returns unique sorted list."""
        response = self.client.get("/api/authors")
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertTrue(data.get("success"))
        authors = data.get("authors")
        self.assertIsInstance(authors, list)
        self.assertIn("Albert Einstein", authors)
        self.assertEqual(authors, sorted(authors))

    def test_api_404_returns_json(self):
        """Verify accessing an unknown API route returns 404 with JSON."""
        response = self.client.get("/api/nonexistent_endpoint")
        self.assertEqual(response.status_code, 404)
        data = json.loads(response.data)
        self.assertFalse(data.get("success"))

    def test_homepage_has_export_csv_button(self):
        """Verify the homepage contains the Export to CSV button."""
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        self.assertIn(b"btn-export-csv", response.data)
        self.assertIn(b"Export to CSV", response.data)

    def test_export_csv_all_quotes(self):
        """Verify GET /api/quotes/export returns all quotes in CSV format."""
        response = self.client.get("/api/quotes/export")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.mimetype, "text/csv")
        self.assertIn('filename="quotes.csv"', response.headers.get("Content-Disposition", ""))

        content = response.data.decode("utf-8-sig")
        reader = list(csv.reader(io.StringIO(content)))
        self.assertGreater(len(reader), 1)

        header = reader[0]
        self.assertEqual(header, ["id", "quote", "author", "category", "year"])

        # Check total rows match the quotes count
        api_quotes = json.loads(self.client.get("/api/quotes").data)["quotes"]
        self.assertEqual(len(reader) - 1, len(api_quotes))

    def test_export_csv_with_category_filter(self):
        """Verify CSV export filtered by category."""
        response = self.client.get("/api/quotes/export?category=Science")
        self.assertEqual(response.status_code, 200)
        self.assertIn('filename="quotes_science.csv"', response.headers.get("Content-Disposition", ""))

        content = response.data.decode("utf-8-sig")
        reader = list(csv.reader(io.StringIO(content)))
        header = reader[0]
        self.assertEqual(header, ["id", "quote", "author", "category", "year"])

        rows = reader[1:]
        self.assertGreater(len(rows), 0)
        for row in rows:
            self.assertEqual(row[3].lower(), "science")

    def test_export_csv_with_search_filter(self):
        """Verify CSV export filtered by keyword search."""
        response = self.client.get("/api/quotes/export?search=Einstein")
        self.assertEqual(response.status_code, 200)

        content = response.data.decode("utf-8-sig")
        reader = list(csv.reader(io.StringIO(content)))
        rows = reader[1:]
        self.assertGreater(len(rows), 0)
        for row in rows:
            self.assertTrue(
                "einstein" in row[1].lower() or "einstein" in row[2].lower()
            )

    def test_export_csv_with_author_filter(self):
        """Verify CSV export filtered by author name."""
        response = self.client.get("/api/quotes/export?author=Jobs")
        self.assertEqual(response.status_code, 200)

        content = response.data.decode("utf-8-sig")
        reader = list(csv.reader(io.StringIO(content)))
        rows = reader[1:]
        self.assertGreater(len(rows), 0)
        for row in rows:
            self.assertIn("jobs", row[2].lower())

    def test_export_csv_handles_special_characters(self):
        """Verify special characters, commas, and quotes are properly escaped."""
        response = self.client.get("/api/quotes/export")
        self.assertEqual(response.status_code, 200)

        content = response.data.decode("utf-8-sig")
        reader = list(csv.reader(io.StringIO(content)))
        for row in reader:
            self.assertEqual(len(row), 5, f"Malformed row structure: {row}")

        # Aristotle quote contains commas
        aristotle_quotes = [r for r in reader[1:] if "Aristotle" in r[2]]
        self.assertGreater(len(aristotle_quotes), 0)
        self.assertIn(",", aristotle_quotes[0][1])

    def test_homepage_has_clipboard_copy_elements(self):
        """Verify the homepage contains the Copy to Clipboard UI elements."""
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        self.assertIn(b"btn-copy-spotlight", response.data)
        self.assertIn(b"Copy Quote", response.data)
        self.assertIn(b'id="toast"', response.data)

    def test_client_js_contains_clipboard_implementation(self):
        """Verify the client JS implements clipboard copy with fallback and event bindings."""
        with self.client.get("/static/js/app.js") as response:
            self.assertEqual(response.status_code, 200)
            js_content = response.data.decode("utf-8")
            self.assertIn("copyToClipboard", js_content)
            self.assertIn("navigator.clipboard.writeText", js_content)
            self.assertIn('document.execCommand("copy")', js_content)
            self.assertIn("btnCopySpotlight", js_content)
            self.assertIn("card-copy-btn", js_content)
            self.assertIn("Quote copied to clipboard!", js_content)

    def test_filter_by_ids(self):
        """Verify quotes endpoint filters correctly by a list of IDs."""
        response = self.client.get("/api/quotes?ids=1,3")
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertTrue(data.get("success"))
        self.assertEqual(data.get("count"), 2)
        returned_ids = {q.get("id") for q in data.get("quotes")}
        self.assertEqual(returned_ids, {1, 3})

    def test_filter_by_invalid_or_nonexistent_ids(self):
        """Verify quotes endpoint handles nonexistent or non-numeric IDs gracefully."""
        # Nonexistent ID
        response = self.client.get("/api/quotes?ids=99999")
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertTrue(data.get("success"))
        self.assertEqual(data.get("count"), 0)
        self.assertEqual(data.get("quotes"), [])

        # Non-numeric ID
        response_invalid = self.client.get("/api/quotes?ids=abc,xyz")
        self.assertEqual(response_invalid.status_code, 200)
        data_invalid = json.loads(response_invalid.data)
        self.assertTrue(data_invalid.get("success"))
        self.assertEqual(data_invalid.get("count"), 0)

    def test_filter_by_ids_and_search(self):
        """Verify combining IDs filter with search keyword works correctly."""
        # Quote 1 is Steve Jobs, Quote 2 is Albert Einstein
        response = self.client.get("/api/quotes?ids=1,2&search=Einstein")
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertTrue(data.get("success"))
        self.assertEqual(data.get("count"), 1)
        self.assertEqual(data["quotes"][0]["id"], 2)

    def test_export_csv_with_ids_filter(self):
        """Verify exporting quotes with IDs filter generates quotes_favorites.csv."""
        response = self.client.get("/api/quotes/export?ids=1,2")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.mimetype, "text/csv")
        self.assertIn('filename="quotes_favorites.csv"', response.headers.get("Content-Disposition", ""))

        content = response.data.decode("utf-8-sig")
        reader = list(csv.reader(io.StringIO(content)))
        self.assertEqual(len(reader), 3)  # header + 2 quotes
        exported_ids = {int(r[0]) for r in reader[1:]}
        self.assertEqual(exported_ids, {1, 2})

    def test_homepage_has_favorites_ui_elements(self):
        """Verify the homepage renders Favorites filter pills and spotlight favorite elements."""
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        self.assertIn(b"btn-fav-spotlight", response.data)
        self.assertIn(b"pill-favorites", response.data)
        self.assertIn(b"fav-count", response.data)
        self.assertIn(b'value="favorites"', response.data)

    def test_client_js_contains_favorites_implementation(self):
        """Verify client JS implements localStorage favorites persistence and event bindings."""
        with self.client.get("/static/js/app.js") as response:
            self.assertEqual(response.status_code, 200)
            js_content = response.data.decode("utf-8")
            self.assertIn("quotes-favorites", js_content)
            self.assertIn("localStorage.getItem", js_content)
            self.assertIn("localStorage.setItem", js_content)
            self.assertIn("getFavorites", js_content)
            self.assertIn("toggleFavorite", js_content)
            self.assertIn("isFavorite", js_content)
            self.assertIn("card-fav-btn", js_content)
            self.assertIn("btnFavSpotlight", js_content)
            self.assertIn("updateFavoriteBadge", js_content)
            self.assertIn("updateSpotlightFavButton", js_content)

    def test_client_js_contains_search_highlighting_implementation(self):
        """Verify client JS implements safe search keyword highlighting with XSS protection."""
        with self.client.get("/static/js/app.js") as response:
            self.assertEqual(response.status_code, 200)
            js_content = response.data.decode("utf-8")
            self.assertIn("highlightMatch", js_content)
            self.assertIn("escapeRegExp", js_content)
            self.assertIn('mark class="highlight"', js_content)
            self.assertIn("escapeHTML", js_content)
            self.assertIn("highlightMatch(item.quote, state.searchQuery)", js_content)
            self.assertIn("highlightMatch(item.author, state.searchQuery)", js_content)

    def test_css_contains_search_highlight_styling(self):
        """Verify CSS contains styling for mark.highlight in both light and dark modes."""
        with self.client.get("/static/css/style.css") as response:
            self.assertEqual(response.status_code, 200)
            css_content = response.data.decode("utf-8")
            self.assertIn("mark.highlight", css_content)
            self.assertIn('[data-theme="dark"] mark.highlight', css_content)


if __name__ == "__main__":
    unittest.main()
