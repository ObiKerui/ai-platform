from geoalchemy2 import Geometry
from sqlalchemy import (
    BigInteger,
    Boolean,
    CheckConstraint,
    Column,
    DateTime,
    Index,
    Integer,
    PrimaryKeyConstraint,
    String,
    Table,
    Text,
    Uuid,
    text,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import declarative_base, mapped_column

Base = declarative_base()
metadata = Base.metadata


t_geography_columns = Table(
    'geography_columns', metadata,
    Column('f_table_catalog', String),
    Column('f_table_schema', String),
    Column('f_table_name', String),
    Column('f_geography_column', String),
    Column('coord_dimension', Integer),
    Column('srid', Integer),
    Column('type', Text),
    schema='public'
)


t_geometry_columns = Table(
    'geometry_columns', metadata,
    Column('f_table_catalog', String(256, 'C')),
    Column('f_table_schema', String),
    Column('f_table_name', String),
    Column('f_geometry_column', String),
    Column('coord_dimension', Integer),
    Column('srid', Integer),
    Column('type', String(30)),
    schema='public'
)


class MissionEvents(Base):
    __tablename__ = 'mission_events'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='mission_events_pkey'),
        {'schema': 'public'}
    )

    id = mapped_column(BigInteger)
    event_type = mapped_column(Text, nullable=False)
    payload = mapped_column(JSONB, nullable=False)
    created_at = mapped_column(DateTime(True), nullable=False, server_default=text('now()'))


class Regions(Base):
    __tablename__ = 'regions'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='regions_pkey'),
        Index('idx_regions_geometry', 'geometry'),
        {'schema': 'public'}
    )

    id = mapped_column(Uuid, server_default=text('gen_random_uuid()'))
    name = mapped_column(Text, nullable=False)
    geometry = mapped_column(
        Geometry(geometry_type="MULTIPOLYGON", srid=4326),
        nullable=False,
    )
    properties = mapped_column(JSONB, nullable=False, server_default=text("'{}'::jsonb"))
    created_at = mapped_column(DateTime(True), nullable=False, server_default=text('now()'))
    updated_at = mapped_column(DateTime(True), nullable=False, server_default=text('now()'))
    description = mapped_column(Text)


class Rules(Base):
    __tablename__ = 'rules'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='rules_pkey'),
        Index('idx_rules_definition', 'definition'),
        Index('idx_rules_enabled', 'enabled'),
        {'schema': 'public'}
    )

    id = mapped_column(Uuid, server_default=text('gen_random_uuid()'))
    name = mapped_column(Text, nullable=False)
    definition = mapped_column(JSONB, nullable=False)
    enabled = mapped_column(Boolean, nullable=False, server_default=text('true'))
    created_at = mapped_column(DateTime(True), nullable=False, server_default=text('now()'))
    updated_at = mapped_column(DateTime(True), nullable=False, server_default=text('now()'))
    description = mapped_column(Text)


class SpatialRefSys(Base):
    __tablename__ = 'spatial_ref_sys'
    __table_args__ = (
        CheckConstraint('srid > 0 AND srid <= 998999', name='spatial_ref_sys_srid_check'),
        PrimaryKeyConstraint('srid', name='spatial_ref_sys_pkey'),
        {'schema': 'public'}
    )

    srid = mapped_column(Integer)
    auth_name = mapped_column(String(256))
    auth_srid = mapped_column(Integer)
    srtext = mapped_column(String(2048))
    proj4text = mapped_column(String(2048))
