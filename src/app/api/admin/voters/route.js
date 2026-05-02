import connectDB from '@/lib/db';
import Voter from '@/models/Voter';
import { getAdminFromRequest } from '@/lib/adminMiddleware';

export async function GET(request) {
  const admin = getAdminFromRequest(request);
  if (!admin) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '50');
  const search = searchParams.get('search') || '';

  const query = search
    ? {
        $or: [
          { stateCode: { $regex: search, $options: 'i' } },
          { fullName: { $regex: search, $options: 'i' } },
          { batch: { $regex: search, $options: 'i' } },
        ],
      }
    : {};

  const [voters, total] = await Promise.all([
    Voter.find(query)
      .sort({ batch: 1, fullName: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('-__v'),
    Voter.countDocuments(query),
  ]);

  const stats = await Voter.aggregate([
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        voted: { $sum: { $cond: ['$hasVoted', 1, 0] } },
      },
    },
  ]);

  return Response.json({
    voters,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    stats: stats[0] || { total: 0, voted: 0 },
  });
}

export async function DELETE(request) {
  const admin = getAdminFromRequest(request);
  if (!admin) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) return Response.json({ error: 'ID required' }, { status: 400 });

    await Voter.findByIdAndDelete(id);
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: 'Failed to delete voter' }, { status: 500 });
  }
}