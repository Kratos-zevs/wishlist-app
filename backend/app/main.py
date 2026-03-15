from typing import List

from fastapi import Depends, FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from . import auth, models, schemas
from .database import Base, engine, get_db

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Wishlist API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # adjust in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ConnectionManager:
    def __init__(self) -> None:
        self.active_connections: dict[int, list[WebSocket]] = {}

    async def connect(self, wishlist_id: int, websocket: WebSocket) -> None:
        await websocket.accept()
        self.active_connections.setdefault(wishlist_id, []).append(websocket)

    def disconnect(self, wishlist_id: int, websocket: WebSocket) -> None:
        if wishlist_id in self.active_connections:
            self.active_connections[wishlist_id].remove(websocket)
            if not self.active_connections[wishlist_id]:
                del self.active_connections[wishlist_id]

    async def broadcast(self, wishlist_id: int, message: dict) -> None:
        for connection in self.active_connections.get(wishlist_id, []):
            await connection.send_json(message)


ws_manager = ConnectionManager()


@app.post("/auth/register", response_model=schemas.UserRead)
def register(user_in: schemas.UserCreate, db: Session = Depends(get_db)):
    return auth.create_user(db, user_in)


@app.post("/auth/token", response_model=schemas.Token)
def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    user = auth.authenticate_user(db, email=form_data.username, password=form_data.password)
    if not user:
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    access_token = auth.create_access_token(data={"sub": str(user.id)})
    return {"access_token": access_token, "token_type": "bearer"}


@app.get("/me", response_model=schemas.UserRead)
def read_me(current_user: models.User = Depends(auth.get_current_user)):
    return current_user


@app.post("/wishlists", response_model=schemas.WishlistRead)
def create_wishlist(
    wishlist_in: schemas.WishlistCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    slug = f"{current_user.id}-{wishlist_in.title.lower().replace(' ', '-')}"
    wishlist = models.Wishlist(
        owner_id=current_user.id,
        title=wishlist_in.title,
        description=wishlist_in.description,
        is_public=wishlist_in.is_public,
        slug=slug,
    )
    db.add(wishlist)
    db.commit()
    db.refresh(wishlist)
    return wishlist


@app.get("/wishlists", response_model=List[schemas.WishlistRead])
def list_wishlists(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    return (
        db.query(models.Wishlist)
        .filter(models.Wishlist.owner_id == current_user.id)
        .order_by(models.Wishlist.created_at.desc())
        .all()
    )


@app.get("/wishlists/{slug}", response_model=schemas.WishlistRead)
def get_wishlist_by_slug(slug: str, db: Session = Depends(get_db)):
    wishlist = db.query(models.Wishlist).filter(models.Wishlist.slug == slug).first()
    if not wishlist or not wishlist.is_public:
        raise HTTPException(status_code=404, detail="Wishlist not found")
    return wishlist


@app.post("/wishlists/{wishlist_id}/items", response_model=schemas.ItemRead)
def add_item(
    wishlist_id: int,
    item_in: schemas.ItemCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    wishlist = db.query(models.Wishlist).filter(models.Wishlist.id == wishlist_id).first()
    if not wishlist or wishlist.owner_id != current_user.id:
        raise HTTPException(status_code=404, detail="Wishlist not found")
    if item_in.price is None or item_in.price <= 0:
        raise HTTPException(status_code=422, detail="Price is required and must be greater than 0")
    item = models.Item(
        wishlist_id=wishlist_id,
        title=item_in.title,
        url=str(item_in.url) if item_in.url else None,
        price=item_in.price,
        image_url=str(item_in.image_url) if item_in.image_url else None,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@app.get("/wishlists/{wishlist_id}/items")
def list_items(wishlist_id: int, db: Session = Depends(get_db)):
    items = (
        db.query(models.Item)
        .filter(models.Item.wishlist_id == wishlist_id)
        .order_by(models.Item.created_at.asc())
        .all()
    )

    result: list[dict] = []

    for item in items:
        reservations = (
            db.query(models.Reservation)
            .filter(models.Reservation.item_id == item.id)
            .all()
        )
        contributions = (
            db.query(models.Contribution)
            .filter(models.Contribution.item_id == item.id)
            .all()
        )

        total_contributions = sum(c.amount for c in contributions)

        # NOTE: current data model does not store contributor/ reserver names.
        # We expose a generic placeholder name so the response shape matches
        # the required contract without changing models.
        reserved_by = "Аноним" if reservations else None

        contributions_payload = [
            {
                "name": "Аноним",
                "amount": c.amount,
            }
            for c in contributions
        ]

        result.append(
            {
                "id": item.id,
                "title": item.title,
                "url": item.url,
                "price": item.price,
                "image_url": item.image_url,
                "created_at": item.created_at,
                "reserved_by": reserved_by,
                "total_contributions": total_contributions,
                "contributions": contributions_payload,
            }
        )

    return result


@app.post("/public/reservations", response_model=schemas.ItemPublicStatus)
def reserve_item(
    reservation_in: schemas.ReservationCreate,
    db: Session = Depends(get_db),
):
    # secret_id should be generated per friend client-side or via separate endpoint
    from uuid import uuid4

    item = db.query(models.Item).filter(models.Item.id == reservation_in.item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    secret_id = uuid4().hex
    reservation = models.Reservation(item_id=item.id, secret_id=secret_id)
    db.add(reservation)
    db.commit()

    total = (
        db.query(models.Contribution)
        .with_entities(models.Contribution.amount)
        .filter(models.Contribution.item_id == item.id)
        .all()
    )
    total_amount = sum(row[0] for row in total)

    # notify via websocket
    wishlist_id = item.wishlist_id
    import anyio

    anyio.from_thread.run(
        ws_manager.broadcast,
        wishlist_id,
        {
            "type": "reservation",
            "item_id": item.id,
        },
    )

    return schemas.ItemPublicStatus(
        item_id=item.id,
        reserved=True,
        total_contributed=total_amount,
    )


@app.post("/public/contributions", response_model=schemas.ItemPublicStatus)
def contribute_item(
   contribution_in: schemas.ContributionCreate,
   db: Session = Depends(get_db),
):
   from uuid import uuid4

   item = db.query(models.Item).filter(models.Item.id == contribution_in.item_id).first()
   if not item:
       raise HTTPException(status_code=404, detail="Item not found")

   secret_id = uuid4().hex
   contribution = models.Contribution(
       item_id=item.id,
       secret_id=secret_id,
       amount=contribution_in.amount,
   )
   db.add(contribution)
   db.commit()

   total = (
       db.query(models.Contribution)
       .with_entities(models.Contribution.amount)
       .filter(models.Contribution.item_id == item.id)
       .all()
   )
   total_amount = sum(row[0] for row in total)

   wishlist_id = item.wishlist_id
   import anyio

   anyio.from_thread.run(
       ws_manager.broadcast,
       wishlist_id,
       {
           "type": "contribution",
           "item_id": item.id,
           "total_contributed": total_amount,
       },
   )

   return schemas.ItemPublicStatus(
       item_id=item.id,
       reserved=bool(item.reservations),
       total_contributed=total_amount,
   )


@app.websocket("/ws/wishlists/{wishlist_id}")
async def wishlist_ws(websocket: WebSocket, wishlist_id: int):
    await ws_manager.connect(wishlist_id, websocket)
    try:
        while True:
            # keep the connection open; messages are one-way from server
            await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(wishlist_id, websocket)

