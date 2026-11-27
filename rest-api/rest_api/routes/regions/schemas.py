from datetime import datetime
from typing import Any
from uuid import UUID

from geoalchemy2.shape import to_shape
from pydantic import BaseModel, ConfigDict, Field, field_validator
from shapely.geometry import mapping


class RegionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    description: str | None
    geometry: dict[str, Any]
    properties: dict[str, Any]
    created_at: datetime
    updated_at: datetime
    
    @field_validator("geometry", mode="before")
    @classmethod
    def validate_geometry(cls, value: Any) -> dict[str, Any] | None:
        if value is None:
            return None

        return mapping(to_shape(value))
        
class RegionListResponse(BaseModel):
    items: list[RegionResponse]
    total: int
    skip: int
    limit: int
    
class RegionCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    description: str | None = None
    geometry: dict[str, Any]
    properties: dict[str, Any] = Field(default_factory=dict)