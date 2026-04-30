import csv

def read_csv(file_name):
    data = []
    with open(file_name, newline="", encoding="utf-8-sig") as file:
        reader = csv.DictReader(file)
        for row in reader:
            clean_row = {}
            for key, value in row.items():
                clean_key = key.strip()
                clean_row[clean_key] = value
            data.append(clean_row)
    return data

def filter_by_city(data, city_name):
    result = []
    for row in data:
        city_value = row.get("City") or row.get("city")
        if city_value and city_value.strip().lower() == city_name.strip().lower():
            result.append(row)
    return result

def filter_hotels_by_budget(hotels, budget_level):
    result = []

    for hotel in hotels:
        price_text = hotel["Price_per_night"].replace(",", "").strip()
        price = int(price_text)

        if budget_level == "low" and price <= 1000:
            result.append(hotel)
        elif budget_level == "mid" and 1000 < price <= 3000:
            result.append(hotel)
        elif budget_level == "luxury" and price > 3000:
            result.append(hotel)

    return result
def get_best_hotel(hotels):
    if not hotels:
        return None

    best_hotel = hotels[0]

    for hotel in hotels:
        current_rating = float(hotel["Rating"])
        best_rating = float(best_hotel["Rating"])

        if current_rating > best_rating:
            best_hotel = hotel

    return best_hotel

# Read files
attractions = read_csv("attractions.csv")
hotels = read_csv("hotels.csv")
restaurants = read_csv("restaurants.csv")
transportation = read_csv("transportation.csv")

# User choices (test values for now)
city = "Cairo"
days = 3
budget = "mid"   # low / mid / luxury

# Filter data
city_attractions = filter_by_city(attractions, city)
city_hotels = filter_by_city(hotels, city)
city_restaurants = filter_by_city(restaurants, city)

budget_hotels = filter_hotels_by_budget(city_hotels, budget)

# Print results
print(f"\nAttractions in {city}:")
for item in city_attractions:
    print("-", item["Attraction Name"])

print(f"\nHotels in {city} ({budget} budget):")
for item in budget_hotels:
    print("-", item["Hotel"], "-", item["Price_per_night"], "EGP")

print(f"\nRestaurants in {city}:")
for item in city_restaurants:
    print("-", item["Restaurant Name"])

# Simple itinerary
print("\n--- SIMPLE ITINERARY ---")
for i in range(min(days, len(city_attractions))):
    attraction = city_attractions[i]
    print(f"Day {i+1}: Visit {attraction['Attraction Name']}")