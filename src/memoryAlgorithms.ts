import type { MemoryBlock, MemoryRequest, AllocationAlgorithm } from './types';

export class MemoryManager {
  private memorySize: number;
  private memoryBlocks: MemoryBlock[] = [];

  constructor(memorySize: number = 1024) {
    this.memorySize = memorySize;
    this.initializeMemory();
  }

  private initializeMemory() {
    this.memoryBlocks = [{
      id: 'free-0',
      start: 0,
      size: this.memorySize,
      isAllocated: false
    }];
  }

  getMemoryBlocks(): MemoryBlock[] {
    return [...this.memoryBlocks];
  }

  getMemoryUtilization(): { allocated: number, free: number, fragmentation: number } {
    const allocated = this.memoryBlocks
      .filter(block => block.isAllocated)
      .reduce((sum, block) => sum + block.size, 0);
    
    const free = this.memorySize - allocated;
    
    // 计算外部碎片：空闲块的数量
    const freeBlocks = this.memoryBlocks.filter(block => !block.isAllocated);
    const fragmentation = freeBlocks.length > 1 ? freeBlocks.length - 1 : 0;

    return { allocated, free, fragmentation };
  }

  allocateMemory(request: MemoryRequest, algorithm: AllocationAlgorithm): boolean {
    switch (algorithm) {
      case 'FirstFit':
        return this.firstFit(request);
      case 'BestFit':
        return this.bestFit(request);
      case 'WorstFit':
        return this.worstFit(request);
      default:
        return false;
    }
  }

  private firstFit(request: MemoryRequest): boolean {
    // 找到第一个足够大的空闲块
    const freeBlocks = this.memoryBlocks.filter(block => 
      !block.isAllocated && block.size >= request.size
    );

    if (freeBlocks.length === 0) {
      return false; // 没有足够的空间
    }

    const selectedBlock = freeBlocks[0];
    return this.allocateBlock(selectedBlock, request);
  }

  private bestFit(request: MemoryRequest): boolean {
    // 找到最小的足够大的空闲块
    const freeBlocks = this.memoryBlocks
      .filter(block => !block.isAllocated && block.size >= request.size)
      .sort((a, b) => a.size - b.size);

    if (freeBlocks.length === 0) {
      return false;
    }

    const selectedBlock = freeBlocks[0];
    return this.allocateBlock(selectedBlock, request);
  }

  private worstFit(request: MemoryRequest): boolean {
    // 找到最大的空闲块
    const freeBlocks = this.memoryBlocks
      .filter(block => !block.isAllocated && block.size >= request.size)
      .sort((a, b) => b.size - a.size);

    if (freeBlocks.length === 0) {
      return false;
    }

    const selectedBlock = freeBlocks[0];
    return this.allocateBlock(selectedBlock, request);
  }

  private allocateBlock(block: MemoryBlock, request: MemoryRequest): boolean {
    const blockIndex = this.memoryBlocks.indexOf(block);
    
    if (block.size === request.size) {
      // 完全匹配，直接分配
      block.isAllocated = true;
      block.processId = request.processId;
      block.color = request.color;
      block.id = `alloc-${request.processId}`;
    } else {
      // 需要分割块
      const allocatedBlock: MemoryBlock = {
        id: `alloc-${request.processId}`,
        start: block.start,
        size: request.size,
        isAllocated: true,
        processId: request.processId,
        color: request.color
      };

      const remainingBlock: MemoryBlock = {
        id: `free-${Date.now()}`,
        start: block.start + request.size,
        size: block.size - request.size,
        isAllocated: false
      };

      // 替换原块
      this.memoryBlocks.splice(blockIndex, 1, allocatedBlock, remainingBlock);
    }

    return true;
  }

  deallocateMemory(processId: string): boolean {
    const blockIndex = this.memoryBlocks.findIndex(block => 
      block.isAllocated && block.processId === processId
    );

    if (blockIndex === -1) {
      return false; // 没有找到要释放的块
    }

    const block = this.memoryBlocks[blockIndex];
    block.isAllocated = false;
    block.processId = undefined;
    block.color = undefined;
    block.id = `free-${Date.now()}`;

    // 合并相邻的空闲块
    this.mergeAdjacentFreeBlocks();
    
    return true;
  }

  private mergeAdjacentFreeBlocks() {
    // 按开始地址排序
    this.memoryBlocks.sort((a, b) => a.start - b.start);

    let i = 0;
    while (i < this.memoryBlocks.length - 1) {
      const currentBlock = this.memoryBlocks[i];
      const nextBlock = this.memoryBlocks[i + 1];

      // 如果当前块和下一块都是空闲的且相邻
      if (!currentBlock.isAllocated && 
          !nextBlock.isAllocated && 
          currentBlock.start + currentBlock.size === nextBlock.start) {
        
        // 合并块
        currentBlock.size += nextBlock.size;
        currentBlock.id = `free-${Date.now()}`;
        
        // 删除下一块
        this.memoryBlocks.splice(i + 1, 1);
      } else {
        i++;
      }
    }
  }

  resetMemory() {
    this.initializeMemory();
  }

  setMemorySize(size: number) {
    this.memorySize = size;
    this.initializeMemory();
  }

  // 获取内存使用情况的详细信息
  getMemoryStats(): {
    totalSize: number;
    allocatedSize: number;
    freeSize: number;
    fragmentationCount: number;
    largestFreeBlock: number;
    processes: Array<{ processId: string; size: number; color: string }>;
  } {
    const allocatedBlocks = this.memoryBlocks.filter(block => block.isAllocated);
    const freeBlocks = this.memoryBlocks.filter(block => !block.isAllocated);
    
    const allocatedSize = allocatedBlocks.reduce((sum, block) => sum + block.size, 0);
    const freeSize = freeBlocks.reduce((sum, block) => sum + block.size, 0);
    const largestFreeBlock = freeBlocks.length > 0 ? Math.max(...freeBlocks.map(block => block.size)) : 0;
    
    const processes = allocatedBlocks.map(block => ({
      processId: block.processId!,
      size: block.size,
      color: block.color!
    }));

    return {
      totalSize: this.memorySize,
      allocatedSize,
      freeSize,
      fragmentationCount: freeBlocks.length,
      largestFreeBlock,
      processes
    };
  }
}
