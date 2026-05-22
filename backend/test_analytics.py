import traceback
from database import SessionLocal
from main import get_analytics_summary

db = SessionLocal()
try:
    res = get_analytics_summary(db=db)
    print(res)
except Exception as e:
    print("ERROR IS:")
    traceback.print_exc()
