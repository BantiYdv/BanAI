import os
import json
import time
import redis
from pymongo import MongoClient
from bson.objectid import ObjectId
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")
MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/")
DB_NAME = os.getenv("DB_NAME", "ai_tasks_platform")

# Initialize connections
redis_client = redis.from_url(REDIS_URL)
mongo_client = MongoClient(MONGODB_URI)
db = mongo_client[DB_NAME]
tasks_collection = db["tasks"]

def process_task(task_data):
    task_id_str = task_data.get("taskId")
    input_text = task_data.get("inputText", "")
    operation = task_data.get("operation", "")

    task_id = ObjectId(task_id_str)

    try:
        # Update status to running
        tasks_collection.update_one(
            {"_id": task_id},
            {
                "$set": {"status": "running"},
                "$push": {"logs": "Worker started processing task."}
            }
        )
        
        # Simulate processing time
        time.sleep(2)
        
        result = None
        logs = ["Task processed successfully."]
        
        if operation == "uppercase":
            result = input_text.upper()
        elif operation == "lowercase":
            result = input_text.lower()
        elif operation == "reverse string":
            result = input_text[::-1]
        elif operation == "word count":
            result = len(input_text.split())
        else:
            raise ValueError(f"Unknown operation: {operation}")

        # Update status to success
        tasks_collection.update_one(
            {"_id": task_id},
            {
                "$set": {"status": "success", "result": result},
                "$push": {"logs": {"$each": logs}}
            }
        )
        
        print(f"Task {task_id_str} completed successfully.")

    except Exception as e:
        # Update status to failed
        error_msg = f"Error processing task: {str(e)}"
        tasks_collection.update_one(
            {"_id": task_id},
            {
                "$set": {"status": "failed"},
                "$push": {"logs": error_msg}
            }
        )
        print(f"Task {task_id_str} failed. {error_msg}")

def main():
    print("Worker is listening for tasks on 'task_queue'...")
    while True:
        try:
            # BLPOP blocks until an item is available in the queue
            # Returns a tuple: (b'queue_name', b'dequeued_value')
            result = redis_client.blpop("task_queue", timeout=0)
            if result:
                queue_name, current_task = result
                task_data = json.loads(current_task.decode("utf-8"))
                print(f"Received task: {task_data}")
                process_task(task_data)
        except Exception as e:
            print(f"Worker loop error: {e}")
            time.sleep(5)

if __name__ == "__main__":
    main()
