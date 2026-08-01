import mysql.connector

conn = mysql.connector.connect(
    host="localhost", port=3306,
    user="root", password="MyNewPassword123",
    database="inventory_db"
)
cur = conn.cursor()

# Get the full hash stored for alice_johnson
cur.execute("SELECT username, password FROM users WHERE username = 'alice_johnson'")
row = cur.fetchone()
if row:
    print(f"Username: {row[0]}")
    print(f"Full hash: {row[1]}")
    print(f"Hash length: {len(row[1])}")
else:
    print("User not found!")

cur.close()
conn.close()
