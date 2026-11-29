import os
import glob
import json
import re
import docx

SOURCE_DIR = r"C:\Projects\MQb-Q\Autoimmune Disorders\Video Mnemonics"
OUTPUT_JSON = r"scripts\extracted_autoimmune_mnemonics.json"

QUESTION_MAPPINGS = {
    3: {"videoNum": 1, "r2File": "boardroom.mp4", "defaultTitle": "Video 1 — “The Boardroom Coup” (Lupus & APS)"},
    8: {"videoNum": 2, "r2File": "renovation.mp4", "defaultTitle": "Video 2 — “The Renovation Wing” (Connective Tissue)"},
    9: {"videoNum": 3, "r2File": "motor-pool.mp4", "defaultTitle": "Video 3 — “The Motor Pool” (Myositis & Neuromuscular)"},
    12: {"videoNum": 4, "r2File": "bamboo-stairwell.mp4", "defaultTitle": "Video 4 — “The Bamboo Staircase” (Ankylosing Spondylitis)"},
    16: {"videoNum": 5, "r2File": "cable-run.mp4", "defaultTitle": "Video 5 — “The Power Cables” (Large & Medium Vessel Vasculitis)"},
    21: {"videoNum": 6, "r2File": "wall-sockets.mp4", "defaultTitle": "Video 6 — “The Wall Sockets” (Small Vessel Vasculitis)"},
    26: {"videoNum": 7, "r2File": "thermostat.mp4", "defaultTitle": "Video 7 — “The Thermostat Room” (Endocrine Autoimmunity)"},
    29: {"videoNum": 8, "r2File": "supply-pipes.mp4", "defaultTitle": "Video 8 — “The Supply Pipes” (GI & Alimentary Autoimmunity)"},
    33: {"videoNum": 9, "r2File": "filtration-plant.mp4", "defaultTitle": "Video 9 — “The Filtration Plant” (Hepatobiliary Autoimmunity)"},
    39: {"videoNum": 10, "r2File": "control-room.mp4", "defaultTitle": "Video 10 — “The Control Room” (Neurological Autoimmunity)"},
    43: {"videoNum": 11, "r2File": "the-walls.mp4", "defaultTitle": "Video 11 — “The Walls” (Dermatological Autoimmunity)"},
    47: {"videoNum": 12, "r2File": "water-plant.mp4", "defaultTitle": "Video 12 — “The Water Plant” (Renal Autoimmunity & Glomerulonephritis)"},
    50: {"videoNum": 13, "r2File": "blood-bank.mp4", "defaultTitle": "Video 13 — “The Blood Bank” (Hematologic Autoimmunity)"},
}

def parse_time_tag(text):
    m = re.search(r'\((\d+):(\d+)[–-](\d+):(\d+)\)', text)
    if m:
        start = int(m.group(1)) * 60 + int(m.group(2))
        end = int(m.group(3)) * 60 + int(m.group(4))
        return start, end, f"{m.group(1)}:{m.group(2).zfill(2)} - {m.group(3)}:{m.group(4).zfill(2)}"
    return 0, 0, ""

results = {}

for q_num, info in QUESTION_MAPPINGS.items():
    folder = os.path.join(SOURCE_DIR, f"Question {q_num}")
    if not os.path.exists(folder):
        print(f"Warning: Folder not found: {folder}")
        continue

    docx_files = glob.glob(os.path.join(folder, "*.docx"))
    if not docx_files:
        print(f"Warning: No docx found in {folder}")
        continue

    docx_path = docx_files[0]
    doc = docx.Document(docx_path)

    title = info["defaultTitle"]
    topics = ""
    idea = []
    beats = []
    current_beat = None
    in_beats = False
    in_idea = False

    for p in doc.paragraphs:
        t = p.text.strip()
        if not t:
            continue

        if re.match(r'^(?:Mnemonic|Video)\s*\d+', t, re.I):
            title = t
        elif t.lower().startswith('topics:'):
            topics = t.replace('Topics:', '').replace('topics:', '').strip()
        elif 'the idea behind' in t.lower() or 'the framework' in t.lower():
            in_idea = True
            in_beats = False
        elif 'beat-by-beat' in t.lower() or 'walkthrough' in t.lower():
            in_beats = True
            in_idea = False
        elif in_idea:
            if not t.lower().startswith('what this page is for'):
                idea.append(t)
        elif in_beats:
            # Check for beat heading
            beat_match = re.match(r'^(?:Title|Beat\s*\d+|Cold\s*open).*?\(\d+:\d+[–-]\d+:\d+\)', t, re.I)
            if beat_match:
                if current_beat:
                    beats.append(current_beat)
                start, end, time_str = parse_time_tag(t)
                clean_title = re.sub(r'\(.*?\)', '', t).strip()
                clean_title = re.sub(r'^(?:Beat\s*\d+|Title|Cold\s*open)\s*[–—]\s*', '', clean_title).strip()
                current_beat = {
                    "id": f"beat-{len(beats) + 1}",
                    "num": len(beats) + 1,
                    "title": clean_title,
                    "fullTitle": t,
                    "timeTag": time_str,
                    "startSec": start,
                    "endSec": end,
                    "onScreen": "",
                    "narration": "",
                    "firstAidLink": "",
                    "paragraphs": []
                }
            elif current_beat:
                if t.startswith('On screen:'):
                    current_beat["onScreen"] = t.replace('On screen:', '').strip()
                elif t.startswith('Audio:') or t.startswith('Narration:'):
                    current_beat["narration"] = t.replace('Audio:', '').replace('Narration:', '').strip()
                elif t.startswith('First Aid link:') or t.startswith('First Aid Board Link:') or t.startswith('First Aid:'):
                    current_beat["firstAidLink"] = re.sub(r'^First\s*Aid\s*(?:link|Board Link)?:\s*', '', t, flags=re.I).strip()
                else:
                    current_beat["paragraphs"].append(t)

    if current_beat:
        beats.append(current_beat)

    results[str(q_num)] = {
        "questionNum": q_num,
        "videoNum": info["videoNum"],
        "title": title,
        "topics": topics,
        "idea": "\n\n".join(idea),
        "r2Url": f"https://pub-c41d355e448b44148957890140c7165a.r2.dev/videos/mnemonics/autoimmune/{info['r2File']}",
        "beats": beats
    }
    print(f"Parsed Question {q_num} ({title}): {len(beats)} beats")

with open(OUTPUT_JSON, "w", encoding="utf-8") as f:
    json.dump(results, f, indent=2, ensure_ascii=False)

print(f"\nSaved {len(results)} autoimmune mnemonic text companions to {OUTPUT_JSON}")
