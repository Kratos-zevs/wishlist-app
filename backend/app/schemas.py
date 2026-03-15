from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, HttpUrl, Field


class UserCreate(BaseModel):
  email: EmailStr
  password: str = Field(min_length=8)


class UserRead(BaseModel):
  id: int
  email: EmailStr
  created_at: datetime

  class Config:
    from_attributes = True


class Token(BaseModel):
  access_token: str
  token_type: str = "bearer"


class WishlistBase(BaseModel):
  title: str
  description: Optional[str] = None
  is_public: bool = True


class WishlistCreate(WishlistBase):
  pass


class WishlistRead(WishlistBase):
  id: int
  slug: str
  created_at: datetime

  class Config:
    from_attributes = True


class ItemBase(BaseModel):
  title: str
  url: Optional[HttpUrl] = None
  price: Optional[float] = None
  image_url: Optional[HttpUrl] = None


class ItemCreate(ItemBase):
  pass


class ItemRead(ItemBase):
  id: int
  created_at: datetime

  class Config:
    from_attributes = True


class ReservationCreate(BaseModel):
  item_id: int


class ContributionCreate(BaseModel):
  item_id: int
  amount: float = Field(gt=0)


class ItemPublicStatus(BaseModel):
  item_id: int
  reserved: bool
  total_contributed: float

