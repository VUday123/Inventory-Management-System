import mysql.connector
import bcrypt
import random
from datetime import datetime, timedelta

print("=" * 60)
print("  InvenTrack — Full Database Setup")
print("=" * 60)

# ── Connect ────────────────────────────────────────────────────────────────────
conn = mysql.connector.connect(
    host="localhost", port=3306,
    user="root", password="MyNewPassword123",
    database="inventory_db"
)
cur = conn.cursor()

# ── Step 1: Clear everything and start fresh ───────────────────────────────────
print("\n[1/5] Clearing existing data...")
cur.execute("SET FOREIGN_KEY_CHECKS = 0")
cur.execute("TRUNCATE TABLE transactions")
cur.execute("TRUNCATE TABLE products")
cur.execute("TRUNCATE TABLE suppliers")
cur.execute("TRUNCATE TABLE users")
cur.execute("SET FOREIGN_KEY_CHECKS = 1")
conn.commit()
print("      ✅ Tables cleared")

# ── Step 2: Generate BCrypt hashes ────────────────────────────────────────────
print("\n[2/5] Generating BCrypt password hashes...")
password = b"Password123"
# Generate one verified hash — Spring Security $2a$ format
raw = bcrypt.hashpw(password, bcrypt.gensalt(10)).decode().replace("$2b$", "$2a$")
print(f"      ✅ Hash generated: {raw[:20]}...")

# ── Step 3: Insert 50 users ───────────────────────────────────────────────────
print("\n[3/5] Inserting 50 users...")
users_data = [
    ("alice_johnson",    "alice@example.com",     "Alice Johnson"),
    ("bob_smith",        "bob@example.com",        "Bob Smith"),
    ("carol_white",      "carol@example.com",      "Carol White"),
    ("david_brown",      "david@example.com",      "David Brown"),
    ("emma_davis",       "emma@example.com",       "Emma Davis"),
    ("frank_miller",     "frank@example.com",      "Frank Miller"),
    ("grace_wilson",     "grace@example.com",      "Grace Wilson"),
    ("henry_moore",      "henry@example.com",      "Henry Moore"),
    ("isabella_taylor",  "isabella@example.com",   "Isabella Taylor"),
    ("jack_anderson",    "jack@example.com",       "Jack Anderson"),
    ("karen_thomas",     "karen@example.com",      "Karen Thomas"),
    ("liam_jackson",     "liam@example.com",       "Liam Jackson"),
    ("mia_harris",       "mia@example.com",        "Mia Harris"),
    ("noah_martin",      "noah@example.com",       "Noah Martin"),
    ("olivia_garcia",    "olivia@example.com",     "Olivia Garcia"),
    ("peter_martinez",   "peter@example.com",      "Peter Martinez"),
    ("quinn_robinson",   "quinn@example.com",      "Quinn Robinson"),
    ("rachel_clark",     "rachel@example.com",     "Rachel Clark"),
    ("samuel_rodriguez", "samuel@example.com",     "Samuel Rodriguez"),
    ("tina_lewis",       "tina@example.com",       "Tina Lewis"),
    ("umar_lee",         "umar@example.com",       "Umar Lee"),
    ("victoria_walker",  "victoria@example.com",   "Victoria Walker"),
    ("william_hall",     "william@example.com",    "William Hall"),
    ("xena_allen",       "xena@example.com",       "Xena Allen"),
    ("yasmine_young",    "yasmine@example.com",    "Yasmine Young"),
    ("zack_hernandez",   "zack@example.com",       "Zack Hernandez"),
    ("amy_king",         "amy@example.com",        "Amy King"),
    ("brian_wright",     "brian@example.com",      "Brian Wright"),
    ("chloe_lopez",      "chloe@example.com",      "Chloe Lopez"),
    ("daniel_hill",      "daniel@example.com",     "Daniel Hill"),
    ("elena_scott",      "elena@example.com",      "Elena Scott"),
    ("felix_green",      "felix@example.com",      "Felix Green"),
    ("gina_adams",       "gina@example.com",       "Gina Adams"),
    ("harry_baker",      "harry@example.com",      "Harry Baker"),
    ("iris_gonzalez",    "iris@example.com",       "Iris Gonzalez"),
    ("james_nelson",     "james@example.com",      "James Nelson"),
    ("kelly_carter",     "kelly@example.com",      "Kelly Carter"),
    ("leo_mitchell",     "leo@example.com",        "Leo Mitchell"),
    ("maya_perez",       "maya@example.com",       "Maya Perez"),
    ("nate_roberts",     "nate@example.com",       "Nate Roberts"),
    ("oscar_turner",     "oscar@example.com",      "Oscar Turner"),
    ("paula_phillips",   "paula@example.com",      "Paula Phillips"),
    ("quentin_campbell", "quentin@example.com",    "Quentin Campbell"),
    ("rosa_parker",      "rosa@example.com",       "Rosa Parker"),
    ("steve_evans",      "steve@example.com",      "Steve Evans"),
    ("tracy_edwards",    "tracy@example.com",      "Tracy Edwards"),
    ("ulrich_collins",   "ulrich@example.com",     "Ulrich Collins"),
    ("vera_stewart",     "vera@example.com",       "Vera Stewart"),
    ("wade_sanchez",     "wade@example.com",       "Wade Sanchez"),
    ("yara_morris",      "yara@example.com",       "Yara Morris"),
]

for uname, email, fullname in users_data:
    # Give each user a slightly different hash (more realistic)
    h = bcrypt.hashpw(password, bcrypt.gensalt(10)).decode().replace("$2b$", "$2a$")
    cur.execute(
        "INSERT INTO users (username, email, password, full_name) VALUES (%s,%s,%s,%s)",
        (uname, email, h, fullname)
    )
conn.commit()
print(f"      ✅ 50 users inserted (password: Password123)")

# ── Step 4: Insert suppliers & products ───────────────────────────────────────
print("\n[4/5] Inserting suppliers and products...")

suppliers = [
    ("Tech Supplies Inc",      "John Smith",      "john@techsupplies.com",      "555-0100", "123 Tech Street, Silicon Valley, CA"),
    ("Global Electronics Ltd", "Sarah Johnson",   "sarah@globalelec.com",       "555-0101", "456 Circuit Ave, Austin, TX"),
    ("Fashion Forward Co",     "Michael Brown",   "michael@fashionforward.com", "555-0102", "789 Style Blvd, New York, NY"),
    ("Fresh Foods Wholesale",  "Emily Davis",     "emily@freshfoods.com",       "555-0103", "321 Market Lane, Chicago, IL"),
    ("Beverage World",         "Robert Wilson",   "robert@bevworld.com",        "555-0104", "654 Drink Street, Miami, FL"),
    ("Office Pro Supplies",    "Jennifer Lee",    "jennifer@officepro.com",     "555-0105", "987 Business Park, Seattle, WA"),
    ("Sports & Outdoors Hub",  "David Martinez",  "david@sportshub.com",        "555-0106", "147 Athletic Way, Denver, CO"),
    ("Home & Garden Direct",   "Lisa Anderson",   "lisa@homegarden.com",        "555-0107", "258 Garden Road, Portland, OR"),
    ("QuickShip Logistics",    "Tom Bradley",     "tom@quickship.com",          "555-0201", "10 Freight Ave, Houston, TX"),
    ("EcoGoods Wholesale",     "Nina Patel",      "nina@ecogoods.com",          "555-0202", "22 Green Lane, San Francisco, CA"),
]
cur.executemany(
    "INSERT INTO suppliers (name, contact_person, email, phone, address) VALUES (%s,%s,%s,%s,%s)",
    suppliers
)
conn.commit()

# Fetch supplier IDs
cur.execute("SELECT id FROM suppliers ORDER BY id")
sup_ids = [r[0] for r in cur.fetchall()]

products = [
    # Electronics
    ("Laptop Computer",        "LAP-001", "1000000000001", "15-inch laptop, 16GB RAM",          "Electronics", 50,  10, 999.99, sup_ids[0]),
    ("Wireless Mouse",         "MOU-001", "1000000000002", "Ergonomic wireless mouse",           "Electronics",100,  20,  29.99, sup_ids[0]),
    ("USB-C Cable",            "CAB-001", "1000000000003", "6-foot USB-C charging cable",        "Electronics",200,  50,  12.99, sup_ids[0]),
    ("Mechanical Keyboard",    "KEY-001", "1000000000004", "RGB backlit mechanical keyboard",    "Electronics", 75,  15,  89.99, sup_ids[0]),
    ("27-inch Monitor",        "MON-001", "1000000000005", "4K UHD IPS display monitor",         "Electronics", 30,   5, 349.99, sup_ids[1]),
    ("Webcam HD 1080p",        "WEB-001", "1000000000006", "Full HD webcam with microphone",     "Electronics", 60,  10,  59.99, sup_ids[1]),
    ("Bluetooth Headphones",   "HPH-001", "1000000000007", "Noise-cancelling over-ear headphones","Electronics",45, 10, 149.99, sup_ids[1]),
    ("USB Hub 7-Port",         "HUB-001", "1000000000008", "7-port USB 3.0 hub",                "Electronics", 90,  20,  34.99, sup_ids[0]),
    ("Portable SSD 1TB",       "SSD-001", "1000000000009", "1TB portable solid state drive",    "Electronics", 40,  10, 109.99, sup_ids[1]),
    ("Smartphone Stand",       "STD-001", "1000000000010", "Adjustable aluminum phone stand",   "Electronics",150,  30,  19.99, sup_ids[0]),
    ("Smart Watch",            "SWT-001", "1000000000011", "Fitness & notifications smartwatch", "Electronics", 40,   8, 199.99, sup_ids[1]),
    ("Wireless Charger",       "WCH-001", "1000000000012", "15W fast wireless charging pad",    "Electronics", 80,  15,  39.99, sup_ids[0]),
    ("Noise Cancelling Buds",  "NCB-001", "1000000000013", "True wireless earbuds ANC",         "Electronics", 55,  10, 129.99, sup_ids[1]),
    ("Laptop Bag 15in",        "LBG-001", "1000000000014", "Waterproof 15-inch laptop backpack","Electronics", 70,  15,  49.99, sup_ids[0]),
    ("HDMI Cable 2m",          "HDM-001", "1000000000015", "4K HDMI 2.0 cable, 2 metres",       "Electronics",150,  30,   9.99, sup_ids[1]),
    # Clothing
    ("Men T-Shirt Blue",       "TSH-001", "2000000000001", "Cotton crew neck t-shirt, blue",    "Clothing",   120,  25,  14.99, sup_ids[2]),
    ("Women Jeans Slim",       "JNS-001", "2000000000002", "Slim fit stretch denim jeans",      "Clothing",    80,  20,  49.99, sup_ids[2]),
    ("Unisex Hoodie Grey",     "HOD-001", "2000000000003", "Fleece pullover hoodie, grey",      "Clothing",    60,  15,  39.99, sup_ids[2]),
    ("Men Formal Shirt",       "FSH-001", "2000000000004", "White cotton formal dress shirt",   "Clothing",    70,  15,  34.99, sup_ids[2]),
    ("Women Summer Dress",     "DRS-001", "2000000000005", "Floral print summer dress",         "Clothing",    55,  10,  44.99, sup_ids[2]),
    ("Sports Shorts",          "SHT-001", "2000000000006", "Quick-dry athletic shorts",         "Clothing",   100,  25,  24.99, sup_ids[2]),
    ("Winter Jacket",          "JKT-001", "2000000000007", "Waterproof insulated winter jacket","Clothing",    35,   8,  89.99, sup_ids[2]),
    ("Ankle Socks Pack",       "SOK-001", "2000000000008", "Pack of 6 cotton ankle socks",      "Clothing",   200,  50,   9.99, sup_ids[2]),
    ("Baseball Cap",           "CAP-001", "2000000000009", "Adjustable cotton baseball cap",    "Clothing",   130,  30,  12.99, sup_ids[2]),
    ("Leather Belt",           "BLT-001", "2000000000010", "Genuine leather dress belt",        "Clothing",    90,  20,  29.99, sup_ids[2]),
    ("Running Shoes",          "RSH-001", "2000000000011", "Lightweight mesh running shoes",    "Clothing",    45,  10,  79.99, sup_ids[6]),
    ("Gym Gloves",             "GGL-001", "2000000000012", "Padded weightlifting gym gloves",   "Clothing",    90,  20,  14.99, sup_ids[6]),
    ("Compression Leggings",   "CLP-001", "2000000000013", "High-waist compression leggings",  "Clothing",    60,  12,  34.99, sup_ids[2]),
    ("Polo Shirt",             "PLO-001", "2000000000014", "Classic cotton polo shirt",         "Clothing",   100,  20,  24.99, sup_ids[2]),
    ("Rain Jacket",            "RJK-001", "2000000000015", "Lightweight packable rain jacket",  "Clothing",    35,   8,  59.99, sup_ids[2]),
    # Food
    ("Organic Oats 1kg",       "OAT-001", "3000000000001", "Whole grain rolled oats, organic",  "Food",       300,  60,   5.99, sup_ids[3]),
    ("Brown Rice 5kg",         "RIC-001", "3000000000002", "Long grain brown rice, 5kg bag",    "Food",       150,  30,   8.99, sup_ids[3]),
    ("Pasta Penne 500g",       "PAS-001", "3000000000003", "Durum wheat penne pasta",           "Food",       250,  50,   2.49, sup_ids[3]),
    ("Olive Oil 1L",           "OIL-001", "3000000000004", "Extra virgin olive oil, 1 litre",   "Food",       180,  40,  11.99, sup_ids[3]),
    ("Canned Tomatoes",        "TOM-001", "3000000000005", "Whole peeled tomatoes, 400g",       "Food",       400,  80,   1.49, sup_ids[3]),
    ("Honey 500g",             "HON-001", "3000000000006", "Pure wildflower honey, 500g jar",   "Food",       120,  25,   7.99, sup_ids[3]),
    ("Peanut Butter 340g",     "PNB-001", "3000000000007", "Creamy peanut butter, 340g",        "Food",       160,  35,   4.99, sup_ids[3]),
    ("Mixed Nuts 200g",        "NUT-001", "3000000000008", "Roasted mixed nuts, 200g pack",     "Food",        90,  20,   6.99, sup_ids[3]),
    ("Dark Chocolate 100g",    "CHO-001", "3000000000009", "70% dark chocolate bar",            "Food",       220,  50,   2.99, sup_ids[3]),
    ("Protein Powder 1kg",     "PRO-001", "3000000000010", "Whey protein powder, vanilla, 1kg", "Food",        50,  10,  39.99, sup_ids[3]),
    ("Granola Bar 6pk",        "GRB-001", "3000000000011", "Oat and honey granola bars, 6 pack","Food",       200,  40,   5.49, sup_ids[9]),
    ("Almond Milk 1L",         "ALM-001", "3000000000012", "Unsweetened almond milk, 1 litre",  "Food",       120,  25,   2.99, sup_ids[9]),
    ("Greek Yogurt 500g",      "GYG-001", "3000000000013", "Full fat Greek yogurt, 500g",       "Food",        90,  20,   3.49, sup_ids[3]),
    ("Chia Seeds 300g",        "CHS-001", "3000000000014", "Organic chia seeds, 300g bag",      "Food",       110,  25,   6.99, sup_ids[9]),
    ("Quinoa 500g",            "QUI-001", "3000000000015", "White quinoa, 500g pack",           "Food",        80,  15,   7.49, sup_ids[3]),
    # Beverages
    ("Mineral Water 1.5L",     "WAT-001", "4000000000001", "Natural mineral water, 1.5L",       "Beverages",  500, 100,   0.99, sup_ids[4]),
    ("Orange Juice 1L",        "OJU-001", "4000000000002", "Fresh squeezed orange juice, 1L",   "Beverages",  200,  50,   3.49, sup_ids[4]),
    ("Green Tea 20 bags",      "TEA-001", "4000000000003", "Organic green tea, 20 bags",        "Beverages",  300,  60,   4.99, sup_ids[4]),
    ("Black Coffee 250g",      "COF-001", "4000000000004", "Ground arabica coffee, 250g",       "Beverages",  180,  40,   8.99, sup_ids[4]),
    ("Energy Drink 250ml",     "ENR-001", "4000000000005", "Citrus energy drink, 250ml can",    "Beverages",  400,  80,   1.99, sup_ids[4]),
    ("Coconut Water 330ml",    "COC-001", "4000000000006", "Pure coconut water, 330ml",         "Beverages",  250,  50,   2.49, sup_ids[4]),
    ("Sparkling Water 500ml",  "SPW-001", "4000000000007", "Sparkling mineral water, 500ml",    "Beverages",  350,  70,   1.29, sup_ids[4]),
    ("Apple Cider 750ml",      "ACD-001", "4000000000008", "Cloudy apple cider, 750ml",         "Beverages",  100,  20,   5.99, sup_ids[4]),
    ("Protein Shake 500ml",    "PSH-001", "4000000000009", "Chocolate protein shake, 500ml",    "Beverages",  120,  25,   3.99, sup_ids[4]),
    ("Herbal Tea Mix",         "HTM-001", "4000000000010", "Assorted herbal tea, 30 bags",      "Beverages",  160,  30,   6.49, sup_ids[4]),
    ("Cold Brew Coffee 330ml", "CBC-001", "4000000000011", "Ready-to-drink cold brew coffee",   "Beverages",  140,  30,   3.29, sup_ids[4]),
    # Other
    ("Ballpoint Pens 10pk",    "PEN-001", "5000000000001", "Blue ballpoint pens, pack of 10",   "Other",      400,  80,   3.99, sup_ids[5]),
    ("A4 Paper 500 sheets",    "PAP-001", "5000000000002", "White A4 copy paper, 500 sheets",   "Other",      200,  40,   6.99, sup_ids[5]),
    ("Stapler Heavy Duty",     "STP-001", "5000000000003", "Heavy duty stapler with staples",   "Other",       80,  15,  12.99, sup_ids[5]),
    ("Yoga Mat",               "YOG-001", "5000000000004", "Non-slip exercise yoga mat, 6mm",   "Other",       60,  10,  24.99, sup_ids[6]),
    ("Resistance Bands Set",   "RBD-001", "5000000000005", "Set of 5 resistance bands",         "Other",       90,  20,  19.99, sup_ids[6]),
    ("Garden Trowel",          "TRW-001", "5000000000006", "Stainless steel garden trowel",     "Other",       70,  15,   8.99, sup_ids[7]),
    ("Plant Pot 20cm",         "POT-001", "5000000000007", "Ceramic plant pot, 20cm diameter",  "Other",      110,  25,   7.49, sup_ids[7]),
    ("Scented Candle",         "CND-001", "5000000000008", "Lavender scented soy wax candle",   "Other",      140,  30,  11.99, sup_ids[7]),
    ("Notebook A5",            "NTB-001", "5000000000009", "Hardcover A5 notebook, 200 pages",  "Other",      180,  40,   5.99, sup_ids[5]),
    ("Sticky Notes 5pk",       "STN-001", "5000000000010", "Assorted colour sticky notes",      "Other",      250,  50,   4.49, sup_ids[5]),
    ("Desk Lamp LED",          "DLM-001", "5000000000011", "Adjustable LED desk lamp, USB",     "Other",       65,  12,  29.99, sup_ids[5]),
    ("Reusable Water Bottle",  "RWB-001", "5000000000012", "Insulated stainless steel bottle",  "Other",      120,  25,  24.99, sup_ids[9]),
    ("Hand Sanitiser 500ml",   "HNS-001", "5000000000013", "70% alcohol hand sanitiser, 500ml", "Other",      300,  60,   4.99, sup_ids[8]),
    ("Whiteboard A3",          "WBD-001", "5000000000014", "Magnetic dry-erase whiteboard A3",  "Other",       40,   8,  19.99, sup_ids[5]),
    ("Cable Organiser",        "CBO-001", "5000000000015", "Silicone cable clips 10pk",         "Other",      200,  40,   7.99, sup_ids[5]),
]

cur.executemany("""
    INSERT INTO products
    (name, sku, barcode, description, category, quantity_in_stock, reorder_level, unit_price, supplier_id)
    VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s)
""", products)
conn.commit()
print(f"      ✅ {len(suppliers)} suppliers inserted")
print(f"      ✅ {len(products)} products inserted")

# ── Step 5: Insert transactions per user (10+ each, all different) ─────────────
print("\n[5/5] Inserting transactions for all 50 users...")

cur.execute("SELECT id, username FROM users ORDER BY id")
all_users = cur.fetchall()

cur.execute("SELECT id, name, unit_price, category FROM products ORDER BY id")
all_products = [(r[0], r[1], float(r[2]), r[3]) for r in cur.fetchall()]  # (id, name, price, category)

by_cat = {}
for pid, pname, pprice, pcat in all_products:
    by_cat.setdefault(pcat, []).append((pid, pname, float(pprice)))

categories = list(by_cat.keys())

def rand_dt(days_ago_max, days_ago_min=1):
    d = random.randint(days_ago_min, days_ago_max)
    return (datetime.now() - timedelta(days=d, hours=random.randint(0,23), minutes=random.randint(0,59))).strftime("%Y-%m-%d %H:%M:%S")

sale_notes    = ["Walk-in purchase","Online order","Bulk discount","Repeat customer","Corporate order","Gift purchase","Seasonal sale","Flash sale","Bundle deal","Phone order"]
purchase_notes= ["Regular restock","Bulk supplier order","Emergency restock","Seasonal build-up","Quarterly replenishment","New product line","Promotional order","Low-stock reorder"]
return_notes  = ["Defective item","Wrong size","Customer changed mind","Damaged in transit","Quality issue","Near expiry","Packaging damaged"]
adj_notes     = ["Stock count correction","Inventory audit","Damaged write-off","Shrinkage adjustment","System sync correction","Expiry write-off"]

all_tx = []

# User-category preferences so each user buys different things
pref_map = {}
for uid, uname in all_users:
    pref_map[uid] = random.sample(categories, 2)

for uid, uname in all_users:
    prefs = pref_map[uid]
    preferred = []
    for c in prefs:
        preferred.extend(by_cat.get(c, []))
    all_pool = [(p[0], p[1], p[2]) for p in all_products]

    def pick():
        pool = preferred if preferred and random.random() < 0.70 else all_pool
        p = random.choice(pool)
        return p[0], p[1], p[2]

    # 5 PURCHASE transactions (restocking, last 90-30 days)
    for _ in range(random.randint(5, 8)):
        pid, pname, pprice = pick()
        qty   = random.randint(10, 60)
        price = round(pprice * random.uniform(0.88, 0.97), 2)
        all_tx.append((pid, pname, "PURCHASE", qty, price, round(price*qty,2), random.choice(purchase_notes), rand_dt(90,30)))

    # 10 SALE transactions (last 30 days)
    for _ in range(random.randint(10, 15)):
        pid, pname, pprice = pick()
        qty   = random.randint(1, 10)
        price = round(pprice * random.uniform(1.00, 1.12), 2)
        all_tx.append((pid, pname, "SALE", qty, price, round(price*qty,2), random.choice(sale_notes), rand_dt(29,1)))

    # 2 RETURN transactions
    for _ in range(random.randint(1, 3)):
        pid, pname, pprice = pick()
        qty   = random.randint(1, 3)
        all_tx.append((pid, pname, "RETURN", qty, round(pprice,2), round(pprice*qty,2), random.choice(return_notes), rand_dt(20,1)))

    # 2 ADJUSTMENT transactions
    for _ in range(random.randint(1, 2)):
        pid, pname, pprice = pick()
        qty   = random.randint(1, 8)
        all_tx.append((pid, pname, "ADJUSTMENT", qty, round(pprice,2), round(pprice*qty,2), random.choice(adj_notes), rand_dt(15,1)))

cur.executemany("""
    INSERT INTO transactions
    (product_id, product_name, type, quantity, unit_price, total_price, notes, created_at)
    VALUES (%s,%s,%s,%s,%s,%s,%s,%s)
""", all_tx)
conn.commit()
print(f"      ✅ {len(all_tx)} transactions inserted across {len(all_users)} users")

# ── Final Summary ──────────────────────────────────────────────────────────────
cur.execute("SELECT COUNT(*) FROM users");        u = cur.fetchone()[0]
cur.execute("SELECT COUNT(*) FROM products");     p = cur.fetchone()[0]
cur.execute("SELECT COUNT(*) FROM suppliers");    s = cur.fetchone()[0]
cur.execute("SELECT COUNT(*) FROM transactions"); t = cur.fetchone()[0]

print("\n" + "="*60)
print("  ✅ DATABASE FULLY SET UP")
print("="*60)
print(f"  Users:        {u}")
print(f"  Products:     {p}")
print(f"  Suppliers:    {s}")
print(f"  Transactions: {t}")
print("="*60)
print("\n  LOGIN CREDENTIALS FOR ALL 50 USERS:")
print("  Password: Password123")
print("\n  Sample accounts to test:")
for uname, email, _ in users_data[:10]:
    print(f"    {uname:<22} | Password123")
print("  ... and 40 more users")
print("="*60)

cur.close()
conn.close()
