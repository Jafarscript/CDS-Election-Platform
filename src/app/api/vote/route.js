import connectDB from '@/lib/db';
import Voter from '@/models/Voter';
import Vote from '@/models/Vote';
import Candidate from '@/models/Candidate';
import Position from '@/models/Position';
import ElectionSettings from '@/models/ElectionSettings';
import { verifyToken } from '@/lib/auth';

export async function POST(request) {
  try {
    await connectDB();

    // Verify voter token
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return Response.json({ error: 'Unauthorized: Please verify your identity first' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== 'voter') {
      return Response.json({ error: 'Unauthorized: Invalid or expired session' }, { status: 401 });
    }

    const { stateCode } = decoded;

    // Re-verify election is still open
    const settings = await ElectionSettings.findOne({ key: 'main' });
    if (!settings || !settings.isOpen) {
      return Response.json({ error: 'Election has closed. Votes are no longer accepted.' }, { status: 403 });
    }

    // Double-check voter hasn't voted (race condition guard)
    const voter = await Voter.findOne({ stateCode });
    if (!voter) {
      return Response.json({ error: 'Voter not found' }, { status: 404 });
    }
    if (voter.hasVoted) {
      return Response.json({ error: 'You have already voted' }, { status: 403 });
    }

    const body = await request.json();
    const { selections } = body;

    if (!selections || typeof selections !== 'object') {
      return Response.json({ error: 'Invalid vote data' }, { status: 400 });
    }

    // Validate all positions are answered
    const positions = await Position.find();
    const candidates = await Candidate.find();

    for (const position of positions) {
      if (!selections[position.title]) {
        return Response.json({
          error: `You must make a selection for: ${position.title}`,
        }, { status: 400 });
      }

      const selection = selections[position.title];

      if (selection === 'NONE') {
        // Check if position only has 1 candidate (NONE is only valid then)
        const positionCandidates = candidates.filter(c => c.position === position.title);
        if (positionCandidates.length > 1) {
          return Response.json({
            error: `"None" is not a valid selection for ${position.title}`,
          }, { status: 400 });
        }
        continue;
      }

      // Validate candidate belongs to this position
      const candidate = candidates.find(
        c => c._id.toString() === selection && c.position === position.title
      );
      if (!candidate) {
        return Response.json({
          error: `Invalid candidate selection for ${position.title}`,
        }, { status: 400 });
      }
    }

    // Save vote and mark voter atomically
    const voteData = new Map(Object.entries(selections));

    // Use a transaction-like approach: save vote first, then mark voter
    const existingVote = await Vote.findOne({ stateCode });
    if (existingVote) {
      return Response.json({ error: 'Vote already recorded' }, { status: 403 });
    }

    await Vote.create({ stateCode, selections: voteData });
    await Voter.findOneAndUpdate(
      { stateCode, hasVoted: false }, // atomic check
      { hasVoted: true, votedAt: new Date() }
    );

    return Response.json({ success: true, message: 'Your vote has been recorded successfully.' });
  } catch (error) {
    console.error('Vote error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}