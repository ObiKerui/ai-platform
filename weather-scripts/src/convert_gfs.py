
#!/usr/bin/env python3

"""Convert NOAA GFS 10 m wind GRIB2 data into a compact binary grid."""

import argparse
import json
import struct
from pathlib import Path

import numpy as np
from eccodes import (
    codes_get,
    codes_get_values,
    codes_grib_new_from_file,
    codes_release,
)

EXPECTED_WIDTH = 1440
EXPECTED_HEIGHT = 721
EXPECTED_STEP = 0.25


def read_wind_messages(
    grib_path: Path,
) -> tuple[dict, np.ndarray, np.ndarray]:
    components: dict[str, tuple[dict, np.ndarray]] = {}

    with grib_path.open("rb") as file:
        while True:
            gid = codes_grib_new_from_file(file)

            if gid is None:
                break

            try:
                short_name = codes_get(gid, "shortName")
                level_type = codes_get(gid, "typeOfLevel")
                level = codes_get(gid, "level")

                if (
                    short_name not in ("10u", "10v")
                    or level_type != "heightAboveGround"
                    or level != 10
                ):
                    continue

                metadata = {
                    "width": codes_get(gid, "Ni"),
                    "height": codes_get(gid, "Nj"),
                    "west": codes_get(
                        gid,
                        "longitudeOfFirstGridPointInDegrees",
                    ),
                    "south": codes_get(
                        gid,
                        "latitudeOfFirstGridPointInDegrees",
                    ),
                    "east": codes_get(
                        gid,
                        "longitudeOfLastGridPointInDegrees",
                    ),
                    "north": codes_get(
                        gid,
                        "latitudeOfLastGridPointInDegrees",
                    ),
                    "longitudeStep": codes_get(
                        gid,
                        "iDirectionIncrementInDegrees",
                    ),
                    "latitudeStep": codes_get(
                        gid,
                        "jDirectionIncrementInDegrees",
                    ),
                    "iScansNegatively": codes_get(
                        gid,
                        "iScansNegatively",
                    ),
                    "jScansPositively": codes_get(
                        gid,
                        "jScansPositively",
                    ),
                    "jPointsAreConsecutive": codes_get(
                        gid,
                        "jPointsAreConsecutive",
                    ),
                    "alternativeRowScanning": codes_get(
                        gid,
                        "alternativeRowScanning",
                    ),
                }

                values = np.asarray(
                    codes_get_values(gid),
                    dtype=np.float32,
                )

                components[short_name] = (metadata, values)

                print(
                    f"Read {short_name}: "
                    f"{metadata['width']} x {metadata['height']}"
                )

            finally:
                codes_release(gid)

    if "10u" not in components or "10v" not in components:
        raise RuntimeError(
            "Could not find both 10u and 10v at 10 metres "
            "above ground in the GRIB2 file."
        )

    u_metadata, u = components["10u"]
    v_metadata, v = components["10v"]

    # Verify that both components describe the same original grid.
    if u_metadata != v_metadata:
        raise RuntimeError(
            "The U and V components have different grid metadata."
        )

    validate_original_grid(u_metadata, u.size, v.size)

    width = u_metadata["width"]
    height = u_metadata["height"]

    # GFS scans south-to-north.
    # Our frontend expects north-to-south.
    if u_metadata["jScansPositively"]:
        u = u.reshape(height, width)[::-1, :].copy().ravel()
        v = v.reshape(height, width)[::-1, :].copy().ravel()

    # Create metadata describing the normalised grid.
    grid_metadata = {
        "width": width,
        "height": height,
        "west": u_metadata["west"],
        "north": max(
            u_metadata["south"],
            u_metadata["north"],
        ),
        "east": u_metadata["east"],
        "south": min(
            u_metadata["south"],
            u_metadata["north"],
        ),
        "longitudeStep": u_metadata["longitudeStep"],
        "latitudeStep": u_metadata["latitudeStep"],
    }

    return grid_metadata, u, v


def validate_original_grid(
    metadata: dict,
    u_size: int,
    v_size: int,
) -> None:
    width = metadata["width"]
    height = metadata["height"]

    if width != EXPECTED_WIDTH or height != EXPECTED_HEIGHT:
        raise RuntimeError(
            f"Unexpected grid dimensions: {width} x {height}. "
            f"Expected {EXPECTED_WIDTH} x {EXPECTED_HEIGHT}."
        )

    expected_size = width * height

    if u_size != expected_size or v_size != expected_size:
        raise RuntimeError(
            "Wind array sizes do not match grid dimensions."
        )

    if not np.isclose(metadata["west"], 0.0):
        raise RuntimeError(
            "Expected the first longitude to be 0 degrees."
        )

    if not np.isclose(metadata["east"], 359.75):
        raise RuntimeError(
            "Expected the last longitude to be 359.75 degrees."
        )

    if not np.isclose(metadata["south"], -90.0):
        raise RuntimeError(
            "Expected the latitude range to start at -90 degrees."
        )

    if not np.isclose(metadata["north"], 90.0):
        raise RuntimeError(
            "Expected the latitude range to end at 90 degrees."
        )

    if not np.isclose(
        metadata["longitudeStep"],
        EXPECTED_STEP,
    ):
        raise RuntimeError("Unexpected longitude resolution.")

    if not np.isclose(
        metadata["latitudeStep"],
        EXPECTED_STEP,
    ):
        raise RuntimeError("Unexpected latitude resolution.")

    if metadata["iScansNegatively"] != 0:
        raise RuntimeError("Unexpected westward grid scanning.")

    if metadata["jPointsAreConsecutive"] != 0:
        raise RuntimeError("Unexpected column-major grid scanning.")

    if metadata["alternativeRowScanning"] != 0:
        raise RuntimeError("Unexpected alternating row scanning.")


def write_grid(
    output_path: Path,
    metadata: dict,
    u: np.ndarray,
    v: np.ndarray,
) -> None:
    header = {
        "schemaVersion": 1,
        "width": metadata["width"],
        "height": metadata["height"],
        "west": metadata["west"],
        "north": metadata["north"],
        "longitudeStep": metadata["longitudeStep"],
        "latitudeStep": metadata["latitudeStep"],
        "units": "m/s",
        "layout": "north-to-south, west-to-east",
    }

    header_bytes = json.dumps(
        header,
        separators=(",", ":"),
    ).encode("utf-8")

    output_path.parent.mkdir(parents=True, exist_ok=True)

    u = np.asarray(u, dtype="<f4")
    v = np.asarray(v, dtype="<f4")

    if not np.isfinite(u).all() or not np.isfinite(v).all():
        raise RuntimeError(
            "Wind data contains missing or non-finite values."
        )

    with output_path.open("wb") as file:
        # Four-byte little-endian header length.
        file.write(struct.pack("<I", len(header_bytes)))

        # JSON grid metadata.
        file.write(header_bytes)

        # U component followed by V component.
        file.write(u.tobytes(order="C"))
        file.write(v.tobytes(order="C"))

    print(f"Created: {output_path}")
    print(f"Grid: {header['width']} x {header['height']}")
    print(f"Header: {len(header_bytes)} bytes")
    print(
        f"Output size: "
        f"{output_path.stat().st_size / 1024:.1f} KB"
    )

    print(
        f"U wind range: {u.min():.2f} to {u.max():.2f} m/s"
    )
    print(
        f"V wind range: {v.min():.2f} to {v.max():.2f} m/s"
    )


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Convert GFS GRIB2 wind data to a binary grid."
    )

    parser.add_argument(
        "input",
        type=Path,
        help="Input GRIB2 file.",
    )

    parser.add_argument(
        "--output",
        type=Path,
        default=Path(__file__).parent
        / "data"
        / "processed"
        / "wind-grid.bin",
    )

    args = parser.parse_args()

    if not args.input.exists():
        parser.error(f"Input file does not exist: {args.input}")

    metadata, u, v = read_wind_messages(args.input)

    write_grid(
        output_path=args.output,
        metadata=metadata,
        u=u,
        v=v,
    )


if __name__ == "__main__":
    main()
