import json
from typing import Annotated

from fastapi import APIRouter, HTTPException, Query, Request
from sqlalchemy import func, insert, select

from rest_api.dependencies import DbSession
from rest_api.models.generated import Regions
from rest_api.routes.regions.schemas import RegionCreate, RegionListResponse, RegionResponse
from rest_api.services.node_red_service import NodeRedService

router = APIRouter(prefix="/regions", tags=["regions"],)

def get_node_red_service(
    request: Request,
) -> NodeRedService:
    return request.app.state.node_red_service

@router.get(
    "",
    response_model=RegionListResponse,
)
def list_regions(
    db: DbSession,
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1)] = 100,
):
    # Get the requested page of regions
    statement = select(Regions).offset(skip).limit(limit)
    regions = db.execute(statement).scalars().all()

    # Get the total number of regions
    total_statement = select(func.count()).select_from(Regions)
    total = db.execute(total_statement).scalar_one()

    return RegionListResponse(
        items=regions,
        total=total,
        skip=skip,
        limit=limit,
    )

@router.get(
    "/{region_id}",
    response_model=RegionResponse,
)
def get_region(region_id: str, db: DbSession):
    statement = select(Regions).where(Regions.id == region_id)

    result = db.execute(statement)

    region = result.scalar_one_or_none()

    if region is None:
        raise HTTPException(
            status_code=404,
            detail="Region not found",
        )

    return region

@router.post(
    "",
    response_model=RegionResponse,
    status_code=201,
)
def create_region(
    payload: RegionCreate,
    db: DbSession,
):
    geometry = payload.geometry

    if geometry.get("type") != "Polygon":
        raise HTTPException(
            status_code=422,
            detail="Geometry must be a GeoJSON Polygon.",
        )

    coordinates = geometry.get("coordinates")

    if not coordinates or not coordinates[0]:
        raise HTTPException(
            status_code=422,
            detail="Polygon must contain at least one ring.",
        )

    ring = coordinates[0]

    if len(ring) < 4 or ring[0] != ring[-1]:
        raise HTTPException(
            status_code=422,
            detail="Polygon ring must contain at least four positions and be closed.",
        )

    statement = (
        insert(Regions)
        .values(
            name=payload.name,
            description=payload.description,
            geometry=func.ST_SetSRID(
                func.ST_GeomFromGeoJSON(json.dumps(geometry)),
                4326,
            ),
            properties=payload.properties,
        )
        .returning(Regions)
    )

    region = db.execute(statement).scalar_one()
    db.commit()

    return region