import structuredData from './videoMnemonicsStructured.json';

export interface VideoBeat {
  id: string;
  num: number;
  title: string;
  fullTitle: string;
  timeTag: string;
  startSec: number;
  endSec: number;
  onScreen?: string;
  narration?: string;
  firstAidLink?: string;
  whyThere?: string;
  paragraphs: string[];
}

export interface VideoMnemonicMetadata {
  videoNum: number;
  title: string;
  topics: string;
  idea: string;
  beats: VideoBeat[];
  visualAnchors: string[];
}

const VIDEO_ANCHORS: Record<number, string[]> = {
  1: [
    'Hematoxylin (Basic/Cationic) → Basophilic DNA/RNA (Blue/Purple)',
    'Eosin (Acidic/Anionic) → Eosinophilic Cytoplasm & Collagen (Pink/Red)',
    'PACMAN Eats (Causes of Eosinophilia: Parasites, Asthma, Adrenal, Myelo, Allergic, Neoplasia, EGPA)',
    'Special Stains: PAS (Carbs/BM), Trichrome (Type I Collagen), Silver (Type III), Perls (Iron), Congo Red (Amyloid)',
    'Lineage IHC: Cytokeratin (Epithelial), Vimentin (Mesenchymal), Desmin (Muscle), S100 (Neural Crest)',
    'Immunofluorescence: Linear (Anti-GBM), Granular (Lupus/Membranous), Mesangial IgA',
  ],
  2: [
    'Be So Totally Cool, Read Books (Type I: Bone, Type II: Cartilage, Type III: Reticular, Type IV: Basement Membrane)',
    'Collagen Synthesis: Vitamin C for Prolyl/Lysyl Hydroxylation; Copper for Lysyl Oxidase Cross-linking',
    'Cartilage Triad: Hyaline (Type II), Elastic (Ear/Epiglottis), Fibrocartilage (Type I, Intervertebral Discs)',
    'Fracture Healing: Hematoma → Soft Cartilaginous Callus → Bony Callus (Woven) → Remodeling (Lamellar)',
    'Wound Healing: Granulation Tissue (Type III Collagen) → Picrosirius Shift → Mature Scar (Type I Collagen)',
  ],
  3: [
    'Sarcomere Sliding: H & I Bands Shorten, A Band Constant; M Line & Z Discs',
    'Skeletal Muscle: Peripheral Multinucleation, Transverse Striations, T-Tubule + Terminal Cisternae Triad',
    'Cardiac Muscle: Central Nucleus, Intercalated Discs, Gap Junctions, CICR (Calcium-Induced Calcium Release)',
    'Smooth Muscle: Spindle Cells, Corkscrew Nuclei, No Troponin; Calmodulin + MLCK Phosphorylation',
    'Myelin Biology: Schwann Cells (PNS 1:1), Oligodendrocytes (CNS 1:Many); Guillain-Barré vs. MS',
  ],
  4: [
    'GI Wall Layers: Mucosa, Submucosa (Meissner Plexus), Muscularis Externa (Auerbach/Myenteric), Serosa/Adventitia',
    'Barrett Esophagus: Stratified Squamous → Non-Ciliated Columnar with Goblet Cells (Adenocarcinoma Risk)',
    'Stomach: Parietal Cells (Pink/Fried Egg, Acid + IF), Chief Cells (Basophilic, Pepsinogen)',
    'Small Bowel Signatures: Duodenum (Brunner Submucosal Glands), Jejunum (Tallest Villi), Ileum (Peyer Patches)',
    'Liver Lobule Microarchitecture: Zone 1 (Periportal, Oxygen-Rich) vs Zone 3 (Centrilobular, Ischemia/Toxic Vulnerable)',
  ],
  5: [
    'Pituitary Dual Origin: Anterior (Oral Ectoderm / Rathke Pouch), Posterior (Neuroectoderm)',
    'Acidophils (GH, Prolactin) vs Basophils (B-FLAT: TSH, ACTH, FSH, LH)',
    'Adrenal Cortex GFR: Glomerulosa (Aldosterone), Fasciculata (Cortisol), Reticularis (Androgens) → Salt, Sugar, Sex',
    'Thyroid Colloid Follicles (T3/T4) vs Parafollicular C-Cells (Calcitonin)',
    'Pharyngeal Pouches: 3rd Pouch (Inferior Parathyroid + Thymus), 4th Pouch (Superior Parathyroid)',
  ],
  6: [
    'Testis Microarchitecture: Sertoli Cells (Blood-Testis Barrier, Inhibin B, ABP) & Leydig Cells (Testosterone)',
    'SEVEN UP Path: Seminiferous Tubules → Epididymis → Vas Deferens → Ejaculatory Duct → Urethra → Penis',
    'Cell Surface Specializations: Microvilli (Actin core), Cilia (9+2 Microtubules + Dynein arms), Stereocilia',
    'Urinary Tract Transitions: Transitional / Urothelium (Umbrella Cells, Distensibility, Plaques)',
  ],
};

export function getVideoMnemonicData(videoUrl: string | null | undefined): VideoMnemonicMetadata | null {
  if (!videoUrl) return null;

  const urlLower = videoUrl.toLowerCase();
  let foundNum = 0;

  if (urlLower.includes('video_1') || urlLower.includes('colour_room') || urlLower.includes('colour-room')) {
    foundNum = 1;
  } else if (urlLower.includes('video_2') || urlLower.includes('read_books') || urlLower.includes('read-books')) {
    foundNum = 2;
  } else if (urlLower.includes('video_3') || urlLower.includes('three_muscles') || urlLower.includes('three-muscles')) {
    foundNum = 3;
  } else if (urlLower.includes('video_4') || urlLower.includes('down_the_gut') || urlLower.includes('down-gut-tube')) {
    foundNum = 4;
  } else if (urlLower.includes('video_5') || urlLower.includes('endocrine_cabinet') || urlLower.includes('endocrine-cabinet')) {
    foundNum = 5;
  } else if (urlLower.includes('video_6') || urlLower.includes('seven_up') || urlLower.includes('seven-up')) {
    foundNum = 6;
  }

  if (!foundNum) return null;

  const raw = (structuredData as Record<string, any>)[String(foundNum)];
  if (!raw) return null;

  return {
    videoNum: foundNum,
    title: raw.title,
    topics: raw.topics || '',
    idea: raw.idea || '',
    beats: raw.beats || [],
    visualAnchors: VIDEO_ANCHORS[foundNum] || [],
  };
}
