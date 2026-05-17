import React, { useState } from 'react';
import axios from 'axios';
import initialLayout from './data/initialLayout.json';

export default function App() {
  const [layout, setLayout] = useState(initialLayout);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! You can ask me to "Convert this design to 9:16" or "Resize to 1:1".' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:3001/api/chat', {
        message: userMessage,
        layout: layout,
        history: messages.slice(-6)
      });

      if (response.data.updatedLayout) setLayout(response.data.updatedLayout);
      setMessages((prev) => [...prev, { role: 'assistant', content: response.data.explanation }]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Error connecting to the server.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', fontFamily: 'Arial, sans-serif', height: '100vh', backgroundColor: '#0f172a', color: '#fff' }}>
      <div style={{ width: '40%', borderRight: '1px solid #334155', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '20px' }}>
        <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
          <h2 style={{ color: '#38bdf8' }}>Layout Agent Chat</h2>
          <hr style={{ borderColor: '#334155', marginBottom: '20px' }} />
          {messages.map((msg, i) => (
            <div key={i} style={{ margin: '15px 0', textAlign: msg.role === 'user' ? 'right' : 'left' }}>
              <div style={{ display: 'inline-block', padding: '12px 16px', borderRadius: '12px', backgroundColor: msg.role === 'user' ? '#2563eb' : '#334155', maxWidth: '80%', lineHeight: '1.4' }}>
                {msg.content}
              </div>
            </div>
          ))}
          {loading && <p style={{ color: '#38bdf8', fontSize: '14px' }}>Processing...</p>}
        </div>
        <form onSubmit={handleSend} style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <input 
            type="text" 
            value={input} 
            onChange={e => setInput(e.target.value)} 
            placeholder="Type your command here..." 
            style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #475569', backgroundColor: '#1e293b', color: '#fff' }}
          />
          <button type="submit" style={{ padding: '12px 24px', backgroundColor: '#38bdf8', border: 'none', borderRadius: '8px', fontWeight: 'bold', color: '#0f172a', cursor: 'pointer' }}>Send</button>
        </form>
      </div>

      <div style={{ width: '60%', padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ margin: '0 0 10px 0', color: '#94a3b8' }}>Current Layout State (JSON)</h3>
        <pre style={{ flex: 1, backgroundColor: '#020617', padding: '20px', borderRadius: '12px', color: '#10b981', fontSize: '13px', overflow: 'auto', border: '1px solid #1e293b' }}>
          {JSON.stringify(layout, null, 2)}
        </pre>
      </div>
    </div>
  );
}