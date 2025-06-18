import React, { useState, useEffect } from 'react';
import type { Process, GanttChart, SchedulingAlgorithm } from '../types';
import { ProcessScheduler } from '../schedulingAlgorithms';

interface ProcessSchedulerProps {
  isActive: boolean;
}

const ProcessSchedulerComponent: React.FC<ProcessSchedulerProps> = ({ isActive }) => {
  const [processes, setProcesses] = useState<Process[]>([]);
  const [algorithm, setAlgorithm] = useState<SchedulingAlgorithm>('FCFS');
  const [ganttChart, setGanttChart] = useState<GanttChart[]>([]);
  const [processStats, setProcessStats] = useState<Process[]>([]);
  const [timeQuantum, setTimeQuantum] = useState(2);
  const [isRunning, setIsRunning] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [animationIndex, setAnimationIndex] = useState(0);

  const scheduler = new ProcessScheduler();

  // 预设颜色
  const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3', '#54a0ff'];

  const addProcess = () => {
    const newProcess: Process = {
      id: `P${processes.length + 1}`,
      name: `进程 ${processes.length + 1}`,
      arrivalTime: 0,
      burstTime: 3,
      priority: 1,
      color: colors[processes.length % colors.length],
      remainingTime: 3,
      waitingTime: 0,
      turnaroundTime: 0,
      completionTime: 0,
      state: 'ready'
    };
    setProcesses([...processes, newProcess]);
  };

  const removeProcess = (id: string) => {
    setProcesses(processes.filter(p => p.id !== id));
  };

  const updateProcess = (id: string, field: keyof Process, value: any) => {
    setProcesses(processes.map(p => 
      p.id === id ? { ...p, [field]: value, remainingTime: field === 'burstTime' ? value : p.remainingTime } : p
    ));
  };

  const runSimulation = () => {
    if (processes.length === 0) return;

    scheduler.setProcesses(processes);
    scheduler.setTimeQuantum(timeQuantum);
    const result = scheduler.simulate(algorithm);
    
    setGanttChart(result.ganttChart);
    setProcessStats(result.processStats);
    setIsRunning(true);
    setCurrentTime(0);
    setAnimationIndex(0);
  };

  const resetSimulation = () => {
    setIsRunning(false);
    setCurrentTime(0);
    setAnimationIndex(0);
    setGanttChart([]);
    setProcessStats([]);
  };

  // 动画效果
  useEffect(() => {
    if (!isRunning || ganttChart.length === 0) return;

    const timer = setInterval(() => {
      setCurrentTime(prev => {
        const maxTime = Math.max(...ganttChart.map(g => g.endTime));
        if (prev >= maxTime) {
          setIsRunning(false);
          return maxTime;
        }
        return prev + 0.1;
      });
    }, 100);

    return () => clearInterval(timer);
  }, [isRunning, ganttChart]);

  // 计算平均统计
  const calculateAverages = () => {
    if (processStats.length === 0) return { avgWaiting: 0, avgTurnaround: 0 };
    
    const avgWaiting = processStats.reduce((sum, p) => sum + p.waitingTime, 0) / processStats.length;
    const avgTurnaround = processStats.reduce((sum, p) => sum + p.turnaroundTime, 0) / processStats.length;
    
    return { avgWaiting: avgWaiting.toFixed(2), avgTurnaround: avgTurnaround.toFixed(2) };
  };

  if (!isActive) return null;

  const averages = calculateAverages();
  const maxTime = ganttChart.length > 0 ? Math.max(...ganttChart.map(g => g.endTime)) : 20;

  return (
    <div className="process-scheduler">
      <div className="scheduler-header">
        <h2>🔄 进程调度可视化</h2>
        <p>创建进程并选择调度算法来观察执行过程</p>
      </div>

      <div className="scheduler-controls">
        <div className="control-group">
          <label>调度算法:</label>
          <select 
            value={algorithm} 
            onChange={(e) => setAlgorithm(e.target.value as SchedulingAlgorithm)}
          >
            <option value="FCFS">先来先服务 (FCFS)</option>
            <option value="SJF">最短作业优先 (SJF)</option>
            <option value="Priority">优先级调度</option>
            <option value="RoundRobin">时间片轮转</option>
          </select>
        </div>

        {algorithm === 'RoundRobin' && (
          <div className="control-group">
            <label>时间片:</label>
            <input 
              type="number" 
              value={timeQuantum}
              onChange={(e) => setTimeQuantum(Number(e.target.value))}
              min="1"
              max="10"
            />
          </div>
        )}

        <button onClick={addProcess} className="btn-primary">
          ➕ 添加进程
        </button>

        <button 
          onClick={runSimulation} 
          className="btn-success"
          disabled={processes.length === 0 || isRunning}
        >
          ▶️ 运行模拟
        </button>

        <button onClick={resetSimulation} className="btn-secondary">
          🔄 重置
        </button>
      </div>

      <div className="processes-table">
        <h3>进程列表</h3>
        <table>
          <thead>
            <tr>
              <th>进程</th>
              <th>到达时间</th>
              <th>执行时间</th>
              <th>优先级</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {processes.map(process => (
              <tr key={process.id}>
                <td>
                  <div className="process-info">
                    <div 
                      className="process-color" 
                      style={{ backgroundColor: process.color }}
                    ></div>
                    {process.name}
                  </div>
                </td>
                <td>
                  <input 
                    type="number"
                    value={process.arrivalTime}
                    onChange={(e) => updateProcess(process.id, 'arrivalTime', Number(e.target.value))}
                    min="0"
                  />
                </td>
                <td>
                  <input 
                    type="number"
                    value={process.burstTime}
                    onChange={(e) => updateProcess(process.id, 'burstTime', Number(e.target.value))}
                    min="1"
                  />
                </td>
                <td>
                  <input 
                    type="number"
                    value={process.priority}
                    onChange={(e) => updateProcess(process.id, 'priority', Number(e.target.value))}
                    min="1"
                  />
                </td>
                <td>
                  <button 
                    onClick={() => removeProcess(process.id)}
                    className="btn-danger"
                  >
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {ganttChart.length > 0 && (
        <div className="gantt-chart">
          <h3>甘特图</h3>
          <div className="timeline">
            <div className="time-markers">
              {Array.from({ length: Math.ceil(maxTime) + 1 }, (_, i) => (
                <div key={i} className="time-marker" style={{ left: `${(i / maxTime) * 100}%` }}>
                  {i}
                </div>
              ))}
            </div>
            <div className="gantt-bars">
              {ganttChart.map((segment, index) => (
                <div
                  key={index}
                  className={`gantt-bar ${currentTime >= segment.endTime ? 'completed' : currentTime >= segment.startTime ? 'running' : 'waiting'}`}
                  style={{
                    left: `${(segment.startTime / maxTime) * 100}%`,
                    width: `${((segment.endTime - segment.startTime) / maxTime) * 100}%`,
                    backgroundColor: segment.color,
                    opacity: currentTime >= segment.startTime ? 1 : 0.3
                  }}
                >
                  <span className="process-label">{segment.processId}</span>
                </div>
              ))}
            </div>
            {isRunning && (
              <div 
                className="time-cursor"
                style={{ left: `${(currentTime / maxTime) * 100}%` }}
              ></div>
            )}
          </div>
        </div>
      )}

      {processStats.length > 0 && (
        <div className="process-stats">
          <h3>执行统计</h3>
          <table>
            <thead>
              <tr>
                <th>进程</th>
                <th>等待时间</th>
                <th>周转时间</th>
                <th>完成时间</th>
              </tr>
            </thead>
            <tbody>
              {processStats.map(process => (
                <tr key={process.id}>
                  <td>
                    <div className="process-info">
                      <div 
                        className="process-color" 
                        style={{ backgroundColor: process.color }}
                      ></div>
                      {process.name}
                    </div>
                  </td>
                  <td>{process.waitingTime}</td>
                  <td>{process.turnaroundTime}</td>
                  <td>{process.completionTime}</td>
                </tr>
              ))}
            </tbody>
          </table>
          
          <div className="averages">
            <div className="average-stat">
              <span className="label">平均等待时间:</span>
              <span className="value">{averages.avgWaiting}</span>
            </div>
            <div className="average-stat">
              <span className="label">平均周转时间:</span>
              <span className="value">{averages.avgTurnaround}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProcessSchedulerComponent;
