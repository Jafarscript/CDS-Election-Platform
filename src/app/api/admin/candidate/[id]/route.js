import connectDB from '@/lib/db';
import Candidate from '@/models/Candidate';
import { getAdminFromRequest } from '@/lib/adminMiddleware';

export async function DELETE(request, { params }) {
  const admin = getAdminFromRequest(request);
  if (!admin) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    await connectDB();
    const { id } = params;
    const deleted = await Candidate.findByIdAndDelete(id);
    if (!deleted) return Response.json({ error: 'Candidate not found' }, { status: 404 });
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: 'Failed to delete' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  const admin = getAdminFromRequest(request);
  if (!admin) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    await connectDB();
    const { id } = params;
    const body = await request.json();
    const { name, position, pictureUrl, bio } = body;

    const updated = await Candidate.findByIdAndUpdate(
      id,
      { name, position, pictureUrl, bio },
      { new: true, runValidators: true }
    );

    if (!updated) return Response.json({ error: 'Candidate not found' }, { status: 404 });
    return Response.json({ success: true, candidate: updated });
  } catch (error) {
    return Response.json({ error: 'Failed to update' }, { status: 500 });
  }
}