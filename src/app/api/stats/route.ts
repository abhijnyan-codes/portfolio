import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

// 1. The Single GET Route for fetching stats
export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db('portfolio'); 
    
    // Fetch the single master document for stats
    // Patch: Added <any> AND 'as any' to bypass TypeScript ObjectId strictness
    const statsDoc = await db.collection<any>('stats').findOne({ _id: 'master_stats_data' as any });

    // Return them in the exact format the Admin Dashboard expects
    return NextResponse.json({ 
      leetcode: statsDoc?.leetcode || "",
      cgpa: statsDoc?.cgpa || ""
    });
  } catch (error) {
    console.error("MongoDB stats fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}

// 2. The POST Route for saving updates
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { password, updates } = body;

    // SECURE YOUR ROUTE
    if (password !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db('portfolio');

    // Use $set to update only the specific keys provided in 'updates'.
    // If the document doesn't exist yet, upsert: true will create it.
    // Patch: Added <any> AND 'as any' here as well
    await db.collection<any>('stats').updateOne(
      { _id: 'master_stats_data' as any },
      { $set: updates }, 
      { upsert: true }
    );

    return NextResponse.json({ success: true, updatedKeys: Object.keys(updates) });
  } catch (error) {
    console.error("MongoDB stats deploy error:", error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}