import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db('portfolio'); 
    
    // Fetch the single master document using a hardcoded ID
    // Patch: Forced 'as any' on the _id string to bypass strict ObjectId checking
    const skillsDoc = await db.collection<any>('skills').findOne({ _id: 'master_skills_data' as any });

    if (!skillsDoc || !skillsDoc.skills) {
      return NextResponse.json(null); // Or return [] / {} depending on what your frontend expects
    }

    // Return just the raw skills object, exactly as it was saved
    return NextResponse.json(skillsDoc.skills);
  } catch (error) {
    console.error("Critical MongoDB fetch error in skills:", error);
    return NextResponse.json(null); 
  }
}

export async function POST(request: Request) {
  try {
    const { password, skills } = await request.json();

    // 1. Keep your exact security check intact
    if (password !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db('portfolio');

    // 2. Overwrite the existing skills data (mimicking Redis client.set)
    // Patch: Added 'as any' to the _id string here too
    await db.collection<any>('skills').updateOne(
      { _id: 'master_skills_data' as any }, // Lock onto this specific master document
      { 
        $set: { 
          skills: skills, 
          updatedAt: new Date() 
        } 
      },
      { upsert: true } // If it doesn't exist, create it
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("MongoDB skills deploy error:", error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}