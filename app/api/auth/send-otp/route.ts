import { NextRequest, NextResponse } from 'next/server';
import { Twilio } from 'twilio';
import { z } from 'zod';
import clientPromise from '../../../../lib/mongodb';

const phoneSchema = z.object({
  phoneNumber: z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian mobile number'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = phoneSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }

    const { phoneNumber } = validation.data;
    const formattedPhoneNumber = `+91${phoneNumber}`;
    
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // Save OTP to MongoDB
    const client = await clientPromise;
    const db = client.db("FarmEasyDB");

    await db.collection("otps").updateOne(
      { phoneNumber: formattedPhoneNumber },
      { $set: { otp, expiresAt } },
      { upsert: true }
    );

    // Send SMS via Twilio
    const twilioClient = new Twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );

    await twilioClient.messages.create({
      body: `Your FarmEasy verification code is: ${otp}`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: formattedPhoneNumber,
    });

    return NextResponse.json({
      success: true,
      message: 'OTP sent successfully.'
    });

  } catch (error: unknown) {

    console.error('[send-otp] Error:', error);

    // ✅ Safe type narrowing
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: number }).code === 21608
    ) {
      return NextResponse.json(
        {
          error: 'This phone number is not yet verified for our trial. Please contact support.'
        },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to send OTP.' },
      { status: 500 }
    );
  }
}