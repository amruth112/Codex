import { OpenAI } from 'openai';

const promptVersion = 'v1';

export async function extractDocumentFields(text: string) {
  if (!process.env.OPENAI_API_KEY) {
    return [{ fieldName: 'document_type', fieldValue: 'Unknown', confidence: 0.4, evidence: text.slice(0, 120), source: 'heuristic' }];
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const completion = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    temperature: 0,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: `You extract supplier compliance fields from documents. Prompt version ${promptVersion}. Return JSON {fields:[{fieldName,fieldValue,confidence,evidence,source}]}. Never invent missing fields.` },
      { role: 'user', content: text.slice(0, 12000) }
    ]
  });

  const parsed = JSON.parse(completion.choices[0]?.message?.content ?? '{"fields":[]}');
  return parsed.fields ?? [];
}
