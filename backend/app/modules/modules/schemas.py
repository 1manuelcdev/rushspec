from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class ModuleInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=200)
    description: str = ""


class ModuleOrder(BaseModel):
    module_ids: list[int]


class ModuleView(ModuleInput):
    model_config = ConfigDict(from_attributes=True)

    id: int
    position: int
    created_at: datetime
    updated_at: datetime
