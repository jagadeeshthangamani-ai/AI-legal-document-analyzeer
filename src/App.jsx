import React, { useState, useRef, useEffect } from 'react';
import { Upload, FileText, Send, AlertTriangle, CheckCircle, ShieldAlert, FileSearch, Loader2, Bot, User, PlusCircle } from 'lucide-react';
import './App.css';

function App() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      content: "Hello! I'm your AI Legal Assistant. Please upload a contract or legal document, and I'll analyze it for hidden risks, summarize it, and highlight key clauses.",
      showUpload: true
    }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [hasReport, setHasReport] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleNewChat = () => {
    setMessages([
      {
        id: Date.now(),
        type: 'bot',
        content: "Hello! I'm your AI Legal Assistant. Please upload a contract or legal document, and I'll analyze it for hidden risks, summarize it, and highlight key clauses.",
        showUpload: true
      }
    ]);
    setInputVal('');
    setHasReport(false);
    setReportData(null);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Remove upload box from first message
    setMessages(prev => prev.map(m => m.id === 1 ? { ...m, showUpload: false } : m));
    
    // Add user upload message
    setMessages(prev => [...prev, {
      id: Date.now(),
      type: 'user',
      content: `Uploaded document: ${file.name}`
    }]);

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('http://localhost:8000/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      
      setIsUploading(false);

      if (data.status === 'error') {
        setMessages(prev => [...prev, {
          id: Date.now(),
          type: 'bot',
          content: `Invalid Document: ${data.message}`,
          showUpload: true
        }]);
        return;
      }

      setHasReport(true);
      setReportData(data); // Save the AI extracted data
      
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        type: 'bot',
        isReport: true,
        content: ''
      }]);
      
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: Date.now() + 2,
          type: 'bot',
          content: "I've analyzed the document. You can now ask me any questions about it."
        }]);
      }, 1500);

    } catch (error) {
      console.error(error);
      setIsUploading(false);
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'bot',
        content: "Sorry, there was an error processing the document. Please ensure the backend is running."
      }]);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    
    const userMsg = inputVal;
    setInputVal('');
    
    setMessages(prev => [...prev, {
      id: Date.now(),
      type: 'user',
      content: userMsg
    }]);

    setIsTyping(true);
    
    try {
      const response = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: userMsg }),
      });

      const data = await response.json();
      setIsTyping(false);

      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'bot',
        content: data.reply
      }]);

    } catch (error) {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'bot',
        content: "Sorry, I couldn't connect to the backend server."
      }]);
    }
  };

  return (
    <div className="app-wrapper">
      <div className="chat-container glass-panel">
        <header className="chat-header">
          <div className="header-icon">
            <Bot color="white" size={24} />
          </div>
          <div className="header-info">
            <h1>LexiChat AI</h1>
            <p>
              <span className="status-dot animate-pulse"></span>
              Online & Ready
            </p>
          </div>
          <button onClick={handleNewChat} className="btn" style={{ marginLeft: 'auto', padding: '8px 16px', fontSize: '0.9rem', background: 'var(--bg-darker)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '20px' }}>
            <PlusCircle size={16} /> New Chat
          </button>
        </header>

        <main className="messages-area">
          {messages.map((msg) => (
            <div key={msg.id} className={`message-wrapper ${msg.type}`}>
              <div className={`avatar ${msg.type}`}>
                {msg.type === 'bot' ? <Bot size={20} /> : <User size={20} />}
              </div>
              
              <div style={{ flex: 1, maxWidth: msg.isReport ? '100%' : 'fit-content' }}>
                {!msg.isReport && msg.content && (
                  <div className="message-bubble">
                    {msg.content}
                  </div>
                )}

                {msg.showUpload && (
                  <div style={{ marginTop: '16px' }}>
                    <input 
                      type="file" 
                      id="file-upload" 
                      style={{ display: 'none' }} 
                      accept=".pdf,.docx,.txt"
                      onChange={handleFileUpload}
                    />
                    <label htmlFor="file-upload" className="upload-zone" style={{ display: 'block' }}>
                      {isUploading ? (
                        <>
                          <Loader2 className="upload-icon animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
                          <h4 style={{ color: 'var(--text-main)', marginBottom: '8px' }}>Parsing Document...</h4>
                          <p style={{ color: 'var(--text-muted)' }}>Running NLP Extraction & Neural Embedding</p>
                        </>
                      ) : (
                        <>
                          <Upload className="upload-icon" />
                          <h4 style={{ color: 'var(--text-main)', marginBottom: '8px' }}>Drag & Drop or Browse</h4>
                          <p style={{ color: 'var(--text-muted)' }}>Supports PDF, DOCX, TXT</p>
                        </>
                      )}
                    </label>
                  </div>
                )}

                {msg.isReport && reportData && (
                  <div className="insight-card animate-fade-in">
                    <div className="insight-header">
                      <div className="insight-title">
                        <h3 className="flex items-center gap-2" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                           <FileSearch size={20} style={{ color: 'var(--primary)' }}/> Document Analysis Report
                        </h3>
                        {reportData.warning && <p style={{ color: 'var(--warning)', marginTop: '4px' }}>⚠️ {reportData.warning}</p>}
                      </div>
                      <div className="risk-meter">
                        <div className={`risk-circle ${reportData.risk_score > 60 ? 'risk-high' : 'risk-medium'}`}>
                          {reportData.risk_score}%
                        </div>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: reportData.risk_score > 60 ? 'var(--danger)' : 'var(--warning)' }}>
                          {reportData.risk_score > 60 ? 'HIGH RISK' : 'MEDIUM RISK'}
                        </span>
                      </div>
                    </div>

                    <div className="insight-section">
                      <h4>📝 5 Main Points</h4>
                      <div className="message-bubble" style={{ background: 'rgba(0,0,0,0.02)', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                        <ul style={{ paddingLeft: '20px', margin: 0 }}>
                          {Array.isArray(reportData.summary) ? reportData.summary.map((point, i) => (
                            <li key={i} style={{ marginBottom: i < reportData.summary.length - 1 ? '8px' : '0' }}>{point}</li>
                          )) : <li>{reportData.summary}</li>}
                        </ul>
                      </div>
                    </div>

                    <div className="insight-section" style={{ marginTop: '20px' }}>
                      <h4>⚖️ Key Clauses & AI Insights</h4>
                      
                      {reportData.clauses && reportData.clauses.map((clause, idx) => (
                        <div key={idx} className={`clause-item ${clause.risk === 'high' ? 'danger' : 'safe'}`}>
                          <h5 style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            {clause.risk === 'high' ? <ShieldAlert size={16} color="var(--danger)" /> : <CheckCircle size={16} color="var(--success)" />} 
                            {clause.title}
                          </h5>
                          <p style={{ marginBottom: '8px' }}>{clause.description}</p>
                          {clause.negotiation && (
                            <p style={{ fontSize: '0.8rem', color: 'var(--primary)', borderLeft: '2px solid var(--primary)', paddingLeft: '8px' }}>
                              <strong>Negotiator Strategy:</strong> {clause.negotiation}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {isTyping && (
             <div className="message-wrapper bot">
               <div className="avatar bot"><Bot size={20} /></div>
               <div className="message-bubble typing-indicator">
                 <div className="typing-dot"></div>
                 <div className="typing-dot"></div>
                 <div className="typing-dot"></div>
               </div>
             </div>
          )}

          <div ref={messagesEndRef} />
        </main>

        <footer className="input-container">
          <form className="input-wrapper" onSubmit={handleSendMessage}>
            <textarea 
              className="chat-input"
              placeholder={hasReport ? "Ask a question about the document..." : "Upload a document first to use chat..."}
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              disabled={!hasReport}
              rows={1}
              onKeyDown={(e) => {
                if(e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage(e);
                }
              }}
            />
            <button 
              type="submit" 
              className="send-btn"
              disabled={!hasReport || !inputVal.trim()}
            >
              <Send size={18} />
            </button>
          </form>
        </footer>
      </div>
    </div>
  );
}

export default App;
