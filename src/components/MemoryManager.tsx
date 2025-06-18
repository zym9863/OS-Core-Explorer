import React, { useState } from 'react';
import type { MemoryBlock, MemoryRequest, AllocationAlgorithm } from '../types';
import { MemoryManager } from '../memoryAlgorithms';

interface MemoryManagerProps {
  isActive: boolean;
}

const MemoryManagerComponent: React.FC<MemoryManagerProps> = ({ isActive }) => {
  const [memoryManager] = useState(() => new MemoryManager(512));
  const [memoryBlocks, setMemoryBlocks] = useState<MemoryBlock[]>([]);
  const [algorithm, setAlgorithm] = useState<AllocationAlgorithm>('FirstFit');
  const [processRequests, setProcessRequests] = useState<MemoryRequest[]>([]);
  const [memorySize, setMemorySize] = useState(512);
  const [newRequestSize, setNewRequestSize] = useState(64);
  const [allocatedProcesses, setAllocatedProcesses] = useState<string[]>([]);

  // 预设颜色
  const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3', '#54a0ff', '#fd9644', '#9980fa'];

  React.useEffect(() => {
    setMemoryBlocks(memoryManager.getMemoryBlocks());
  }, [memoryManager]);

  const updateMemorySize = (size: number) => {
    setMemorySize(size);
    memoryManager.setMemorySize(size);
    setMemoryBlocks(memoryManager.getMemoryBlocks());
    setAllocatedProcesses([]);
  };

  const requestMemory = () => {
    if (newRequestSize <= 0 || newRequestSize > memorySize) return;

    const processId = `P${Date.now()}`;
    const request: MemoryRequest = {
      processId,
      size: newRequestSize,
      color: colors[allocatedProcesses.length % colors.length]
    };

    const success = memoryManager.allocateMemory(request, algorithm);
    
    if (success) {
      setAllocatedProcesses([...allocatedProcesses, processId]);
      setMemoryBlocks(memoryManager.getMemoryBlocks());
    } else {
      alert('内存分配失败：没有足够的连续空间！');
    }
  };

  const releaseMemory = (processId: string) => {
    const success = memoryManager.deallocateMemory(processId);
    
    if (success) {
      setAllocatedProcesses(allocatedProcesses.filter(id => id !== processId));
      setMemoryBlocks(memoryManager.getMemoryBlocks());
    }
  };

  const resetMemory = () => {
    memoryManager.resetMemory();
    setMemoryBlocks(memoryManager.getMemoryBlocks());
    setAllocatedProcesses([]);
  };

  const getMemoryStats = () => {
    return memoryManager.getMemoryStats();
  };

  if (!isActive) return null;

  const stats = getMemoryStats();
  const utilizationPercentage = (stats.allocatedSize / stats.totalSize) * 100;

  return (
    <div className="memory-manager">
      <div className="memory-header">
        <h2>💾 动态内存分配模拟</h2>
        <p>观察不同内存分配算法的执行过程和内存碎片情况</p>
      </div>

      <div className="memory-controls">
        <div className="control-group">
          <label>内存大小:</label>
          <select 
            value={memorySize} 
            onChange={(e) => updateMemorySize(Number(e.target.value))}
          >
            <option value={256}>256 KB</option>
            <option value={512}>512 KB</option>
            <option value={1024}>1024 KB</option>
          </select>
        </div>

        <div className="control-group">
          <label>分配算法:</label>
          <select 
            value={algorithm} 
            onChange={(e) => setAlgorithm(e.target.value as AllocationAlgorithm)}
          >
            <option value="FirstFit">首次适应 (First Fit)</option>
            <option value="BestFit">最佳适应 (Best Fit)</option>
            <option value="WorstFit">最坏适应 (Worst Fit)</option>
          </select>
        </div>

        <div className="control-group">
          <label>申请大小:</label>
          <input 
            type="number" 
            value={newRequestSize}
            onChange={(e) => setNewRequestSize(Number(e.target.value))}
            min="1"
            max={memorySize}
          />
          <span className="unit">KB</span>
        </div>

        <button onClick={requestMemory} className="btn-primary">
          📥 申请内存
        </button>

        <button onClick={resetMemory} className="btn-secondary">
          🔄 重置内存
        </button>
      </div>

      <div className="memory-visualization">
        <h3>内存状态可视化</h3>
        <div className="memory-bar-container">
          <div className="memory-bar">
            {memoryBlocks.map((block, index) => (
              <div
                key={block.id}
                className={`memory-block ${block.isAllocated ? 'allocated' : 'free'}`}
                style={{
                  width: `${(block.size / memorySize) * 100}%`,
                  backgroundColor: block.isAllocated ? block.color : '#e9ecef',
                  borderColor: block.isAllocated ? 'rgba(0,0,0,0.2)' : '#dee2e6'
                }}
                title={`${block.isAllocated ? `进程 ${block.processId}` : '空闲'}: ${block.size}KB`}
              >
                <div className="block-info">
                  <span className="block-label">
                    {block.isAllocated ? block.processId : '空闲'}
                  </span>
                  <span className="block-size">{block.size}KB</span>
                </div>
              </div>
            ))}
          </div>
          
          <div className="memory-scale">
            {Array.from({ length: 11 }, (_, i) => (
              <div key={i} className="scale-mark" style={{ left: `${i * 10}%` }}>
                {Math.round((memorySize * i) / 10)}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="memory-stats">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">总内存</div>
            <div className="stat-value">{stats.totalSize} KB</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-label">已分配</div>
            <div className="stat-value">{stats.allocatedSize} KB</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-label">空闲内存</div>
            <div className="stat-value">{stats.freeSize} KB</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-label">内存利用率</div>
            <div className="stat-value">{utilizationPercentage.toFixed(1)}%</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-label">空闲块数量</div>
            <div className="stat-value">{stats.fragmentationCount}</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-label">最大空闲块</div>
            <div className="stat-value">{stats.largestFreeBlock} KB</div>
          </div>
        </div>

        <div className="utilization-bar">
          <div className="utilization-label">内存利用率</div>
          <div className="utilization-progress">
            <div 
              className="utilization-fill"
              style={{ width: `${utilizationPercentage}%` }}
            ></div>
          </div>
          <div className="utilization-text">{utilizationPercentage.toFixed(1)}%</div>
        </div>
      </div>

      {allocatedProcesses.length > 0 && (
        <div className="allocated-processes">
          <h3>已分配进程</h3>
          <div className="process-list">
            {stats.processes.map((process, index) => (
              <div key={process.processId} className="process-item">
                <div 
                  className="process-color-indicator"
                  style={{ backgroundColor: process.color }}
                ></div>
                <div className="process-details">
                  <span className="process-id">{process.processId}</span>
                  <span className="process-size">{process.size} KB</span>
                </div>
                <button 
                  onClick={() => releaseMemory(process.processId)}
                  className="btn-danger btn-small"
                >
                  释放
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="algorithm-explanation">
        <h3>算法说明</h3>
        <div className="algorithm-info">
          {algorithm === 'FirstFit' && (
            <p><strong>首次适应算法：</strong>从内存开始位置寻找第一个能够满足需求的空闲块进行分配。速度快但可能产生较多碎片。</p>
          )}
          {algorithm === 'BestFit' && (
            <p><strong>最佳适应算法：</strong>寻找大小最接近需求的空闲块进行分配。能减少大块的浪费，但可能产生很多小碎片。</p>
          )}
          {algorithm === 'WorstFit' && (
            <p><strong>最坏适应算法：</strong>选择最大的空闲块进行分配。留下的空闲块较大，但会快速消耗大块内存。</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default MemoryManagerComponent;
