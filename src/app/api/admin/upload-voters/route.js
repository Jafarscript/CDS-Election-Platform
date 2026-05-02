import connectDB from '@/lib/db';
import Voter from '@/models/Voter';
import { getAdminFromRequest } from '@/lib/adminMiddleware';

// Parse CSV text into voter objects
function parseCSV(text) {
  const lines = text.trim().split('\n');
  if (lines.length < 2) throw new Error('CSV must have a header row and at least one data row');

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/\s+/g, ''));

  const stateCodeIdx = headers.findIndex(h => h.includes('statecode') || h === 'statecode');
  const nameIdx = headers.findIndex(h => h.includes('fullname') || h.includes('name'));
  const batchIdx = headers.findIndex(h => h.includes('batch'));

  if (stateCodeIdx === -1 || nameIdx === -1 || batchIdx === -1) {
    throw new Error('CSV must have columns: stateCode, fullName, batch');
  }

  const voters = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Handle quoted fields
    const cols = line.split(',').map(c => c.trim().replace(/^"|"$/g, ''));

    if (cols.length < 3) continue;

    const stateCode = cols[stateCodeIdx]?.toUpperCase().trim();
    const fullName = cols[nameIdx]?.trim();
    const batch = cols[batchIdx]?.toUpperCase().trim();

    if (!stateCode || !fullName || !batch) continue;

    voters.push({ stateCode, fullName, batch });
  }

  return voters;
}

export async function POST(request) {
  const admin = getAdminFromRequest(request);
  if (!admin) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    await connectDB();
    const body = await request.json();
    const { csvData, replaceAll } = body;

    if (!csvData) {
      return Response.json({ error: 'CSV data is required' }, { status: 400 });
    }

    const voters = parseCSV(csvData);

    if (voters.length === 0) {
      return Response.json({ error: 'No valid voters found in CSV' }, { status: 400 });
    }

    if (replaceAll) {
      await Voter.deleteMany({});
    }

    let inserted = 0;
    let skipped = 0;
    const errors = [];

    for (const voter of voters) {
      try {
        await Voter.findOneAndUpdate(
          { stateCode: voter.stateCode },
          { $setOnInsert: { ...voter, hasVoted: false } },
          { upsert: true, new: true }
        );
        inserted++;
      } catch (err) {
        skipped++;
        errors.push(`${voter.stateCode}: ${err.message}`);
      }
    }

    return Response.json({
      success: true,
      message: `Processed ${voters.length} voters`,
      inserted,
      skipped,
      errors: errors.slice(0, 10),
    });
  } catch (error) {
    console.error('Upload voters error:', error);
    return Response.json({ error: error.message || 'Failed to upload voters' }, { status: 500 });
  }
}