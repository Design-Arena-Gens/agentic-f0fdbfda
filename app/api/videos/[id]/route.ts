import { NextRequest, NextResponse } from 'next/server';
import { Database } from '@/lib/database';
import { unlink } from 'fs/promises';
import { join } from 'path';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const db = new Database();
    const videos = await db.getVideos();
    const video = videos.find((v) => v.id === params.id);

    if (video) {
      try {
        const filepath = join(process.cwd(), 'public', 'uploads', video.filename);
        await unlink(filepath);
      } catch (error) {
        // File might already be deleted
      }
    }

    await db.deleteVideo(params.id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
