import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import jwt from 'jsonwebtoken';
import clientPromise from '../../../../lib/mongodb';
// import { ObjectId } from 'mongodb';

// ... (otpSchema is the same)
const otpSchema = z.object({
  phoneNumber: z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian mobile number'),
  otp: z.string().length(6, 'OTP must be 6 digits'),
});

export async function POST(req: NextRequest) {
  try {
    const client = await clientPromise;
    const db = client.db("FarmEasyDB");
    const body = await req.json();

    // ... (validation is the same)
    const validation = otpSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }
    const { phoneNumber, otp } = validation.data;
    const formattedPhoneNumber = `+91${phoneNumber}`;

    // ... (OTP verification is the same)
    const otpEntry = await db.collection("otps").findOne({ phoneNumber: formattedPhoneNumber });
    if (!otpEntry || otpEntry.otp !== otp) {
        return NextResponse.json({ error: 'Invalid or expired OTP.' }, { status: 400 });
    }
    await db.collection("otps").deleteOne({ _id: otpEntry._id });

    // --- UPGRADED LOGIC ---
    let user = await db.collection("users").findOne({ phoneNumber: formattedPhoneNumber });
    if (!user) {
        const newUserResult = await db.collection("users").insertOne({
            phoneNumber: formattedPhoneNumber,
            createdAt: new Date(),
        });
        user = { _id: newUserResult.insertedId, phoneNumber: formattedPhoneNumber };
    }

    // Now, check if this user has completed onboarding by looking for a farm
    const farm = await db.collection("farms").findOne({ userId: user._id.toString() }); // Ensure userId is stored as string
    const onboardingComplete = !!farm; // Convert to boolean: true if farm exists, false if not

    // ... (JWT creation is the same)
    const secret = process.env.JWT_SECRET!;
    const token = jwt.sign({ userId: user._id, phoneNumber: user.phoneNumber }, secret, { expiresIn: '7d' });

    // We now return the onboarding status in the response!
    const response = NextResponse.json({ 
      success: true, 
      message: 'Login successful!',
      onboardingComplete: onboardingComplete, // The new, crucial piece of info
    });
    
    response.cookies.set('auth_token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: 60 * 60 * 24 * 7 });

    return response;

  } catch (error) {
    console.error('Error in verify-otp route:', error);
    return NextResponse.json({ error: 'An unexpected error occurred.' }, { status: 500 });
  }
}