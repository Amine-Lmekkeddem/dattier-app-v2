from pydantic import BaseModel, EmailStr, Field

from app.db.models import RoleEnum


class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str | None = None
    # Pas de champ "role" ici, volontairement : à l'inscription, tout le
    # monde devient "agent". Un compte ne peut être promu admin que par
    # un admin existant, via PATCH /users/{id}/role.


class UserOut(BaseModel):
    id: int
    email: EmailStr
    full_name: str | None
    role: RoleEnum
    is_active: bool

    class Config:
        from_attributes = True


class UserRoleUpdate(BaseModel):
    role: RoleEnum


class UserPasswordReset(BaseModel):
    new_password: str = Field(min_length=8)