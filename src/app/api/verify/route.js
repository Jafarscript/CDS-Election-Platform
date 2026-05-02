import connectDB from '@/lib/db';
import Voter from '@/models/Voter';
import ElectionSettings from '@/models/ElectionSettings';
import { signToken } from '@/lib/auth';

export async function POST(req) {
  try {
    await connectDB();

    const { stateCode } = await req.json();

    if (!stateCode || typeof stateCode !== 'string') {
      return Response.json({ error: 'State code is required' }, { status: 400 });
    }

    const cleanCode = stateCode.trim().toUpperCase();

    // Check election is open
    const settings = await ElectionSettings.findOne({ key: 'main' });
    if (!settings || !settings.isOpen) {
      return Response.json(
        { error: 'Election is not currently open' },
        { status: 403 }
      );
    }

    // Find voter
    const voter = await Voter.findOne({ stateCode: cleanCode });
    if (!voter) {
      return Response.json(
        { error: 'State code not found. Please check and try again.' },
        { status: 404 }
      );
    }

    // Check batch
    if (
      settings.allowedBatches.length > 0 &&
      !settings.allowedBatches.includes(voter.batch)
    ) {
      return Response.json(
        {
          error: `Your batch (${voter.batch}) is not authorized for this election session.`,
        },
        { status: 403 }
      );
    }

    // Already voted
    if (voter.hasVoted) {
      return Response.json(
        {
          error: 'You have already cast your vote.',
        },
        { status: 403 }
      );
    }

    // Token
    const token = signToken(
      { stateCode: cleanCode, name: voter.fullName, role: 'voter' },
      '30m'
    );

    return Response.json({
      success: true,
      voter: { fullName: voter.fullName, batch: voter.batch },
      token,
    });
  } catch (error) {
    console.error('Verify error:', error);
    return Response.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}