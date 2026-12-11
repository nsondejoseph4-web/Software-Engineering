import { NextResponse } from 'next/server';
import { GoogleGenAI, Type } from '@google/genai';
import { supabase } from '@/lib/supabase';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const { rawText } = await req.json();

    if (!rawText || rawText.trim().length < 10) {
      return NextResponse.json(
        { error: 'Please provide longer brief text (at least 10 characters).' },
        { status: 400 }
      );
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: `Analyze this commercial or project brief:\n\n${rawText}`,
      config: {
        systemInstruction:
          'You are a healthcare commercial operations assistant. Extract a concise title, an executive summary, prioritized action items, and flag any PII (names, emails, phone numbers, patient data) or unverified medical claims under compliance_flags.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            action_items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  task: { type: Type.STRING },
                  owner: { type: Type.STRING },
                  priority: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
                },
                required: ['task', 'owner', 'priority'],
              },
            },
            compliance_flags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['title', 'summary', 'action_items', 'compliance_flags'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');

    const { data, error } = await supabase
      .from('briefs')
      .insert([
        {
          title: parsed.title,
          raw_text: rawText,
          summary: parsed.summary,
          action_items: parsed.action_items,
          compliance_flags: parsed.compliance_flags,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ brief: data });
  } catch (err: any) {
    console.error('Analyze Error:', err);
    return NextResponse.json(
      { error: err.message || 'Analysis failed' },
      { status: 500 }
    );
  }
}
