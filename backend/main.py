from typing import List, Dict, Optional

from fastapi import FastAPI, HTTPException, Header, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr


app = FastAPI(title="Fitness Tracker API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class LoginRequest(BaseModel):
    email: EmailStr


class LoginResponse(BaseModel):
    token: str
    email: EmailStr
    name: str


class ActivityBase(BaseModel):
    date: str  # ISO date string, e.g. 2026-02-23
    type: str
    duration_minutes: int
    calories: int
    steps: int | None = None


class Activity(ActivityBase):
    id: int


class ActivityCreate(ActivityBase):
    pass


class ClassInfo(BaseModel):
    id: int
    title: str
    instructor: str
    level: str
    schedule: str
    booked: bool = False


users: Dict[str, str] = {}
user_activities: Dict[str, List[Activity]] = {}
user_booked_classes: Dict[str, List[int]] = {}


def derive_name_from_email(email: str) -> str:
    local_part = email.split("@")[0]
    clean = local_part.replace(".", " ").replace("_", " ").replace("-", " ")
    return clean.title() or "Guest"


def get_current_email(x_user_token: str = Header(..., alias="X-User-Token")) -> str:
    email = x_user_token.strip().lower()
    if email not in users:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return email


def get_optional_email(
    x_user_token: Optional[str] = Header(None, alias="X-User-Token"),
) -> Optional[str]:
    if x_user_token is None:
        return None
    email = x_user_token.strip().lower()
    if email not in users:
        return None
    return email


BASE_CLASSES: List[ClassInfo] = [
    ClassInfo(
        id=1,
        title="Morning Strength",
        instructor="Alex",
        level="Intermediate",
        schedule="Mon, Wed, Fri - 7:00 AM",
    ),
    ClassInfo(
        id=2,
        title="Evening Yoga",
        instructor="Priya",
        level="All Levels",
        schedule="Tue, Thu - 6:30 PM",
    ),
    ClassInfo(
        id=3,
        title="HIIT Blast",
        instructor="Jordan",
        level="Advanced",
        schedule="Sat - 9:00 AM",
    ),
]


def _classes_for_user(email: Optional[str]) -> List[ClassInfo]:
    booked_ids = set(user_booked_classes.get(email, [])) if email else set()
    return [
        c.model_copy(update={"booked": c.id in booked_ids}) for c in BASE_CLASSES
    ]


def _find_class_or_404(class_id: int) -> ClassInfo:
    for c in BASE_CLASSES:
        if c.id == class_id:
            return c
    raise HTTPException(status_code=404, detail="Class not found")


@app.post("/auth/login", response_model=LoginResponse)
def login(payload: LoginRequest) -> LoginResponse:
    email = payload.email.lower()
    if email not in users:
        users[email] = derive_name_from_email(email)
    name = users[email]
    token = email
    return LoginResponse(token=token, email=email, name=name)


@app.get("/activities", response_model=List[Activity])
def list_activities(current_email: str = Depends(get_current_email)) -> List[Activity]:
    return user_activities.get(current_email, [])


@app.post("/activities", response_model=Activity)
def add_activity(
    payload: ActivityCreate, current_email: str = Depends(get_current_email)
) -> Activity:
    activities = user_activities.setdefault(current_email, [])
    new_id = (activities[-1].id + 1) if activities else 1
    activity = Activity(id=new_id, **payload.dict())
    activities.append(activity)
    return activity


@app.get("/classes", response_model=List[ClassInfo])
def get_classes(current_email: Optional[str] = Depends(get_optional_email)) -> List[ClassInfo]:
    return _classes_for_user(current_email)


@app.post("/classes/{class_id}/book", response_model=ClassInfo)
def book_class(
    class_id: int, current_email: str = Depends(get_current_email)
) -> ClassInfo:
    _find_class_or_404(class_id)
    booked = user_booked_classes.setdefault(current_email, [])
    if class_id not in booked:
        booked.append(class_id)
    return _classes_for_user(current_email)[class_id - 1]


@app.delete("/classes/{class_id}/book", response_model=ClassInfo)
def unbook_class(
    class_id: int, current_email: str = Depends(get_current_email)
) -> ClassInfo:
    _find_class_or_404(class_id)
    booked = user_booked_classes.setdefault(current_email, [])
    if class_id in booked:
        booked.remove(class_id)
    return _classes_for_user(current_email)[class_id - 1]


@app.get("/about")
def about():
    return {
        "app_name": "Fitness Tracker",
        "description": "Track your daily activity and explore fitness classes.",
    }

