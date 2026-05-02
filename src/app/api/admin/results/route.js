import connectDB from '@/lib/db';
import Vote from '@/models/Vote';
import Candidate from '@/models/Candidate';
import Position from '@/models/Position';
import Voter from '@/models/Voter';
import { getAdminFromRequest } from '@/lib/adminMiddleware';

export async function GET(request) {
  const admin = getAdminFromRequest(request);
  if (!admin) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    await connectDB();

    const [votes, candidates, positions, totalVoters] = await Promise.all([
      Vote.find(),
      Candidate.find(),
      Position.find().sort({ order: 1, title: 1 }),
      Voter.countDocuments(),
    ]);

    const totalVotesCast = votes.length;

    const results = positions.map(position => {
      const positionCandidates = candidates.filter(c => c.position === position.title);
      const hasNoneOption = positionCandidates.length === 1;

      // Count votes for each candidate in this position
      const tallies = {};
      let totalForPosition = 0;
      let noneCount = 0;

      for (const vote of votes) {
        const selection = vote.selections.get(position.title);
        if (!selection) continue;
        totalForPosition++;

        if (selection === 'NONE') {
          noneCount++;
        } else {
          tallies[selection] = (tallies[selection] || 0) + 1;
        }
      }

      const candidateResults = positionCandidates.map(candidate => {
        const voteCount = tallies[candidate._id.toString()] || 0;
        const percentage = totalForPosition > 0 ? (voteCount / totalForPosition) * 100 : 0;
        const isElected =
          positionCandidates.length === 1
            ? percentage >= position.minPercentage
            : voteCount === Math.max(...positionCandidates.map(c => tallies[c._id.toString()] || 0)) && voteCount > 0;

        return {
          id: candidate._id.toString(),
          name: candidate.name,
          pictureUrl: candidate.pictureUrl,
          voteCount,
          percentage: Math.round(percentage * 10) / 10,
          isElected,
        };
      });

      // Determine winner for multi-candidate positions
      if (positionCandidates.length > 1) {
        const maxVotes = Math.max(...candidateResults.map(c => c.voteCount));
        const winners = candidateResults.filter(c => c.voteCount === maxVotes && c.voteCount > 0);
        const isTied = winners.length > 1;

        candidateResults.forEach(c => {
          c.isElected = c.voteCount === maxVotes && c.voteCount > 0 && !isTied;
          c.isTied = isTied && c.voteCount === maxVotes;
        });
      }

      // For single candidate, check min percentage
      if (hasNoneOption) {
        const nonePercentage = totalForPosition > 0 ? (noneCount / totalForPosition) * 100 : 0;
        const candidate = candidateResults[0];
        if (candidate) {
          candidate.isElected = candidate.percentage >= position.minPercentage;
        }
        return {
          position: position.title,
          minPercentage: position.minPercentage,
          totalVotes: totalForPosition,
          candidates: candidateResults,
          noneCount,
          nonePercentage: Math.round(nonePercentage * 10) / 10,
          hasNoneOption,
          positionVacant: candidateResults[0] && !candidateResults[0].isElected,
        };
      }

      return {
        position: position.title,
        minPercentage: position.minPercentage,
        totalVotes: totalForPosition,
        candidates: candidateResults,
        noneCount: 0,
        nonePercentage: 0,
        hasNoneOption: false,
        positionVacant: false,
      };
    });

    return Response.json({
      results,
      summary: {
        totalVoters,
        totalVotesCast,
        turnoutPercentage:
          totalVoters > 0 ? Math.round((totalVotesCast / totalVoters) * 1000) / 10 : 0,
      },
    });
  } catch (error) {
    console.error('Results error:', error);
    return Response.json({ error: 'Failed to fetch results' }, { status: 500 });
  }
}