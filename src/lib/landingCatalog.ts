// Curated presentation copy (topics, preview clip) layered by slug onto live catalog data. Never a stand-in for missing banks.

export interface LandingQBankItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  totalQuestions: number;
  specialtyTag: string;
  topics: string[];
  exhibitCount: number;
  mnemonicCount: number;
  previewVideoUrl?: string;
}

export const CURATED_BANKS: LandingQBankItem[] = [
  {
    id: 'approach-to-histology',
    title: 'Approach to Histology',
    slug: 'approach-to-histology',
    description: 'High-yield USMLE Step 1 histology concepts, tissue preparation artifacts, organ-level microarchitecture, and diagnostic features with integrated video mnemonics.',
    totalQuestions: 50,
    specialtyTag: 'PATHOLOGY & HISTOLOGY',
    topics: ['H&E & Special Stains', 'Connective Tissue & Collagen', 'Muscle & Nerve', 'GI & Hepatobiliary', 'Endocrine & Skin'],
    exhibitCount: 22,
    mnemonicCount: 6,
    previewVideoUrl: '/videos/mnemonics/histology/colour-room.mp4',
  },
  {
    id: 'autoimmune-diseases',
    title: 'Autoimmune Diseases Q-Bank',
    slug: 'autoimmune-diseases',
    description: 'Master SLE, Rheumatoid Arthritis, Scleroderma, Vasculitides, and HLA associations with high-yield distractor analysis and clinical recall mnemonics.',
    totalQuestions: 50,
    specialtyTag: 'IMMUNOLOGY / RHEUMATOLOGY',
    topics: ['Systemic Lupus (SLE)', 'Rheumatoid Arthritis', 'Connective Tissue & Myositis', 'Vasculitides', 'Organ Autoimmunity'],
    exhibitCount: 0,
    mnemonicCount: 13,
    previewVideoUrl: '/videos/mnemonics/autoimmune/bamboo-stairwell.mp4',
  },
  {
    id: 'biologics-and-their-targets',
    title: 'Biologics & Targeted Therapeutics',
    slug: 'biologics-and-their-targets',
    description: 'Monoclonal antibodies, TNF inhibitors, checkpoint inhibitors, and receptor antagonists with precise clinical indication mechanisms.',
    totalQuestions: 50,
    specialtyTag: 'PHARMACOLOGY / ONCOLOGY',
    topics: ['IL & Cytokine Blockade', 'Step-Up Ladder & TNF-α', 'Immune Checkpoints (PD-1/CTLA-4)', 'Receptor Targets & Suffixes', 'Nomenclature & Safety'],
    exhibitCount: 0,
    mnemonicCount: 5,
    previewVideoUrl: '/videos/mnemonics/biologics/badge-scanner.mp4',
  },
  {
    id: 'immunodeficiency-disorders',
    title: 'Immunodeficiency Disorders Q-Bank',
    slug: 'immunodeficiency-disorders',
    description: 'SCID, Bruton Agammaglobulinemia, CVID, DiGeorge Syndrome, and complement deficiencies thoroughly mapped to visual memory anchors.',
    totalQuestions: 50,
    specialtyTag: 'IMMUNOLOGY / GENETICS',
    topics: ['B-Cell & Ig Deficiencies', 'T-Cell & Combined Defects (SCID)', 'Phagocytic & Complement Disorders', 'Transplant Immunology', 'Immunosuppressants'],
    exhibitCount: 0,
    mnemonicCount: 13,
    previewVideoUrl: '/videos/mnemonics/immunodeficiency/eczema-clinic.mp4',
  },
  {
    id: 'basic-pharmacology',
    title: 'Basic Pharmacology Q-Bank',
    slug: 'basic-pharmacology',
    description: 'Pharmacokinetics, membrane transport, ion trapping, volume of distribution, CYP450 metabolism, clearance, dose-response curves, and autonomic pharmacology.',
    totalQuestions: 50,
    specialtyTag: 'PHARMACOLOGY',
    topics: ['Membrane Transport & Ion Trapping', 'Volume of Distribution & Half-Life', 'CYP450 Metabolism & First-Pass', 'Dose-Response & Therapeutic Index', 'Autonomic Pharmacology'],
    exhibitCount: 14,
    mnemonicCount: 5,
    previewVideoUrl: '/videos/mnemonics/pharmacology/arrivals-and-fuel-tanks.mp4',
  },
];
