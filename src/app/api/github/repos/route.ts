
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const res = await fetch(
    'https://api.github.com/user/repos?sort=updated&per_page=100',
    {
      headers: {
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        Accept: 'application/vnd.github.v3+json',
      },
      cache: 'no-store',
    }
  );

  if (!res.ok) {
    return NextResponse.json(
      { error: 'Failed to fetch GitHub data' },
      { status: res.status }
    );
  }

  const data = await res.json();
  return NextResponse.json(data);
}
