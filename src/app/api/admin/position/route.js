import connectDB from '@/lib/db';
import Position from '@/models/Position';
import { getAdminFromRequest } from '@/lib/adminMiddleware';

export async function GET(request) {
  const admin = getAdminFromRequest(request);
  if (!admin) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();
  const positions = await Position.find().sort({ order: 1, title: 1 });
  return Response.json({ positions });
}

export async function POST(request) {
  const admin = getAdminFromRequest(request);
  if (!admin) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    await connectDB();
    const body = await request.json();
    const { title, minPercentage, order } = body;

    if (!title) return Response.json({ error: 'Title is required' }, { status: 400 });

    const position = await Position.create({
      title: title.trim(),
      minPercentage: minPercentage || 50,
      order: order || 0,
    });

    return Response.json({ success: true, position }, { status: 201 });
  } catch (error) {
    if (error.code === 11000) {
      return Response.json({ error: 'Position already exists' }, { status: 409 });
    }
    return Response.json({ error: 'Failed to create position' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const admin = getAdminFromRequest(request);
  if (!admin) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return Response.json({ error: 'ID required' }, { status: 400 });

    await Position.findByIdAndDelete(id);
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: 'Failed to delete' }, { status: 500 });
  }
}