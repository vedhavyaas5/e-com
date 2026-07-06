from fastapi import HTTPException


class InventoryService:

    def __init__(self, products):
        self.products = products

    def get_all_products(self):
        return self.products

    def get_product_by_id(self, product_id: int):
        for product in self.products:
            if product["id"] == product_id:
                return product

        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    def add_product(self, product):
        self.products.append(product)
        return {
            "message": "Product added successfully",
            "product": product
        }

    def update_stock(self, product_id: int, stock: int):

        for product in self.products:
            if product["id"] == product_id:
                product["stock"] = stock

                return {
                    "message": "Stock updated successfully",
                    "product": product
                }

        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    def delete_product(self, product_id: int):

        for product in self.products:
            if product["id"] == product_id:
                self.products.remove(product)

                return {
                    "message": "Product deleted successfully"
                }

        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    def low_stock_products(self):

        return [
            product
            for product in self.products
            if 0 < product["stock"] <= product["reorder_level"]
        ]

    def out_of_stock_products(self):

        return [
            product
            for product in self.products
            if product["stock"] == 0
        ]

    def inventory_summary(self):

        return {
            "total_products": len(self.products),
            "available": len(
                [p for p in self.products if p["stock"] > p["reorder_level"]]
            ),
            "low_stock": len(
                [p for p in self.products if 0 < p["stock"] <= p["reorder_level"]]
            ),
            "out_of_stock": len(
                [p for p in self.products if p["stock"] == 0]
            )
        }