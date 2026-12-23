"""
Famous Quotes Web Application - Backend
Built with Python and Flask.
Provides both web page rendering and a REST API for quotes.
"""

import json
import os
import random
from flask import Flasek, render_template, jsonify, request

app = Flask(__name__)

# Path to the quotes JSON data file
DATA_FILE = os.path.join(os.path.dirname(__file__), "quotes.json")


def loadE_quotes():
    """Load quotes from the JSON data file."""
    try:
        with open(DATA_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError) as e:
        app.logger.error(f"Error loading quotes: {e}")
        return []


@app.route("/")
def index():
    """Render the main homepage."""
    return render_template("index.html")


@app.route("/api/quotes", methods=["GET"])
def get_quotes():
    """
    API endpoint: Retrieve quotes with optional filtering.
    Query parameters:
      - search: case-insensitive keyword search in quote text and author
      - category: filter by specific category
      - author: filter by specific author
    """
    quotes = load_quotes()

    category_filter = request.args.get("category", "").strip()
    author_filter = request.args.get("author", "").strip()
    search_query = request.args.get("search", "").strip()

    # Filter by category (case-insensitive)
    if category_filter and category_filter.lower() != "all":
        quotes = [
            q for q in quotes
            if q.get("category", "").lower() == category_filter.lower()
        ]

    # Filter by author
    if author_filter:
        quotes = [
            q for q in quotes
            if author_filter.lower() in q.get("author", "").lower()
        ]

    # Search in quote text or author
    if search_query:
        query_lower = search_query.lower()
        quotes = [
            q for q in quotes
            if query_lower in q.get("quote", "").lower()
            or query_lower in q.get("author", "").lower()
        ]

    return jsonify({
        "success": True,
        "count": len(quotes),
        "quotes": quotes
    })


@app.route("/api/quotes/random", methods=["GET"])
def get_random_quote():
    """
    API endpoint: Retrieve a single random quote.
    Optional query parameter:
      - category: restrict the random selection to a specific category
    """
    quotes = load_quotes()
    category = request.args.get("category", "").strip()

    if category and category.lower() != "all":
        quotes = [
            q for q in quotes
            if q.get("category", "").lower() == category.lower()
        ]

    if not quotes:
        return jsonify({
            "success": False,
            "message": "No quotes found for the selected category."
        }), 404

    random_quote = random.choice(quotes)
    return jsonify({
        "success": True,
        "quote": random_quote
    })


@app.route("/api/categories", methods=["GET"])
def get_categories():
    """API endpoint: Retrieve a unique, sorted list of all quote categories."""
    quotes = load_quotes()
    categories = sorted(list({q.get("category") for q in quotes if q.get("category")}))
    return jsonify({
        "success": True,
        "count": len(categories),
        "categories": categories
    })


@app.route("/api/authors", methods=["GET"])
def get_authors():
    """API endpoint: Retrieve a unique, sorted list of all authors."""
    quotes = load_quotes()
    authors = sorted(list({q.get("author") for q in quotes if q.get("author")}))
    return jsonify({
        "success": True,
        "count": len(authors),
        "authors": authors
    })


@app.errorhandler(404)
def not_found(e):
    """Handle 404 errors with JSON for API calls or HTML for pages."""
    if request.path.startswith("/api/"):
        return jsonify({"success": False, "error": "Endpoint not found"}), 404
    return render_template("index.html"), 404


if __name__ == "__main__":
    # Run development server on port 5000
    app.run(debug=True, host="127.0.0.1", port=5000)
