import { NextRequest, NextResponse } from 'next/server';
import { YouTubeService } from '@/lib/youtube';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get('code');

  if (!code) {
    return NextResponse.json({ error: 'No code provided' }, { status: 400 });
  }

  try {
    const youtube = new YouTubeService();
    const tokens = await youtube.getTokenFromCode(code);

    return NextResponse.json({
      success: true,
      message: 'Authentication successful! Add the refresh_token to your .env file.',
      tokens,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
