'use client';

import { useState } from 'react';
// import { supabase } from '@/lib/supabase'; // 네 안티그래비티 프로젝트의 supabase 설정 경로에 맞게 주석 해제

export default function ReportPage() {
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: string, content: string}[]>([]);
  const [teamName, setTeamName] = useState('');
  const [reportContent, setReportContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // AI에게 메시지 보내는 함수
  const handleSendMessage = async () => {
    if (!chatInput.trim() || isLoading) return;

    const newHistory = [...chatHistory, { role: 'user', content: chatInput }];
    setChatHistory(newHistory);
    setChatInput('');
    setIsLoading(true);

    try {
      // 브라우저가 직접 제미나이를 부르지 않고, 우리가 만든 /api/chat 서버를 찌름
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: chatInput })
      });
      
      if (!res.ok) throw new Error('API 에러');
      const data = await res.json();

      setChatHistory([...newHistory, { role: 'bot', content: data.reply }]);
    } catch (error) {
      setChatHistory([...newHistory, { role: 'bot', content: '잠시 후 다시 시도해주세요.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Supabase로 제출하는 함수
  const handleSubmit = async () => {
    if (!teamName || !reportContent) {
      alert('모둠명과 보고서 내용을 모두 채워주세요!');
      return;
    }
    
    /* Supabase 연결 시 아래 코드 주석 해제
    const { error } = await supabase
      .from('reports') // 본인의 테이블명으로 변경
      .insert([{ team_name: teamName, content: reportContent }]);
      
    if (error) {
      alert('제출 중 오류가 발생했습니다.');
      console.error(error);
    } else {
      alert('성공적으로 제출되었습니다!');
    }
    */
    alert(`제출 완료! (모둠: ${teamName})`);
  };

  return (
    <div className="flex h-screen bg-[#f8f9fa] text-gray-800 font-sans">
      
      {/* 좌측: AI 도우미 (50%) */}
      <div className="w-1/2 flex flex-col border-r border-gray-200 p-6 bg-[#ebfbee]">
        <h2 className="text-2xl font-bold mb-4 text-[#2b8a3e]">🤖 AI 탐구 도우미</h2>
        <div className="flex-1 overflow-y-auto mb-4 bg-white p-4 rounded-xl shadow-sm border border-[#d3f9d8]">
          {chatHistory.length === 0 && <p className="text-gray-400 text-center mt-10">무엇이든 물어보세요!</p>}
          {chatHistory.map((msg, i) => (
            <div key={i} className={`mb-3 p-3 rounded-lg max-w-[85%] ${msg.role === 'user' ? 'bg-[#d3f9d8] ml-auto text-right' : 'bg-gray-100 text-left'}`}>
              {msg.content}
            </div>
          ))}
          {isLoading && <div className="text-gray-500 text-sm ml-2">AI가 답변을 고민 중입니다...</div>}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="도움이 필요한 부분을 입력하세요..."
            className="flex-1 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#51cf66]"
          />
          <button 
            onClick={handleSendMessage} 
            disabled={isLoading}
            className="bg-[#40c057] text-white px-6 py-3 rounded-lg font-bold hover:bg-[#2b8a3e] disabled:opacity-50"
          >
            질문하기
          </button>
        </div>
      </div>

      {/* 우측: 보고서 작성 (50%) */}
      <div className="w-1/2 flex flex-col p-6 bg-[#e7f5ff]">
        <h2 className="text-2xl font-bold mb-4 text-[#1864ab]">📝 모둠 보고서 작성</h2>
        <input
          type="text"
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
          placeholder="모둠명을 입력하세요 (예: 1모둠)"
          className="p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#339af0] font-bold"
        />
        <textarea
          value={reportContent}
          onChange={(e) => setReportContent(e.target.value)}
          placeholder="왼쪽 챗봇의 도움을 받아 여기에 보고서를 작성하세요..."
          className="flex-1 p-4 border rounded-xl mb-4 resize-none focus:outline-none focus:ring-2 focus:ring-[#339af0] leading-relaxed"
        />
        <button 
          onClick={handleSubmit}
          className="bg-[#228be6] text-white py-4 rounded-xl font-bold text-lg hover:bg-[#1864ab] shadow-md transition-colors"
        >
          🚀 보고서 최종 제출하기
        </button>
      </div>

    </div>
  );
}
