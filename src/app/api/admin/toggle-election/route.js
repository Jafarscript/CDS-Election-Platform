import connectDB from '@/lib/db';
import ElectionSettings from '@/models/ElectionSettings';
import { getAdminFromRequest } from '@/lib/adminMiddleware';

export async function GET(request) {
  const admin = getAdminFromRequest(request);
  if (!admin) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();
  const settings = await ElectionSettings.findOne({ key: 'main' });
  return Response.json({ settings });
}

export async function POST(request) {
  const admin = getAdminFromRequest(request);
  if (!admin) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    await connectDB();
    const body = await request.json();
    const { action, allowedBatches, electionTitle, electionYear } = body;

    let updateData = {};

    if (action === 'open') {
      updateData = { isOpen: true, startedAt: new Date() };
    } else if (action === 'close') {
      updateData = { isOpen: false, endedAt: new Date() };
    }

    if (allowedBatches !== undefined) {
      updateData.allowedBatches = allowedBatches
        .split(',')
        .map(b => b.trim().toUpperCase())
        .filter(Boolean);
    }

    if (electionTitle) updateData.electionTitle = electionTitle;
    if (electionYear) updateData.electionYear = electionYear;

    const settings = await ElectionSettings.findOneAndUpdate(
      { key: 'main' },
      { $set: updateData },
      { upsert: true, new: true }
    );

    return Response.json({ success: true, settings });
  } catch (error) {
    console.error('Toggle election error:', error);
    return Response.json({ error: 'Failed to update election settings' }, { status: 500 });
  }
}