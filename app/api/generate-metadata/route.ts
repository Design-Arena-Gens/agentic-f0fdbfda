import { NextRequest, NextResponse } from 'next/server';
import { Database } from '@/lib/database';
import { AIMetadataGenerator } from '@/lib/ai-generator';

export async function POST(request: NextRequest) {
  try {
    const { videoId } = await request.json();

    const db = new Database();
    const videos = await db.getVideos();
    const video = videos.find((v) => v.id === videoId);

    if (!video) {
      return NextResponse.json({ error: 'Video not found' }, { status: 404 });
    }

    const aiGenerator = new AIMetadataGenerator();
    const metadata = await aiGenerator.generateMetadata(video.filename);

    await db.updateVideo(videoId, {
      title: metadata.title,
      description: metadata.description,
      tags: metadata.tags,
    });

    return NextResponse.json({ success: true, metadata });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
