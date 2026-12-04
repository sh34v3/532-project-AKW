from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class Message(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    from_user: str = Field(alias="from-user")
    to_user: str = Field(alias="to-user")
    event_time: datetime = Field(alias="event-time")
    message: str
