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

const AUTOIMMUNE_ANCHORS: Record<string, string[]> = {
  'boardroom': [
    'CEO of Immunopia: SLE (Systemic Lupus Erythematosus) Boardroom Coup',
    'ANA sensitive (>99%), Anti-dsDNA specific for lupus nephritis, Anti-Sm (Smith) most specific',
    'Drug-Induced Lupus (SHIPP): Sulfonamides, Hydralazine, Isoniazid, Procainamide, Phenytoin → Anti-Histone positive',
    'Antiphospholipid Syndrome (APS): Lupus anticoagulant, Anticardiolipin, Anti-beta2-glycoprotein 1 → Thrombosis & Miscarriage',
  ],
  'renovation': [
    'Systemic Sclerosis (Scleroderma): Limited (CREST) vs Diffuse Cutaneous',
    'CREST: Calcinosis, Raynaud, Esophageal dysmotility, Sclerodactyly, Telangiectasia → Anti-Centromere',
    'Diffuse Scleroderma: Rapid skin thickening, Early visceral involvement (Renal crisis, ILD) → Anti-Scl-70 (DNA topoisomerase I) & Anti-RNA pol III',
  ],
  'motor-pool': [
    'Idiopathic Inflammatory Myopathies: Polymyositis vs Dermatomyositis',
    'Polymyositis: Endomysial CD8+ T-cell infiltration, Proximal symmetric weakness without rash',
    'Dermatomyositis: Perimysial CD4+ infiltration, Gottron papules, Heliotrope rash, Malignancy risk',
    'Autoantibodies: Anti-Jo-1 (Histidyl-tRNA synthetase, Lung disease/Mechanic hands), Anti-Mi-2',
  ],
  'bamboo-stairwell': [
    'Seronegative Spondyloarthropathies: PAIR (Psoriatic, Ankylosing spondylitis, IBD-associated, Reactive)',
    'HLA-B27 strong association; Absence of Rheumatoid Factor (RF)',
    'Ankylosing Spondylitis: Bamboo spine, Sacroiliitis, Syndesmophytes, Anterior uveitis, Aortic regurgitation',
  ],
  'cable-run': [
    'Rheumatoid Arthritis (RA): Symmetrical peripheral polyarthritis, MCP and PIP involvement (spares DIP)',
    'Rheumatoid Factor (IgM against Fc of IgG), Anti-CCP (Cyclic Citrullinated Peptide, highest specificity)',
    'Synovial Pannus formation: Type IV hypersensitivity, Erosion of cartilage and subchondral bone',
  ],
  'wall-sockets': [
    'Sjögren Syndrome: Autoimmune destruction of exocrine glands (Lacrimal & Salivary)',
    'Keratoconjunctivitis sicca (dry eyes), Xerostomia (dry mouth), Bilateral parotid enlargement',
    'Autoantibodies: Anti-Ro/SSA & Anti-La/SSB; High risk of B-cell non-Hodgkin lymphoma',
  ],
  'thermostat': [
    'Autoimmune Thyroiditis: Hashimoto (Chronic lymphocytic) vs Graves Disease',
    'Hashimoto: Hurthle cells, Lymphoid follicles with germinal centers; Anti-TPO & Anti-Thyroglobulin',
    'Graves: TSH-receptor activating antibodies, Diffuse toxic goiter, Exophthalmos, Pretibial myxedema',
  ],
  'supply-pipes': [
    'Systemic Vasculitides: Large, Medium, and Small Vessel classifications',
    'Large Vessel: Giant Cell (Temporal) & Takayasu Arteritis (Pulseless disease, young Asian females)',
    'Medium Vessel: Polyarteritis Nodosa (Hepatitis B linked, transmural necrotizing inflammation, spares lungs)',
    'Kawasaki Disease: Conjunctival injection, Rash, Adenopathy, Strawberry tongue, Hand-foot changes, Coronary aneurysms',
  ],
  'filtration-plant': [
    'ANCA-Associated Small Vessel Vasculitides: Granulomatosis with Polyangiitis (GPA) vs Microscopic Polyangiitis (MPA)',
    'GPA (Wegener): PR3-ANCA / c-ANCA; Nasopharyngeal ulceration, Cavitary lung lesions, Glomerulonephritis',
    'MPA: MPO-ANCA / p-ANCA; Necrotizing glomerulonephritis and pulmonary capillaritis; No nasopharyngeal or granulomatous lesions',
    'EGPA (Churg-Strauss): p-ANCA, Asthma, Eosinophilia, Peripheral neuropathy',
  ],
  'control-room': [
    'Myasthenia Gravis vs Lambert-Eaton Myasthenic Syndrome (LEMS)',
    'Myasthenia Gravis: Postsynaptic AChR autoantibodies; Fatigable muscle weakness worse with use; Thymoma association',
    'LEMS: Presynaptic Voltage-Gated Calcium Channel (VGCC) antibodies; Proximal weakness IMPROVES with use; Small cell lung cancer',
  ],
  'the-walls': [
    'Autoimmune Blistering Dermatoses: Pemphigus Vulgaris vs Bullous Pemphigoid',
    'Pemphigus Vulgaris: Anti-Desmoglein-1/3 (Desmosomes); Intraepidermal flaccid bullae, Oral mucosa involved, Nikolsky positive, Net-like IF',
    'Bullous Pemphigoid: Anti-Hemidesmosome (BP180/BP230); Subepidermal tense bullae, Oral mucosa spared, Nikolsky negative, Linear IF',
  ],
  'water-plant': [
    'Glomerulonephritis & Nephrotic/Nephritic Syndromes',
    'Goodpasture (Anti-GBM): Alpha-3 chain of Type IV collagen; Linear immunofluorescence along capillary loops',
    'Poststreptococcal Glomerulonephritis (PSGN): Subepithelial humps, "Starry sky" granular IF, Low C3 complement',
    'IgA Nephropathy (Berger): Mesangial IgA deposition following mucosal infection',
  ],
  'blood-bank': [
    'Autoimmune Hemolytic Anemia (AIHA) & Immune Thrombocytopenia (ITP)',
    'Warm AIHA: IgG autoantibodies against RBC antigens; Extravascular splenic hemolysis; Spherocytes; Positive direct Coombs',
    'Cold AIHA: IgM agglutinins (Mycoplasma, EBV); Intravascular/complement-mediated; Acrocyanosis',
    'ITP: Anti-GpIIb/IIIa antibodies; Megakaryocytes in marrow, Isolated thrombocytopenia without splenomegaly',
  ],
};

export function getVideoMnemonicData(videoUrl: string | null | undefined): VideoMnemonicMetadata | null {
  if (!videoUrl) return null;

  const urlLower = videoUrl.toLowerCase();
  let foundNum = 0;
  let autoimmuneKey = '';

  // 1. Histology Matcher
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

  // 2. Autoimmune Matcher
  if (!foundNum) {
    if (urlLower.includes('boardroom')) autoimmuneKey = 'boardroom';
    else if (urlLower.includes('renovation')) autoimmuneKey = 'renovation';
    else if (urlLower.includes('motor-pool') || urlLower.includes('motor_pool') || urlLower.includes('elevator')) autoimmuneKey = 'motor-pool';
    else if (urlLower.includes('bamboo')) autoimmuneKey = 'bamboo-stairwell';
    else if (urlLower.includes('cable') || urlLower.includes('power-cables') || urlLower.includes('power_cables')) autoimmuneKey = 'cable-run';
    else if (urlLower.includes('wall-socket') || urlLower.includes('wall_socket') || urlLower.includes('sockets')) autoimmuneKey = 'wall-sockets';
    else if (urlLower.includes('thermostat')) autoimmuneKey = 'thermostat';
    else if (urlLower.includes('supply-pipe') || urlLower.includes('supply_pipe')) autoimmuneKey = 'supply-pipes';
    else if (urlLower.includes('filtration-plant') || urlLower.includes('immunopia')) autoimmuneKey = 'filtration-plant';
    else if (urlLower.includes('control-room') || urlLower.includes('control_room')) autoimmuneKey = 'control-room';
    else if (urlLower.includes('the-walls') || urlLower.includes('the_walls') || urlLower.includes('the%20walls')) autoimmuneKey = 'the-walls';
    else if (urlLower.includes('water-plant') || urlLower.includes('water_plant')) autoimmuneKey = 'water-plant';
    else if (urlLower.includes('blood-bank') || urlLower.includes('blood_bank')) autoimmuneKey = 'blood-bank';
  }

  if (foundNum) {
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

  if (autoimmuneKey) {
    const raw = (structuredData as Record<string, any>)[`autoimmune-${autoimmuneKey}`];
    if (!raw) return null;
    return {
      videoNum: raw.questionNumber || 0,
      title: raw.title,
      topics: raw.topics || '',
      idea: raw.idea || '',
      beats: raw.beats || [],
      visualAnchors: AUTOIMMUNE_ANCHORS[autoimmuneKey] || [],
    };
  }

  return null;
}
