export interface FaqItem {
  q: string;
  a: string;
}

export const FAQ: FaqItem[] = [
  {
    q: 'How is MicroQBank different from a large subscription bank?',
    a: 'Each bank covers one system or topic in depth, and you study only what you need. Every bank is open to every student, so there is nothing to buy and no subscription.',
  },
  {
    q: 'Do all answer choices get an explanation?',
    a: 'Yes. Each question explains why the correct answer is right and why every other option is wrong, including the common traps that make a distractor tempting.',
  },
  {
    q: 'What is the difference between tutor and timed mode?',
    a: 'Tutor mode reveals the explanation as soon as you submit each answer. Timed mode runs under an exam-style countdown and shows explanations when you finish the block.',
  },
  {
    q: 'Does the interface resemble the real exam?',
    a: 'It follows the same working pattern: a question navigator, flagging, answer strikethrough, a lab values panel, a calculator and a high-contrast mode. It is an independent tool and is not the official testing software.',
  },
  {
    q: 'Are the comparison tables selectable text?',
    a: 'Yes. Tables are real text, so you can search, copy and highlight them rather than working from flattened images.',
  },
  {
    q: 'What are the video mnemonics?',
    a: 'Short HD videos attached to selected questions that anchor a pathway or diagnostic criteria visually. They sit alongside the written explanation.',
  },
  {
    q: 'Do I need to pay to open a question bank?',
    a: 'No. Create an account and every question bank is open to you. If something is not working, contact support from your account.',
  },
  {
    q: 'Is MicroQBank affiliated with the NBME or USMLE?',
    a: 'No. MicroQBank is independent. USMLE is a joint programme of the FSMB and NBME, and these organisations do not endorse this product.',
  },
];
