import "server-only";

import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';
import dbConnect from '@/app/lib/db';
import Post from '@/app/models/Post';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req) {
  try {
    const { message } = await req.json();
    await dbConnect();

    // 1. Ask Llama 3 to translate the message into a JSON filter
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `You are a specialized Meta Ads Assistant. 
          You have two modes:
          1. DATA_QUERY: If the user asks for metrics/posts, return a JSON object containing "mode": "DATA_QUERY" and a valid MongoDB query object in "filter". 
             CRITICAL: "filter" MUST be a nested JSON object representing Mongoose query selectors, NEVER a plain string. If no specific filter applies, use {}.
          2. CONVERSATION: If the user says hello or asks a general question, return a JSON with a "reply" field.
        
          DATA_QUERY Example: 
          {
            "mode": "DATA_QUERY",
            "filter": { "metrics.likes": { "$gt": 1000 } },
            "sort": { "timestamp": -1 },
            "limit": 5
          }

          CONVERSATION Example: 
          {
            "mode": "CONVERSATION", 
            "reply": "I'm here! Ready to analyze your Meta data."
          }`
        },
        { role: "user", content: message }
      ],
      model: "llama-3.3-70b-versatile",
      response_format: { type: "json_object" }
    });

    const aiResponse = JSON.parse(completion.choices[0].message.content);

    // Logic Switch
    if (aiResponse.mode === "CONVERSATION" || !aiResponse.filter) {
      return NextResponse.json({ 
        results: null, 
        message: aiResponse.reply || "I'm here! Ready to analyze your Meta data."
      });
    } else {
      // SANITY CHECK FALBACK: If the AI returns a string instead of an object, safely force it back to an empty object layout
      const safeFilter = typeof aiResponse.filter === 'object' && aiResponse.filter !== null 
        ? aiResponse.filter 
        : {};

      const safeSort = typeof aiResponse.sort === 'object' && aiResponse.sort !== null 
        ? aiResponse.sort 
        : {};

      const safeLimit = Number(aiResponse.limit) || 10;

      // Run your MongoDB query using the sanitized safe values
      const results = await Post.find(safeFilter)
                                .sort(safeSort)
                                .limit(safeLimit);
                                
      return NextResponse.json({ 
        results: results[0] || results, // Returns a single doc or the array seamlessly for your frontend component card handler
        message: `Found ${results.length} posts matching your database request.` 
      });
    }

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}