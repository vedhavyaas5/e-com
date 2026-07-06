from fastapi import HTTPException
from app.auth.users import fake_users_db
from app.auth.password import verify_password
from app.auth.jwt_handler import create_access_token

def login_user(username: str, password: str):

    print("Username:", username)
    print("Password:", password)

    user = fake_users_db.get(username)

    ...


    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid Username"
        )

    if not verify_password(
        password,
        user["hashed_password"]
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid Password"
        )

    access_token = create_access_token(
        {
            "sub": user["username"],
            "role": user["role"]
        }
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": user["role"]
    }