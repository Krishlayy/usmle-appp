"""Transcode the Immunodeficiency video mnemonics to browser-safe 720p H.264 mp4.

usage: python scripts/stage_immunodeficiency_videos.py

Source: C:\\Projects\\MQb-Q\\Immunodeficiency\\video mnemonics\\Question N\\*.mov|mp4
Output: public/videos/mnemonics/immunodeficiency/<slug>.mp4 (served via src/lib/videoUrl.ts)
"""
import glob
import os
import shutil
import subprocess

SRC = r"C:\Projects\MQb-Q\Immunodeficiency\video mnemonics"
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DST = os.path.join(REPO, "public", "videos", "mnemonics", "immunodeficiency")

# question number -> output slug (single source of truth: also used by ingest_immunodeficiency_qbank.ts)
SLUGS = {
    5: "empty-nicu", 7: "thymus-school", 9: "eczema-clinic", 12: "bubble-ward",
    17: "locked-doors", 20: "unregulated-wing", 23: "fire-hall", 28: "empty-roster",
    33: "utilities-room", 36: "sabotaged-watch", 41: "transplant-wing",
    46: "pharmacy-floor-1", 50: "pharmacy-floor-2",
}

ffmpeg = shutil.which("ffmpeg")
if not ffmpeg:
    raise SystemExit("ffmpeg not on PATH")
os.makedirs(DST, exist_ok=True)

for q, slug in SLUGS.items():
    vids = [f for f in glob.glob(os.path.join(SRC, f"Question {q}", "*")) if f.lower().endswith((".mov", ".mp4"))]
    if len(vids) != 1:
        print(f"Q{q}: expected 1 video, found {vids}")
        continue
    out = os.path.join(DST, f"{slug}.mp4")
    tmp = out + ".tmp.mp4"
    print(f"Q{q} {os.path.basename(vids[0])} -> {slug}.mp4", flush=True)
    subprocess.run(
        [ffmpeg, "-y", "-loglevel", "error", "-i", vids[0],
         "-vf", "scale='min(1280,iw)':-2", "-c:v", "libx264", "-preset", "medium", "-crf", "27",
         "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", tmp],
        check=True)
    os.replace(tmp, out)
    print(f"  done {os.path.getsize(out) // 2**20} MB", flush=True)
print("ALL DONE")
