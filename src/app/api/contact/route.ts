import { NextRequest, NextResponse } from 'next/server';

// Rate limiting map (simple in-memory, resets on server restart)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

const RATE_LIMIT_REQUESTS = 5; // 5 requests
const RATE_LIMIT_WINDOW = 60 * 60 * 1000; // per hour

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }

  if (record.count >= RATE_LIMIT_REQUESTS) {
    return false;
  }

  record.count++;
  return true;
}

export async function POST(request: NextRequest) {
  try {
    // Get client IP for rate limiting
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'unknown';

    // Check rate limit
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { name, email, subject, message } = body;

    // Validation
    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      );
    }

    // Validate message length (max 5000 chars)
    if (message.length > 5000) {
      return NextResponse.json(
        { error: 'Message is too long (max 5000 characters)' },
        { status: 400 }
      );
    }

    // Check for common spam patterns
    const spamKeywords = ['viagra', 'casino', 'lottery', 'click here', 'buy now'];
    const lowercaseMessage = message.toLowerCase();
    if (spamKeywords.some(keyword => lowercaseMessage.includes(keyword))) {
      return NextResponse.json(
        { error: 'Message rejected due to suspicious content' },
        { status: 400 }
      );
    }

    // Use Web3Forms to send email (no backend server needed)
    const web3FormsResponse = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        access_key: process.env.WEB3FORMS_ACCESS_KEY || 'default_key',
        name,
        email,
        subject: `[KbSnap Contact] ${subject}`,
        message: `
From: ${name} (${email})
Subject: ${subject}

Message:
${message}

---
IP: ${ip}
User Agent: ${request.headers.get('user-agent')}
        `,
        reply_to: email,
        // Auto-reply to user
        autoReply: 'on',
      }),
    });

    if (!web3FormsResponse.ok) {
      console.error('Web3Forms error:', await web3FormsResponse.text());
      // Still return success to user to avoid exposing backend issues
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Contact form error:', error);
    // Return success even on error to avoid exposing backend details
    // In production, you'd want proper logging
    return NextResponse.json({ success: true });
  }
}

// Allow CORS for preflight
export async function OPTIONS() {
  return NextResponse.json({}, {
    headers: {
      'Access-Control-Allow-Methods': 'POST',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
