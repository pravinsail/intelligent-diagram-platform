import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Simulate API call to backend
    const runId = `run_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // In a real implementation, this would call the API Gateway
    // const response = await fetch(`${process.env.API_GATEWAY_URL}/api/v1/runs`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(body),
    // });
    
    return NextResponse.json({ runId });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to submit run' },
      { status: 500 }
    );
  }
}
