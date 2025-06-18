// 进程调度相关类型
export interface Process {
  id: string;
  name: string;
  arrivalTime: number;
  burstTime: number;
  priority: number;
  color: string;
  remainingTime: number;
  waitingTime: number;
  turnaroundTime: number;
  completionTime: number;
  state: 'ready' | 'running' | 'waiting' | 'completed';
}

export interface GanttChart {
  processId: string;
  startTime: number;
  endTime: number;
  color: string;
}

export type SchedulingAlgorithm = 'FCFS' | 'SJF' | 'Priority' | 'RoundRobin';

// 内存管理相关类型
export interface MemoryBlock {
  id: string;
  start: number;
  size: number;
  isAllocated: boolean;
  processId?: string;
  color?: string;
}

export interface MemoryRequest {
  processId: string;
  size: number;
  color: string;
}

export type AllocationAlgorithm = 'FirstFit' | 'BestFit' | 'WorstFit';
