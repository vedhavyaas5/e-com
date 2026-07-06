import redis
import json
from app.agent.communication import InventoryEvents


class RedisClient:

    def __init__(self):
        self.client = redis.Redis(
            host="localhost",
            port=6379,
            decode_responses=True
        )

    # -----------------------------
    # Connection
    # -----------------------------
    def connect(self):
        if self.client.ping():
            print("Connected to Redis")

    def disconnect(self):
        self.client.close()
        print("Disconnected from Redis")

    # -----------------------------
    # Cache Operations
    # -----------------------------
    def cache_product(self, product):
        self.client.set(
            f"product:{product['id']}",
            json.dumps(product)
        )

    def get_cached_product(self, product_id):
        data = self.client.get(f"product:{product_id}")

        if data:
            return json.loads(data)

        return None

    def delete_cached_product(self, product_id):
        self.client.delete(f"product:{product_id}")

    def cache_inventory(self, products):
        self.client.set(
            "inventory",
            json.dumps(products)
        )

    def get_cached_inventory(self):
        data = self.client.get("inventory")

        if data:
            return json.loads(data)

        return None

    # -----------------------------
    # Publish Events
    # -----------------------------
    def publish_event(self, event, product):

        message = {
              "event": event,
              "product": product
    }

        self.client.publish(
               "inventory_events",
                json.dumps(message)
    )
    # -----------------------------
    # Health Check
    # -----------------------------
    def health_check(self):
        return self.client.ping()