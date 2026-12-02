"""Transcode all 42 video mnemonics from C:\Projects\MQb-Q into public/videos/mnemonics as faststart 720p H.264 MP4s."""
import glob
import os
import shutil
import subprocess
import sys

SRC_ROOT = r"C:\Projects\MQb-Q"
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DST_ROOT = os.path.join(REPO, "public", "videos", "mnemonics")

FFMPEG = shutil.which("ffmpeg")
if not FFMPEG:
    fallback = r"C:\Users\hello\AppData\Local\Programs\Python\Python311\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v7.1.exe"
    if os.path.exists(fallback):
        FFMPEG = fallback
if not FFMPEG:
    raise SystemExit("ffmpeg not found!")

# Canonical bank/question -> output path under public/videos/mnemonics/
BANKS = [
    {
        "folder": "Approach to Histology",
        "subbank": "histology",
        "slugs": {
            1: "colour-room",
            15: "read-books",
            20: "three-muscles",
            26: "down-gut-tube",
            34: "endocrine-cabinet",
            37: "seven-up",
        },
    },
    {
        "folder": "Autoimmune Disorders",
        "subbank": "autoimmune",
        "slugs": {
            3: "boardroom",
            8: "renovation",
            9: "motor-pool",
            12: "bamboo-stairwell",
            16: "cable-run",
            21: "wall-sockets",
            26: "thermostat",
            29: "supply-pipes",
            33: "filtration-plant",
            39: "control-room",
            43: "the-walls",
            47: "water-plant",
            50: "blood-bank",
        },
    },
    {
        "folder": "Biologics",
        "subbank": "biologics",
        "slugs": {
            5: "step-up-ladder",
            12: "hot-t-bone",
            18: "two-signals",
            23: "badge-scanner",
            48: "name-on-vial",
        },
    },
    {
        "folder": "Immunodeficiency",
        "subbank": "immunodeficiency",
        "slugs": {
            5: "empty-nicu",
            7: "thymus-school",
            9: "eczema-clinic",
            12: "bubble-ward",
            17: "locked-doors",
            20: "unregulated-wing",
            23: "fire-hall",
            28: "empty-roster",
            33: "utilities-room",
            36: "sabotaged-watch",
            41: "transplant-wing",
            46: "pharmacy-floor-1",
            50: "pharmacy-floor-2",
        },
    },
    {
        "folder": "Pharmacology",
        "subbank": "pharmacology",
        "slugs": {
            3: "arrivals-and-fuel-tanks",
            10: "docking-ring",
            29: "pressure-deck",
            40: "engineering-licensing-bay",
            49: "mission-control",
        },
    },
]


def find_vm_dir(bank_dir: str) -> str:
    for entry in os.listdir(bank_dir):
        if "video mnemonic" in entry.lower() and os.path.isdir(os.path.join(bank_dir, entry)):
            return os.path.join(bank_dir, entry)
    raise RuntimeError(f"No Video Mnemonics dir in {bank_dir}")


def main():
    only_bank = sys.argv[1].lower() if len(sys.argv) > 1 else None
    total = 0
    for bank in BANKS:
        if only_bank and bank["subbank"] != only_bank:
            continue
        bank_dir = os.path.join(SRC_ROOT, bank["folder"])
        vm_dir = find_vm_dir(bank_dir)
        dst_dir = os.path.join(DST_ROOT, bank["subbank"])
        os.makedirs(dst_dir, exist_ok=True)

        # Verify disk folders match SLUGS keys 1-to-1
        disk_qs = sorted(
            int(d.replace("Question", "").strip())
            for d in os.listdir(vm_dir)
            if d.lower().startswith("question") and os.path.isdir(os.path.join(vm_dir, d))
        )
        expected_qs = sorted(bank["slugs"].keys())
        if disk_qs != expected_qs:
            raise RuntimeError(f"Mismatch in {bank['folder']}: disk={disk_qs} vs map={expected_qs}")

        print(f"\n=== Transcoding {bank['folder']} ({len(expected_qs)} videos) ===", flush=True)
        for q in expected_qs:
            slug = bank["slugs"][q]
            q_dir = os.path.join(vm_dir, f"Question {q}")
            vids = [
                os.path.join(q_dir, f)
                for f in os.listdir(q_dir)
                if f.lower().endswith((".mp4", ".mov", ".m4v", ".webm"))
            ]
            if len(vids) != 1:
                raise RuntimeError(f"Expected 1 video in {q_dir}, found {vids}")
            src = vids[0]
            out = os.path.join(dst_dir, f"{slug}.mp4")
            tmp = out + ".tmp.mp4"
            print(f"  Q{q}: {os.path.basename(src)} -> {bank['subbank']}/{slug}.mp4", flush=True)
            subprocess.run(
                [
                    FFMPEG,
                    "-y",
                    "-loglevel",
                    "error",
                    "-i",
                    src,
                    "-vf",
                    "scale='min(1280,iw)':-2",
                    "-c:v",
                    "libx264",
                    "-preset",
                    "faster",
                    "-crf",
                    "25",
                    "-pix_fmt",
                    "yuv420p",
                    "-c:a",
                    "aac",
                    "-b:a",
                    "128k",
                    "-movflags",
                    "+faststart",
                    tmp,
                ],
                check=True,
            )
            os.replace(tmp, out)
            mb = os.path.getsize(out) / (1024 * 1024)
            print(f"    -> {mb:.2f} MB", flush=True)
            total += 1

    print(f"\nDone transcoding {total} video mnemonics!")


if __name__ == "__main__":
    main()
