import { NextResponse } from 'next/server';
import { YouTubeService } from '@/lib/youtube';

export async function GET() {
  const youtube = new YouTubeService();
  const authUrl = youtube.getAuthUrl();
  return NextResponse.json({ authUrl });
}
