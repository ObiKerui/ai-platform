

#!/usr/bin/env python3

"""Download global 10 m U/V wind components from NOAA GFS."""

import argparse
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

BASE_URL = (
    "https://nomads.ncep.noaa.gov/"
    "cgi-bin/filter_gfs_0p25.pl"
)


def download_gfs(
    date: str,
    cycle: str,
    forecast_hour: str,
    output_dir: Path,
) -> Path:
    filename = (
        f"gfs.t{cycle}z.pgrb2.0p25.f{forecast_hour}"
    )

    params = {
        "file": filename,
        "var_UGRD": "on",
        "var_VGRD": "on",
        "lev_10_m_above_ground": "on",
        "subregion": "",
        "leftlon": "0",
        "rightlon": "359.75",
        "toplat": "90",
        "bottomlat": "-90",
        "dir": f"/gfs.{date}/{cycle}/atmos",
    }

    url = f"{BASE_URL}?{urllib.parse.urlencode(params)}"

    output_dir.mkdir(parents=True, exist_ok=True)
    output_path = output_dir / f"{filename}.grib2"

    request = urllib.request.Request(
        url,
        headers={"User-Agent": "CesiumWindVisualisation/1.0"},
    )

    print(f"Downloading: {filename}")
    print(f"Source: {url}")

    try:
        with urllib.request.urlopen(request, timeout=120) as response:
            content_type = response.headers.get("Content-Type", "")

            if "text/html" in content_type.lower():
                raise RuntimeError(
                    "NOAA returned an HTML page instead of GRIB2 data. "
                    "Check the date, cycle and forecast hour."
                )

            with output_path.open("wb") as output:
                while chunk := response.read(1024 * 1024):
                    output.write(chunk)

    except urllib.error.HTTPError as exc:
        raise RuntimeError(
            f"NOAA download failed with HTTP {exc.code}: {exc.reason}"
        ) from exc

    if not output_path.exists() or output_path.stat().st_size == 0:
        raise RuntimeError("The downloaded file is empty.")

    print(
        f"Downloaded {output_path.stat().st_size / 1024:.1f} KB "
        f"to {output_path}"
    )

    return output_path


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Download NOAA GFS 0.25 degree 10 m wind data."
    )

    parser.add_argument(
        "--date",
        required=True,
        help="Model run date in YYYYMMDD format.",
    )

    parser.add_argument(
        "--cycle",
        required=True,
        choices=["00", "06", "12", "18"],
        help="Model run cycle in UTC.",
    )

    parser.add_argument(
        "--forecast-hour",
        default="000",
        help="Forecast hour, e.g. 000, 003, 006.",
    )

    parser.add_argument(
        "--output-dir",
        type=Path,
        default=Path(__file__).parent / "data" / "raw",
    )

    args = parser.parse_args()

    if (
        len(args.date) != 8
        or not args.date.isdigit()
    ):
        parser.error("--date must use YYYYMMDD format.")

    if (
        len(args.forecast_hour) != 3
        or not args.forecast_hour.isdigit()
    ):
        parser.error("--forecast-hour must be three digits, e.g. 000.")

    download_gfs(
        date=args.date,
        cycle=args.cycle,
        forecast_hour=args.forecast_hour,
        output_dir=args.output_dir,
    )


if __name__ == "__main__":
    main()
