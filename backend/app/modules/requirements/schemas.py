from datetime import datetime
from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field, field_validator


class RequirementType(StrEnum):
    FUNCTIONAL = "RF"
    NON_FUNCTIONAL = "RNF"
    BUSINESS_RULE = "RN"


class RequirementPriority(StrEnum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class RequirementStatus(StrEnum):
    DRAFT = "draft"
    DEFINED = "defined"
    IN_PROGRESS = "in_progress"
    IMPLEMENTED = "implemented"
    DISCARDED = "discarded"


class RequirementInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    type: RequirementType
    title: str = Field(min_length=1, max_length=200)
    description: str = ""
    module_id: int | None = None
    priority: RequirementPriority = RequirementPriority.MEDIUM
    status: RequirementStatus = RequirementStatus.DRAFT
    acceptance_criteria: list[str] = Field(default_factory=list)

    @field_validator("acceptance_criteria")
    @classmethod
    def clean_criteria(cls, values: list[str]) -> list[str]:
        criteria = [value.strip() for value in values]
        if any(not value for value in criteria):
            raise ValueError("Os critérios de aceitação não podem ficar vazios.")
        return criteria


class RequirementView(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    project_slug: str
    module_id: int | None
    module_name: str | None
    identifier: str
    type: RequirementType
    title: str
    description: str
    priority: RequirementPriority
    status: RequirementStatus
    acceptance_criteria: list[str]
    created_at: datetime
    updated_at: datetime
