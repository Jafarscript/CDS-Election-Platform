import connectDB from '@/lib/db';
import Candidate from '@/models/Candidate';
import { getAdminFromRequest } from '@/lib/adminMiddleware';

export async function GET(request) {
  const admin = getAdminFromRequest(request);
  if (!admin) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();
  const candidates = await Candidate.find().sort({ position: 1, name: 1 });
  return Response.json({ candidates });
}

export async function POST(request) {
  const admin = getAdminFromRequest(request);
  if (!admin) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    await connectDB();
    const body = await request.json();
    const { name, position, pictureUrl, bio } = body;

    if (!name || !position) {
      return Response.json({ error: 'Name and position are required' }, { status: 400 });
    }

    const candidate = await Candidate.create({
      name: name.trim(),
      position: position.trim(),
      pictureUrl: pictureUrl?.trim() || '',
      bio: bio?.trim() || '',
    });

    return Response.json({ success: true, candidate }, { status: 201 });
  } catch (error) {
    console.error('Create candidate error:', error);
    return Response.json({ error: 'Failed to create candidate' }, { status: 500 });
  }
}