from database import get_connection

db = get_connection()

if db:
    print("LogiTrack database connected successfully!")
    db.close()
else:
    print("Connection failed.")