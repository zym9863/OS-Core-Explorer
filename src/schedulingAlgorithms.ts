import type { Process, GanttChart, SchedulingAlgorithm } from './types';

export class ProcessScheduler {
  private processes: Process[] = [];
  private ganttChart: GanttChart[] = [];
  private currentTime = 0;
  private timeQuantum = 2; // 用于轮转调度

  setProcesses(processes: Process[]) {
    this.processes = processes.map(p => ({ ...p, remainingTime: p.burstTime }));
    this.ganttChart = [];
    this.currentTime = 0;
  }

  setTimeQuantum(quantum: number) {
    this.timeQuantum = quantum;
  }

  simulate(algorithm: SchedulingAlgorithm): { ganttChart: GanttChart[], processStats: Process[] } {
    this.ganttChart = [];
    this.currentTime = 0;
    
    // 重置进程状态
    const workingProcesses = this.processes.map(p => ({
      ...p,
      remainingTime: p.burstTime,
      waitingTime: 0,
      turnaroundTime: 0,
      completionTime: 0,
      state: 'ready' as const
    }));

    switch (algorithm) {
      case 'FCFS':
        return this.firstComeFirstServe(workingProcesses);
      case 'SJF':
        return this.shortestJobFirst(workingProcesses);
      case 'Priority':
        return this.priorityScheduling(workingProcesses);
      case 'RoundRobin':
        return this.roundRobin(workingProcesses);
      default:
        return { ganttChart: [], processStats: [] };
    }
  }

  private firstComeFirstServe(processes: Process[]): { ganttChart: GanttChart[], processStats: Process[] } {
    // 按到达时间排序
    const sortedProcesses = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
    
    this.currentTime = 0;
    
    sortedProcesses.forEach(process => {
      // 如果当前时间小于进程到达时间，等待
      if (this.currentTime < process.arrivalTime) {
        this.currentTime = process.arrivalTime;
      }
      
      // 计算等待时间
      process.waitingTime = this.currentTime - process.arrivalTime;
      
      // 添加到甘特图
      this.ganttChart.push({
        processId: process.id,
        startTime: this.currentTime,
        endTime: this.currentTime + process.burstTime,
        color: process.color
      });
      
      // 更新时间和完成时间
      this.currentTime += process.burstTime;
      process.completionTime = this.currentTime;
      process.turnaroundTime = process.completionTime - process.arrivalTime;
      process.state = 'completed';
    });

    return { ganttChart: this.ganttChart, processStats: sortedProcesses };
  }

  private shortestJobFirst(processes: Process[]): { ganttChart: GanttChart[], processStats: Process[] } {
    const workingProcesses = [...processes];
    const completedProcesses: Process[] = [];
    this.currentTime = 0;

    while (completedProcesses.length < processes.length) {
      // 获取已到达且未完成的进程
      const availableProcesses = workingProcesses.filter(
        p => p.arrivalTime <= this.currentTime && p.state !== 'completed'
      );

      if (availableProcesses.length === 0) {
        // 没有可用进程，跳到下一个进程的到达时间
        const nextProcess = workingProcesses
          .filter(p => p.state !== 'completed')
          .sort((a, b) => a.arrivalTime - b.arrivalTime)[0];
        if (nextProcess) {
          this.currentTime = nextProcess.arrivalTime;
        }
        continue;
      }

      // 选择剩余时间最短的进程
      const selectedProcess = availableProcesses.sort((a, b) => a.burstTime - b.burstTime)[0];
      
      selectedProcess.waitingTime = this.currentTime - selectedProcess.arrivalTime;
      
      this.ganttChart.push({
        processId: selectedProcess.id,
        startTime: this.currentTime,
        endTime: this.currentTime + selectedProcess.burstTime,
        color: selectedProcess.color
      });

      this.currentTime += selectedProcess.burstTime;
      selectedProcess.completionTime = this.currentTime;
      selectedProcess.turnaroundTime = selectedProcess.completionTime - selectedProcess.arrivalTime;
      selectedProcess.state = 'completed';
      completedProcesses.push(selectedProcess);
    }

    return { ganttChart: this.ganttChart, processStats: workingProcesses };
  }

  private priorityScheduling(processes: Process[]): { ganttChart: GanttChart[], processStats: Process[] } {
    const workingProcesses = [...processes];
    const completedProcesses: Process[] = [];
    this.currentTime = 0;

    while (completedProcesses.length < processes.length) {
      const availableProcesses = workingProcesses.filter(
        p => p.arrivalTime <= this.currentTime && p.state !== 'completed'
      );

      if (availableProcesses.length === 0) {
        const nextProcess = workingProcesses
          .filter(p => p.state !== 'completed')
          .sort((a, b) => a.arrivalTime - b.arrivalTime)[0];
        if (nextProcess) {
          this.currentTime = nextProcess.arrivalTime;
        }
        continue;
      }

      // 选择优先级最高的进程（数字越小优先级越高）
      const selectedProcess = availableProcesses.sort((a, b) => a.priority - b.priority)[0];
      
      selectedProcess.waitingTime = this.currentTime - selectedProcess.arrivalTime;
      
      this.ganttChart.push({
        processId: selectedProcess.id,
        startTime: this.currentTime,
        endTime: this.currentTime + selectedProcess.burstTime,
        color: selectedProcess.color
      });

      this.currentTime += selectedProcess.burstTime;
      selectedProcess.completionTime = this.currentTime;
      selectedProcess.turnaroundTime = selectedProcess.completionTime - selectedProcess.arrivalTime;
      selectedProcess.state = 'completed';
      completedProcesses.push(selectedProcess);
    }

    return { ganttChart: this.ganttChart, processStats: workingProcesses };
  }

  private roundRobin(processes: Process[]): { ganttChart: GanttChart[], processStats: Process[] } {
    const workingProcesses = [...processes];
    const readyQueue: Process[] = [];
    this.currentTime = 0;
    let processIndex = 0;

    // 初始化就绪队列
    workingProcesses.forEach(p => {
      if (p.arrivalTime <= this.currentTime) {
        readyQueue.push(p);
      }
    });

    while (readyQueue.length > 0 || processIndex < workingProcesses.length) {
      // 添加新到达的进程到就绪队列
      while (processIndex < workingProcesses.length && 
             workingProcesses[processIndex].arrivalTime <= this.currentTime) {
        if (!readyQueue.includes(workingProcesses[processIndex]) && 
            workingProcesses[processIndex].remainingTime > 0) {
          readyQueue.push(workingProcesses[processIndex]);
        }
        processIndex++;
      }

      if (readyQueue.length === 0) {
        // 没有就绪进程，跳到下一个进程到达时间
        if (processIndex < workingProcesses.length) {
          this.currentTime = workingProcesses[processIndex].arrivalTime;
        }
        continue;
      }

      const currentProcess = readyQueue.shift()!;
      const executionTime = Math.min(this.timeQuantum, currentProcess.remainingTime);
      
      this.ganttChart.push({
        processId: currentProcess.id,
        startTime: this.currentTime,
        endTime: this.currentTime + executionTime,
        color: currentProcess.color
      });

      this.currentTime += executionTime;
      currentProcess.remainingTime -= executionTime;

      // 添加在执行期间到达的新进程
      while (processIndex < workingProcesses.length && 
             workingProcesses[processIndex].arrivalTime <= this.currentTime) {
        if (!readyQueue.includes(workingProcesses[processIndex]) && 
            workingProcesses[processIndex].remainingTime > 0) {
          readyQueue.push(workingProcesses[processIndex]);
        }
        processIndex++;
      }

      if (currentProcess.remainingTime > 0) {
        readyQueue.push(currentProcess);
      } else {
        currentProcess.completionTime = this.currentTime;
        currentProcess.turnaroundTime = currentProcess.completionTime - currentProcess.arrivalTime;
        currentProcess.waitingTime = currentProcess.turnaroundTime - currentProcess.burstTime;
        currentProcess.state = 'completed';
      }
    }

    return { ganttChart: this.ganttChart, processStats: workingProcesses };
  }
}
