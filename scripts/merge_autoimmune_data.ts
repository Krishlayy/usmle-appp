import fs from 'fs';
import path from 'path';

const structuredPath = path.join(__dirname, '../src/lib/videoMnemonicsStructured.json');
const autoimmunePath = path.join(__dirname, 'extracted_autoimmune_mnemonics.json');

const structured = JSON.parse(fs.readFileSync(structuredPath, 'utf-8'));
const autoimmune = JSON.parse(fs.readFileSync(autoimmunePath, 'utf-8'));

// Keys in autoimmune are question numbers: '3', '8', '9', '12', '16', '21', '26', '29', '33', '39', '43', '47', '50'
// We will store them in structured json under both question number keys prefixed with `autoimmune-` and slug keys:
const SLUG_MAPPING: Record<string, string> = {
  '3': 'boardroom',
  '8': 'renovation',
  '9': 'motor-pool',
  '12': 'bamboo-stairwell',
  '16': 'cable-run',
  '21': 'wall-sockets',
  '26': 'thermostat',
  '29': 'supply-pipes',
  '33': 'filtration-plant',
  '39': 'control-room',
  '43': 'the-walls',
  '47': 'water-plant',
  '50': 'blood-bank',
};

for (const [qNum, data] of Object.entries(autoimmune) as [string, any][]) {
  const slug = SLUG_MAPPING[qNum];
  const item = {
    ...data,
    qbank: 'autoimmune-diseases',
    questionNumber: Number(qNum),
    slug,
  };
  structured[`autoimmune-${qNum}`] = item;
  if (slug) {
    structured[`autoimmune-${slug}`] = item;
  }
}

fs.writeFileSync(structuredPath, JSON.stringify(structured, null, 2), 'utf-8');
console.log('Successfully merged autoimmune mnemonics into videoMnemonicsStructured.json');
console.log('Total keys now:', Object.keys(structured).length);
