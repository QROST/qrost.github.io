"""Recover the earlier GANbreeder sequence from the 2019 AE export.

Inputs are the full-rate 1000-frame Comp 1.mp4 and FFmpeg with libwebp.
Only the six thumbnail sheets are needed by the deck. The optional ZIP holds
the 512 px decoded frames and their positions, not the missing source JPEGs.
"""
import argparse
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZipFile

WORKS = Path(__file__).resolve().parents[1] / "assets/img/works"
COUNT = 142
PER_SHEET = 24


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("original", type=Path)
    parser.add_argument("--ffmpeg", default="ffmpeg")
    parser.add_argument("--zip", type=Path)
    args = parser.parse_args()
    if not args.original.is_file() or args.original.is_symlink():
        parser.error("Expected the original MP4 export")
    if args.zip and args.zip.suffix.lower() != ".zip":
        parser.error("Expected a .zip destination")

    # AE time-remap maps 1001 composition frames to the 142-image sequence.
    # The measured change in pixel velocity peaks about 0.85 output frames
    # after each nominal boundary. Use the clean opening frame for plate 1.
    frames = [0] + [int(i * 1001 / COUNT + .85 + .5) for i in range(1, COUNT)]
    terms = [rf"eq(n\,{n})" for n in frames]
    select = "+".join("(" + "+".join(terms[i:i+24]) + ")" for i in range(0, COUNT, 24))
    ffmpeg = [args.ffmpeg, "-nostdin", "-loglevel", "error"]
    with TemporaryDirectory() as tmp:
        path = Path(tmp)
        sequence = str(path / "key-%03d.png")
        subprocess.run(ffmpeg + ["-i", str(args.original), "-vf", "select="+select,
                                 "-fps_mode", "passthrough", "-start_number", "1", sequence], check=True)
        stills = sorted(path.glob("key-*.png"))
        if len(stills) != COUNT:
            raise ValueError("Missing frames in source")
        subprocess.run(ffmpeg + ["-start_number", "1", "-i", sequence, "-vf",
                                 f"scale=208:208:flags=lanczos,tile=5x5:nb_frames={PER_SHEET}",
                                 "-c:v", "libwebp", "-quality", "79", "-compression_level", "6",
                                 "-fps_mode", "passthrough", "-f", "image2",
                                 str(path / "ganbreeder-keys-%d.webp")], check=True)
        sheets = sorted(path.glob("*.webp"))
        if len(sheets) != 6 or max(p.stat().st_size for p in sheets) > 350 * 1024:
            raise ValueError("Check WebP sheet count and size")
        for sheet in sheets:
            (WORKS / sheet.name).write_bytes(sheet.read_bytes())
        if args.zip:
            with ZipFile(args.zip, "w") as archive:
                rows = ["file,frame_zero_based,source_25fps_seconds,deck_10fps_seconds"]
                for still, frame in zip(stills, frames):
                    archive.write(still, still.name)
                    rows.append(f"{still.name},{frame},{frame/25:.2f},{frame/10:.2f}")
                archive.writestr("timing.csv", "\n".join(rows)+"\n")


if __name__ == "__main__":
    main()
