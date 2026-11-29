"""
Extracts rich clinical companion text from all 6 Video Text-Companion DOCX files:
- Video 1: The Colour Room
- Video 2: Be So Totally Cool, Read Books
- Video 3: Three Muscles and a Wire
- Video 4: Down the Gut Tube
- Video 5: The Endocrine Cabinet
- Video 6: Seven Up
"""

import os
import glob
import json
import re
import docx

SOURCE_DIR = r"C:\Projects\MQb-Q\Approach to Histology\Video Mnemonics"

def parse_docx_companion(docx_path):
    doc = docx.Document(docx_path)
    paragraphs = [p.text.strip() for p in doc.paragraphs if p.text.strip()]
    
    title = paragraphs[0] if paragraphs else "High-Yield Video Mnemonic"
    topics = ""
    idea = ""
    beats = []
    
    current_section = None
    idea_lines = []
    beat_buffer = []
    current_beat_title = None
    
    for p in paragraphs:
        if p.startswith("Topics:"):
            topics = p.replace("Topics:", "").strip()
            continue
        elif "The idea behind this episode" in p:
            current_section = "idea"
            continue
        elif "Beat-by-beat walkthrough" in p:
            current_section = "beats"
            continue
        
        if current_section == "idea":
            if "Beat-by-beat walkthrough" in p or p.startswith("Beat ") or p.startswith("Title ("):
                current_section = "beats"
            else:
                idea_lines.append(p)
                continue
                
        if current_section == "beats":
            # Match beat headers like: "Beat 1 — H&E, every slide takes two baths (0:03–0:07)" or "Title (0:00–0:02)"
            if re.match(r'^(?:Beat\s*\d+|Title)\s*[\—\-]?\s*.*?\(\d+:\d+', p):
                if current_beat_title:
                    beats.append({
                        "title": current_beat_title,
                        "content": "\n\n".join(beat_buffer)
                    })
                    beat_buffer = []
                current_beat_title = p
            else:
                if current_beat_title:
                    beat_buffer.append(p)
    
    if current_beat_title and beat_buffer:
        beats.append({
            "title": current_beat_title,
            "content": "\n\n".join(beat_buffer)
        })
        
    full_text = "\n\n".join(paragraphs)
    return {
        "title": title,
        "topics": topics,
        "idea": "\n\n".join(idea_lines),
        "beats": beats,
        "raw_text": full_text
    }

def main():
    results = {}
    q_map = {
        "Question 1": 1,
        "Question 15": 2,
        "Question 20": 3,
        "Question 26": 4,
        "Question 34": 5,
        "Question 37": 6,
    }
    
    for q_folder, vid_idx in q_map.items():
        folder_path = os.path.join(SOURCE_DIR, q_folder)
        docs = glob.glob(os.path.join(folder_path, "*.docx"))
        movs = glob.glob(os.path.join(folder_path, "*.mov"))
        if docs:
            data = parse_docx_companion(docs[0])
            mov_file = os.path.basename(movs[0]) if movs else None
            data["video_num"] = vid_idx
            data["mov_file"] = mov_file
            results[vid_idx] = data
            print(f"Parsed Video {vid_idx}: {data['title']} ({len(data['beats'])} beats)")
            
    out_path = os.path.join(os.path.dirname(__file__), "extracted_histology_mnemonics.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2, ensure_ascii=False)
    print(f"Saved {len(results)} companions to {out_path}")

if __name__ == "__main__":
    main()
