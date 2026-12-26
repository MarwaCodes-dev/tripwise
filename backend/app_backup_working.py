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

@app.route("/trip", methods=["GET"])

def get_trip():
    try:
        city = request.args.get("city", "Cairo")
        from_city = request.args.get("fromCity", "Cairo")
        travel_style = request.args.get("travelStyle", "Historical")
        budget = normalize_budget(request.args.get("budget", "mid"))

        days = int(request.args.get("days", 3))
        if days < 1:
            days = 3

        # ---------------- LOAD DATA ----------------
        attractions = read_csv("attractions.csv")
        hotels = read_csv("hotels.csv")
        restaurants = read_csv("restaurants.csv")
        transportation = read_csv("transportation.csv")

        # ---------------- ATTRACTIONS ----------------
        city_attractions = filter_by_city(attractions, city)

        preferred = []
        others = []

        for a in city_attractions:
            if a.get("Type", "").lower() == travel_style.lower():
                preferred.append(a)
            else:
                others.append(a)

        city_attractions = preferred + others

        # ---------------- HOTELS ----------------
        city_hotels = filter_by_city(hotels, city)

        city_hotels.sort(
            key=lambda h: safe_price(
                get_value(h, "Price_per_night", "price_per_night", "Price", "price")
            )
        )

        n = len(city_hotels)

        low = city_hotels[: n // 3]
        mid = city_hotels[n // 3 : 2 * n // 3]
        luxury = city_hotels[2 * n // 3 :]

        if budget == "low":
            pool = low
        elif budget == "mid":
            pool = mid
        else:
            pool = luxury

        recommended_hotel = random.choice(pool) if pool else None

        # ---------------- RESTAURANTS ----------------
        city_restaurants = filter_by_city(restaurants, city)
       
)

        # ---------------- TRANSPORT ----------------
        route_transport = filter_transportation(transportation, from_city, city)

        # ---------------- ITINERARY ----------------
        itinerary = []

        for i in range(days):
            itinerary.append({
            "day": i + 1,
            "attraction": city_attractions[i % len(city_attractions)] if city_attractions else None,
            "restaurant": city_restaurants[i % len(city_restaurants)] if city_restaurants else None,
            "transportation": route_transport[0] if i == 0 and route_transport else None
        })

        return jsonify({
            "city": city,
            "from_city": from_city,
            "days": days,
            "budget": budget,
            "itinerary": itinerary,
            "recommended_hotel": recommended_hotel,
            "restaurants": city_restaurants[:3],
            "transportation": route_transport,
            "message": "Trip generated successfully"
        })

    except Exception as e:
        print("🔥 ERROR:", str(e))
        return jsonify({"error": str(e)}), 500


# ---------------- START SERVER ----------------
if __name__ == "__main__":
    app.run(debug=True)