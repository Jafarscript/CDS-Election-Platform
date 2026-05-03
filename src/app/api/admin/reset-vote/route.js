import connectDB from '@/lib/db';
import Voter from '@/models/Voter';
import Vote from '@/models/Vote';
import { getAdminFromRequest } from '@/lib/adminMiddleware';

export async function POST(request) {
  const admin = getAdminFromRequest(request);
  if (!admin) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    await connectDB();

    const { stateCode, reason } = await request.json();

    if (!stateCode) {
      return Response.json({ error: 'State code is required' }, { status: 400 });
    }

    const cleanCode = stateCode.trim().toUpperCase();

    // Check voter exists
    const voter = await Voter.findOne({ stateCode: cleanCode });
    if (!voter) {
      return Response.json({ error: `No voter found with state code: ${cleanCode}` }, { status: 404 });
    }

    if (!voter.hasVoted) {
      return Response.json({
        error: `${voter.fullName} has not voted yet — nothing to reset.`,
      }, { status: 400 });
    }

    // Delete their vote record
    const deletedVote = await Vote.findOneAndDelete({ stateCode: cleanCode });

    // Reset voter status
    await Voter.findOneAndUpdate(
      { stateCode: cleanCode },
      {
        hasVoted: false,
        votedAt: null,
      }
    );

    console.log(`[VOTE RESET] ${cleanCode} | Reason: ${reason || 'Not provided'} | By: admin`);

    return Response.json({
      success: true,
      message: `Vote for ${voter.fullName} (${cleanCode}) has been cleared. They can now vote again.`,
      voter: {
        fullName: voter.fullName,
        stateCode: cleanCode,
        batch: voter.batch,
      },
      voteWasFound: !!deletedVote,
    });
  } catch (error) {
    console.error('Reset vote error:', error);
    return Response.json({ error: 'Failed to reset vote' }, { status: 500 });
  }
}