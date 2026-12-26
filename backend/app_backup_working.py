from flask import Flask, jsonify, request
from flask_cors import CORS
import csv
import re
import time
import random

app = Flask(__name__)
CORS(app)

print("🚀 Tripwise backend starting...")


# ---------------- CSV LOADER ----------------
def read_csv(file_name):
    data = []
    try:
        with open(file_name, newline="", encoding="utf-8-sig") as file:
            reader = csv.DictReader(file)

            for row in reader:
                clean_row = {}
                for key, value in row.items():
                    clean_key = key.strip() if key else ""
                    clean_value = value.strip() if value else ""
                    clean_row[clean_key] = clean_value
                data.append(clean_row)

    except Exception as e:
        print(f"❌ Error reading {file_name}: {e}")

    return data


# ---------------- HELPERS ----------------
def get_value(row, *keys):
    for key in keys:
        if key in row and row[key]:
            return row[key]
    return ""


def normalize_budget(value):
    if not value:
        return "mid"

    value = value.lower()

    if value in ["low", "budget", "cheap", "economy"]:
        return "low"
    elif value in ["mid", "medium", "mid-range"]:
        return "mid"
    elif value in ["luxury", "high", "premium"]:
        return "luxury"

    return "mid"


def safe_price(value):
    try:
        return float(re.sub(r"[^\d.]", "", str(value)) or 0)
    except:
        return 0


# ---------------- FILTERS ----------------
def filter_by_city(data, city):
    result = []
    city = city.lower().strip()

    for row in data:
        city_value = get_value(row, "City", "city")
        if city_value and city_value.lower().strip() == city:
            result.append(row)

    return result


def filter_transportation(data, from_city, to_city):
    result = []
    from_city = from_city.lower().strip()
    to_city = to_city.lower().strip()

    for row in data:
        f = get_value(row, "From", "from").lower().strip()
        t = get_value(row, "To", "to").lower().strip()

        if f == from_city and t == to_city:
            result.append(row)

    return result


# ---------------- ROUTES ----------------
@app.route("/")
def home():
    return "SERVER WORKS"


@app.route("/health")
def health():
    return jsonify({"status": "ok"})