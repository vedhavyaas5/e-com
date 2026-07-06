from app.agent.inventory_service import InventoryService
from app.agent.redis_client import RedisClient
from app.db.database import Database
from app.agent.communication import InventoryEvents


class InventoryAgent:

    def __init__(self, products):
        self.database = Database()
        self.redis = RedisClient()
        self.service = InventoryService(products)

    def start(self):
        self.database.connect()
        self.redis.connect()

        print("Inventory Agent Started Successfully")

    def stop(self):
        self.database.disconnect()
        self.redis.disconnect()

        print("Inventory Agent Stopped")

    # -----------------------------
    # Product Operations
    # -----------------------------

    def get_all_products(self):

        cached_inventory = self.redis.get_cached_inventory()

        if cached_inventory:
            return cached_inventory

        products = self.service.get_all_products()

        self.redis.cache_inventory(products)

        return products

    def get_product_by_id(self, product_id):

        cached_product = self.redis.get_cached_product(product_id)

        if cached_product:
            return cached_product

        product = self.service.get_product_by_id(product_id)

        if product:
            self.redis.cache_product(product)

        return product

    def low_stock_products(self):
        return self.service.low_stock_products()

    def out_of_stock_products(self):
        return self.service.out_of_stock_products()

    def inventory_summary(self):
        return self.service.inventory_summary()

    # -----------------------------
    # Inventory Updates
    # -----------------------------
    def update_product_cache(self, product):

     self.redis.cache_product(product)

     self.redis.publish_event(
        InventoryEvents.STOCK_UPDATED,
        product
    )
    def delete_product_cache(self, product_id):

        self.redis.delete_cached_product(product_id)
   
        self.redis.publish_event(
        InventoryEvents.PRODUCT_DELETED,
        {
            "id": product_id
        }
    )
    def add_product_event(self, product):

        self.redis.cache_product(product)

        self.redis.publish_event(
        InventoryEvents.PRODUCT_ADDED,
        product
    )
    def notify_low_stock(self, product):

        self.redis.publish_event(
              InventoryEvents.LOW_STOCK,
              product
    )
    def notify_out_of_stock(self, product):

            self.redis.publish_event(
                InventoryEvents.OUT_OF_STOCK,
                product
    )
        
 