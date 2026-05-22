import sqlite3

def migrate():
    try:
        conn = sqlite3.connect('hostel_food.db')
        cursor = conn.cursor()
        print("Dropping old menu_schedules table...")
        cursor.execute("DROP TABLE IF EXISTS menu_schedules")
        print("Creating new menu_schedules table with 'date' column...")
        cursor.execute("""
            CREATE TABLE menu_schedules (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                date VARCHAR,
                meal_type VARCHAR,
                menu_item_id INTEGER
            )
        """)
        cursor.execute("CREATE INDEX ix_menu_schedules_date ON menu_schedules(date)")
        cursor.execute("CREATE INDEX ix_menu_schedules_meal_type ON menu_schedules(meal_type)")
        conn.commit()
        print("Migration successful.")
        conn.close()
    except Exception as e:
        print(f"Migration error: {e}")

if __name__ == "__main__":
    migrate()
