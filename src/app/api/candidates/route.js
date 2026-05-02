import connectDB from '@/lib/db';
import Candidate from '@/models/Candidate';
import Position from '@/models/Position';
import ElectionSettings from '@/models/ElectionSettings';
import { verifyToken } from '@/lib/auth';

export async function GET(request) {
  try {
    await connectDB();

    // Require voter token
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== 'voter') {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const settings = await ElectionSettings.findOne({ key: 'main' });
    if (!settings || !settings.isOpen) {
      return Response.json({ error: 'Election is not open' }, { status: 403 });
    }

    const positions = await Position.find().sort({ order: 1, title: 1 });
    const candidates = await Candidate.find().sort({ name: 1 });

    // Build ballot structure
    const ballot = positions.map(position => {
      const positionCandidates = candidates
        .filter(c => c.position === position.title)
        .map(c => ({
          id: c._id.toString(),
          name: c.name,
          pictureUrl: c.pictureUrl,
          bio: c.bio,
        }));

      return {
        position: position.title,
        minPercentage: position.minPercentage,
        candidates: positionCandidates,
        hasNoneOption: positionCandidates.length === 1,
      };
    });

    return Response.json({ ballot, electionTitle: settings.electionTitle });
  } catch (error) {
    console.error('Candidates error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}