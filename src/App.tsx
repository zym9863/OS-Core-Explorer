import React, { useState } from 'react';
import ProcessSchedulerComponent from './components/ProcessScheduler';
import MemoryManagerComponent from './components/MemoryManager';
import './App.css';

type TabType = 'scheduler' | 'memory';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('scheduler');

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="logo">
            <span className="logo-icon">🖥️</span>
            <h1>操作系统核心探秘</h1>
          </div>
          <p className="subtitle">交互式操作系统概念学习平台</p>
        </div>
      </header>

      <nav className="tab-navigation">
        <button 
          className={`tab-button ${activeTab === 'scheduler' ? 'active' : ''}`}
          onClick={() => setActiveTab('scheduler')}
        >
          <span className="tab-icon">🔄</span>
          进程调度
        </button>
        <button 
          className={`tab-button ${activeTab === 'memory' ? 'active' : ''}`}
          onClick={() => setActiveTab('memory')}
        >
          <span className="tab-icon">💾</span>
          内存管理
        </button>
      </nav>

      <main className="main-content">
        <ProcessSchedulerComponent isActive={activeTab === 'scheduler'} />
        <MemoryManagerComponent isActive={activeTab === 'memory'} />
      </main>

      <footer className="app-footer">
        <p>© 2025 OS Core Explorer - 帮助理解操作系统核心概念</p>
      </footer>
    </div>
  );
}

export default App;
