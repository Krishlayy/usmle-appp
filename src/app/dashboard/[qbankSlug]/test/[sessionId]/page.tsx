import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { verifyQbankAccess } from '@/lib/verifyQbankAccess';
import { TestPlayer } from '@/components/TestPlayer';
import { TestSecurityOverlay } from '@/components/TestSecurityOverlay';
import { headers } from 'next/headers';
import { parseOptions } from '@/lib/grading';
import { isStaffRole } from '@/lib/access';
import { getOptionStats, type OptionStats } from '@/lib/optionStats';

export default async function TestSessionPage(
  props: { params: Promise<{ qbankSlug: string, sessionId: string }>, searchParams: Promise<{ mode?: string, item?: string }> }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const session = await getServerSession(authOptions);

  if (!session || !session.user || !session.user.id) {
    redirect('/login');
  }

  const testSession = await prisma.testSession.findUnique({
    where: {
      id: params.sessionId,
    },
    include: {
      progress: {
        include: {
          question: {
            include: {
              media: {
                orderBy: { order: 'asc' }
              }
            }
          },
        },
        orderBy: {
          id: 'asc',
        },
      },
    },
  });

  if (!testSession || testSession.userId !== session.user.id) {
    notFound();
  }

  // Strict enterprise check: user must own this QBank to access this session
  try {
    await verifyQbankAccess(session.user.id, testSession.qbankId);
  } catch {
    redirect(`/qbanks/${params.qbankSlug}?locked=1`);
  }

  const isReviewMode = searchParams.mode === 'review';

  if (testSession.status === 'completed' && !isReviewMode) {
    redirect(`/dashboard/${params.qbankSlug}/session/${testSession.id}/results`);
  }

  // Derive real block number: count how many sessions this user has started for this qbank
  const blockNumber = await prisma.testSession.count({
    where: { userId: session.user.id, qbankId: testSession.qbankId },
  });

  // Review (and the answer key) is only ever available once the block is completed.
  const exposeAnswers = testSession.status === 'completed';

  const optionStats = exposeAnswers
    ? await getOptionStats(testSession.progress.map(p => p.question.id)).catch(() => ({}) as Record<string, OptionStats>)
    : {};

  const mappedSession = {
    id: testSession.id,
    qbankSlug: params.qbankSlug,
    mode: (isReviewMode && testSession.status === 'completed' ? 'review' : testSession.mode) as 'timed' | 'tutor' | 'review',
    durationSec: testSession.durationSec,
    blockNumber,
    questions: testSession.progress.map((p, index) => ({
      id: p.id,
      order: index,
      question: {
        id: p.question.id,
        qid: p.question.qid,
        questionText: p.question.questionText,
        // Answer key stays on the server until the block is reviewed (or, in tutor mode,
        // is fetched one question at a time via /api/test-sessions/[id]/reveal).
        answersHidden: !exposeAnswers,
        optionStats: optionStats[p.question.id] ?? null,
        explanation: exposeAnswers ? p.question.explanation : null,
        acceptableAnswers: exposeAnswers ? p.question.acceptableAnswers : [],
        tags: p.question.tags,
        videoUrl: exposeAnswers ? p.question.videoUrl || null : null,
        // The URL stays hidden until the answer is revealed; the flag only tells the UI a video story exists.
        hasMnemonic: Boolean(p.question.videoUrl),
        videoMnemonicTitle: exposeAnswers ? p.question.videoMnemonicTitle || null : null,
        videoMnemonicExplanation: exposeAnswers ? p.question.videoMnemonicExplanation || null : null,
        media: p.question.media,
        options: parseOptions(p.question.options).map(opt => ({
          id: opt.id,
          text: opt.text || '',
          isCorrect: exposeAnswers && (opt.id === p.question.correctAnswer || Boolean(opt.isCorrect)),
          isYellowDistractor: exposeAnswers && Boolean(opt.isYellowDistractor),
          explanation: exposeAnswers ? opt.explanation || null : null,
        })),
      },
      isFlagged: p.flagged,
      selectedOptionId: p.selectedAnswer,
      isCorrect: exposeAnswers ? p.isCorrect : null,
      timeTakenSec: p.timeTakenSec || 0,
      notes: p.notes || null,
      strikethroughs: p.strikethroughs || [],
      highlightedQuestionText: p.highlightedQuestionText || undefined,
      highlightedExplanation: p.highlightedExplanation || undefined,
    })),
  };

  const initialIndex = searchParams.item ? parseInt(searchParams.item, 10) : 0;
  
  const headersList = await headers();
  const ip = headersList.get('x-forwarded-for') || headersList.get('x-real-ip') || 'Unknown IP';
  const email = session.user.email || 'Unknown Email';

  return (
    <TestSecurityOverlay userEmail={email} userIp={ip} sessionId={testSession.id} enforce={!isStaffRole(session.user.role)}>
      <TestPlayer session={mappedSession} initialIndex={!isNaN(initialIndex) ? initialIndex : 0} userEmail={email} userIp={ip} />
    </TestSecurityOverlay>
  );
}
