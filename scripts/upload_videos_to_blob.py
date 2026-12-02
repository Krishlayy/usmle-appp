"""Upload all transcoded video mnemonics in public/videos/mnemonics to Vercel Blob (overwrite cleanly)."""
import json
import os
import urllib.error
import urllib.request

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENV_PATH = os.path.join(REPO, ".env.vercel.local")
VIDEOS_DIR = os.path.join(REPO, "public", "videos", "mnemonics")


def get_blob_token() -> str:
    if os.environ.get("BLOB_READ_WRITE_TOKEN"):
        return os.environ["BLOB_READ_WRITE_TOKEN"]
    if os.path.exists(ENV_PATH):
        with open(ENV_PATH, "r", encoding="utf-8") as f:
            for line in f:
                if line.startswith("BLOB_READ_WRITE_TOKEN="):
                    return line.split("=", 1)[1].strip().strip('"')
    raise RuntimeError("BLOB_READ_WRITE_TOKEN not found")


def main():
    token = get_blob_token()
    files = []
    for root, _, names in os.walk(VIDEOS_DIR):
        for name in sorted(names):
            if name.lower().endswith(".mp4"):
                full = os.path.join(root, name)
                rel = os.path.relpath(full, os.path.join(REPO, "public")).replace("\\", "/")
                files.append((full, rel))

    print(f"Uploading {len(files)} MP4 files to Vercel Blob...", flush=True)
    for idx, (full, rel) in enumerate(files, 1):
        size_mb = os.path.getsize(full) / (1024 * 1024)
        with open(full, "rb") as f:
            data = f.read()
        url = f"https://blob.vercel-storage.com/{rel}"
        req = urllib.request.Request(
            url,
            data=data,
            method="PUT",
            headers={
                "Authorization": f"Bearer {token}",
                "x-api-version": "7",
                "x-content-type": "video/mp4",
                "x-add-random-suffix": "0",
                "x-allow-overwrite": "1",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=180) as res:
                body = json.loads(res.read().decode("utf-8"))
                print(f"  [{idx}/{len(files)}] {rel} ({size_mb:.2f} MB) -> {body.get('url')}", flush=True)
        except urllib.error.HTTPError as e:
            print(f"  ERROR [{idx}/{len(files)}] {rel}: {e.code} {e.read().decode('utf-8', errors='ignore')}", flush=True)
            raise

    print("All videos uploaded to Vercel Blob successfully!")


if __name__ == "__main__":
    main()
