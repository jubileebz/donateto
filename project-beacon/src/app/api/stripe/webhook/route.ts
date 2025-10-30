import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { headers } from 'next/headers';
import clientPromise from '@/lib/mongodb';
import { getDonationsCollection } from '@/models/Donation';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-04-10',
});

const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

export async function POST(req: NextRequest) {
  const sig = headers().get('stripe-signature') || '';
  const body = await req.text();

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, sig, endpointSecret);
  } catch (err) {
    return NextResponse.json({ message: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  // Handle the event
  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object as Stripe.Checkout.Session;

      // Save the donation to the database
      try {
        const client = await clientPromise;
        const db = client.db();
        const donationsCollection = getDonationsCollection(db);

        await donationsCollection.insertOne({
          donorEmail: session.customer_details?.email,
          amount: session.amount_total || 0,
          stripeTransactionId: session.payment_intent as string,
          status: 'succeeded',
          createdAt: new Date(),
        });
      } catch (dbError) {
        console.error('Database error saving donation:', dbError);
        // If this fails, we need to handle it, e.g., by logging for manual reconciliation
      }
      break;
    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  return NextResponse.json({ received: true });
}
