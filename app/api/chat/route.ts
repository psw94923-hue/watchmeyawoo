import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(req: Request) {
  try {
    const { message } = await req.json();

    if (!message) {
      return NextResponse.json({ error: '메시지가 없습니다.' }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

    const result = await model.generateContent(message);
    const text = result.response.text();

    return NextResponse.json({ reply: text });
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    
    // 503 또는 서버 과부하 발생 시 친절한 안내 메시지 반환
    if (error?.status === 503 || error?.message?.includes('503') || error?.message?.includes('high demand')) {
      return NextResponse.json(
        { reply: '현재 AI 서버에 사용자가 몰려 일시적으로 혼잡합니다. 1~2분 후 다시 질문해 주세요!' },
        { status: 200 } // 프론트엔드가 에러로 터지지 않도록 200으로 안전하게 응답 전달
      );
    }

    return NextResponse.json(
      { error: 'AI 응답 생성 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}