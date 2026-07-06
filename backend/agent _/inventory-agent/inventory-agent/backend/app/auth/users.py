from app.auth.password import hash_password

fake_users_db = {
    "rea": {
        "username": "rea",
        "full_name": "Rea",
        "email": "rea@inventory.com",
        "hashed_password": hash_password("inventory123"),
        "role": "Admin",
        "disabled": False
    },

    "manager": {
        "username": "manager",
        "full_name": "Inventory Manager",
        "email": "manager@inventory.com",
        "hashed_password": hash_password("manager123"),
        "role": "Manager",
        "disabled": False
    }
}
