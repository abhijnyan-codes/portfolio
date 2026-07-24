import { NextResponse } from 'next/server';

export async function GET() {
  // Changed URL to fetch your repositories instead of merged PRs
  const res = await fetch(
    'https://api.github.com/user/repos?sort=updated&per_page=100',
    {
      headers: {
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        Accept: 'application/vnd.github.v3+json',
      },
      next: { revalidate: 3600 }
    }
  );
  
  if (!res.ok) {
    return NextResponse.json({ error: 'Failed to fetch GitHub data' }, { status: res.status });
  }

  const data = await res.json();
  return NextResponse.json(data);
}