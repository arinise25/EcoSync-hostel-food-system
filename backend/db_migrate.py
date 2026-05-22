import sqlite3

def migrate():
    try:
        conn = sqlite3.connect('hostel_food.db')
        cursor = conn.cursor()
        # Check if menu_item_id exists in food_records
        cursor.execute("PRAGMA table_info(food_records)")
        columns = [col[1] for col in cursor.fetchall()]
        
        if 'menu_item_id' not in columns:
            print("Adding menu_item_id to food_records...")
            cursor.execute("ALTER TABLE food_records ADD COLUMN menu_item_id INTEGER")
            conn.commit()
            print("Successfully added menu_item_id.")
        else:
            print("menu_item_id already exists in food_records.")
            
        conn.close()
    except Exception as e:
        print(f"Migration error: {e}")

if __name__ == "__main__":
    migrate()
