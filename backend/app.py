from flask import Flask, jsonify, request
from flask_cors import CORS
import csv
import re
import time

app = Flask(__name__)
CORS(app)


def read_csv(file_name):
    data = []
    with open(file_name, newline="", encoding="utf-8-sig") as file:
        reader = csv.DictReader(file)
        for row in reader:
            clean_row = {}
            for key, value in row.items():
                clean_key = key.strip() if key else ""
                clean_value = value.strip() if value else ""
                clean_row[clean_key] = clean_value
            data.append(clean_row)
    return data


def get_value(row, *possible_keys):
    for key in possible_keys:
        if key in row and row[key]:
            return row[key]
    return ""


def filter_by_city(data, city_name):
    result = []
    city_name = city_name.strip().lower()

    for row in data:
        city_value = get_value(row, "City", "city")
        if city_value and city_value.strip().lower() == city_name:
            result.append(row)

    return result


def filter_transportation_by_route(data, from_city, to_city):
    result = []

    from_city = from_city.strip().lower()
    to_city = to_city.strip().lower()

    for row in data:
        row_from = get_value(row, "From", "from").strip().lower()
        row_to = get_value(row, "To", "to").strip().lower()

        if row_from == from_city and row_to == to_city:
            result.append(row)

    return result


def normalize_budget(budget_value):
    if not budget_value:
        return "mid"

    value = budget_value.strip().lower()

    if value in ["low", "budget", "cheap", "economy"]:
        return "low"
    elif value in ["mid", "mid-range", "medium", "moderate"]:
        return "mid"
    elif value in ["luxury", "high", "premium", "expensive"]:
        return "luxury"

    return "mid"


def parse_price(price_text):
    if not price_text:
        return None

    cleaned = re.sub(r"[^\d.]", "", price_text)

    if not cleaned:
        return None

    try:
        return float(cleaned)
    except ValueError:
        return None


def filter_hotels_by_budget(hotels, budget_level):
    result = []

    for hotel in hotels:
        price_text = get_value(
            hotel,
            "Price_per_night", "price_per_night",
            "Price", "price"
        )
        price = parse_price(price_text)

        if price is None:
            continue

        if budget_level == "low" and price <= 1000:
            result.append(hotel)
        elif budget_level == "mid" and 1000 < price <= 3000:
            result.append(hotel)
        elif budget_level == "luxury" and price > 3000:
            result.append(hotel)

    return result


def safe_float(value, default=0.0):
    try:
        return float(str(value).strip())
    except (ValueError, TypeError):
        return default


def get_best_hotel(hotels):
    if not hotels:
        return None

    best_hotel = hotels[0]
    best_rating = safe_float(get_value(best_hotel, "Rating", "rating"))

    for hotel in hotels[1:]:
        current_rating = safe_float(get_value(hotel, "Rating", "rating"))
        if current_rating > best_rating:
            best_hotel = hotel
            best_rating = current_rating

    return best_hotel


@app.route("/trip", methods=["GET"])

def get_trip():
    start = time.time()
    try:
        city = request.args.get("city", "Cairo").strip()
        from_city = request.args.get("fromCity", "Cairo").strip()
        travel_style = request.args.get("travelStyle", "Historical").strip()
        budget_raw = request.args.get("budget", "mid")
        budget = normalize_budget(budget_raw)

        days_raw = request.args.get("days", "3")
        try:
            days = int(days_raw)
            if days < 1:
                days = 3
        except ValueError:
            days = 3

        attractions = read_csv("attractions.csv")
        hotels = read_csv("hotels.csv")
        restaurants = read_csv("restaurants.csv")
        transportation = read_csv("transportation.csv")

        city_attractions = filter_by_city(attractions, city)
            # AI: prioritize attractions based on travel style
        preferred = []
        others = []

        for attraction in city_attractions:
                        if attraction.get("Type", "").lower() == travel_style.lower():
                            preferred.append(attraction)
                        else:
                            others.append(attraction)

        city_attractions = preferred + others
                            
                            
        city_hotels = filter_by_city(hotels, city)
        city_restaurants = filter_by_city(restaurants, city)

        # هنا بنجيب وسائل النقل حسب route:
        # من المدينة اللي المستخدم جاي منها -> إلى المدينة المختارة
        route_transportation = filter_transportation_by_route(
            transportation, from_city, city
        )
        print("TRIP TOOK:", time.time() - start)

        print("city:", city)
        print("from_city:", from_city)
        print("budget raw:", budget_raw)
        print("budget normalized:", budget)
        print("days:", days)
        print("city_attractions count:", len(city_attractions))
        print("city_hotels count:", len(city_hotels))
        print("city_restaurants count:", len(city_restaurants))
        print("route_transportation count:", len(route_transportation))

        budget_hotels = filter_hotels_by_budget(city_hotels, budget)

        if budget_hotels:
            recommended_hotel = get_best_hotel(budget_hotels)
        elif city_hotels:
            recommended_hotel = get_best_hotel(city_hotels)
        else:
            recommended_hotel = None

        itinerary = []

        if city_attractions:
            for i in range(days):
                attraction = city_attractions[i % len(city_attractions)]
                restaurant = (
                    city_restaurants[i % len(city_restaurants)]
                    if city_restaurants else None
                )

                # بنحط وسيلة السفر بين المدن في اليوم الأول فقط
                transport = (
                    route_transportation[0]
                    if i == 0 and route_transportation
                    else None
                )

                itinerary.append({
                    "day": i + 1,
                    "attraction": attraction,
                    "restaurant": restaurant,
                    "transportation": transport
                })

        print("itinerary count:", len(itinerary))
        print("itinerary:", itinerary)
        

        return jsonify({
            "city": city,
            "from_city": from_city,
            "days": days,
            "budget": budget,
            "itinerary": itinerary,
            "recommended_hotel": recommended_hotel,
            "restaurants": city_restaurants[:3],
            "transportation": route_transportation,
            "message": "Trip generated successfully" if itinerary else f"No attractions found for {city}"
        })

    except Exception as e:
        print("ERROR IN /trip:", str(e))
        return jsonify({
            "error": str(e),
            "message": "Something went wrong while generating the trip."
        }), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000,debug=True)