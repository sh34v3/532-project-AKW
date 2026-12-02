from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class Message(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    from_user: str = Field(alias="from-user")
    to_user: str = Field(alias="to-user")
    times_stamp: datetime = Field(alias="times-stamp")
    message: str
