# OS Core Explorer

**Language / 语言:** [English](README_EN.md) | [中文](README.md)

An interactive learning platform for operating system concepts, helping to understand the core mechanisms of process scheduling and memory management.

## 🌟 Features

### 🔄 Interactive Process Scheduling Visualization
- **Multiple Scheduling Algorithms Support**:
  - First Come First Served (FCFS)
  - Shortest Job First (SJF)
  - Priority Scheduling
  - Round Robin Scheduling

- **Real-time Animation Demo**:
  - Dynamic Gantt chart generation
  - Real-time process state switching
  - Timeline animation effects

- **Detailed Statistical Analysis**:
  - Waiting time calculation
  - Turnaround time statistics
  - Average performance metrics

### 💾 Dynamic Memory Allocation Simulation
- **Memory Allocation Algorithms**:
  - First Fit
  - Best Fit
  - Worst Fit

- **Visual Memory Bar**:
  - Intuitive memory block display
  - Real-time fragmentation status
  - Memory utilization monitoring

- **Memory Management Operations**:
  - Dynamic memory allocation
  - Memory deallocation and merging
  - Fragmentation statistics analysis

## 🚀 Quick Start

### Requirements
- Node.js 16+
- npm or pnpm

### Installation and Running
```bash
# Install dependencies
npm install

# Development mode
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📖 User Guide

### Process Scheduling Module
1. **Add Process**: Click "Add Process" button to create a new process
2. **Configure Parameters**: Set arrival time, execution time, and priority
3. **Select Algorithm**: Choose scheduling algorithm from dropdown menu
4. **Run Simulation**: Click "Run Simulation" to observe execution process
5. **View Results**: Analyze Gantt chart and statistical data

### Memory Management Module
1. **Set Memory Size**: Choose total memory capacity
2. **Select Allocation Algorithm**: Choose memory allocation strategy
3. **Request Memory**: Enter required memory size and allocate
4. **Observe Status**: View memory bar and statistics
5. **Free Memory**: Release unnecessary memory blocks

## 🎯 Learning Objectives

Through this application, learners can:
- Understand the working principles of different process scheduling algorithms
- Observe the impact of scheduling algorithms on system performance
- Learn the pros and cons of memory allocation strategies
- Understand memory fragmentation issues and their solutions
- Master core concepts of operating system resource management

## 🛠️ Tech Stack

- **Frontend Framework**: React 19 + TypeScript
- **Build Tool**: Vite
- **Styling**: Native CSS + Modern Design
- **Animation**: CSS Animation + React State Management

## 📊 Algorithm Explanation

### Process Scheduling Algorithms

#### First Come First Served (FCFS)
Executes processes in arrival order, simple but may cause "convoy effect".

#### Shortest Job First (SJF)
Prioritizes processes with shortest execution time, minimizing average waiting time.

#### Priority Scheduling
Determines execution order based on process priority, lower numbers have higher priority.

#### Round Robin
Each process gets a fixed time slice, switches to next process when timeout occurs.

### Memory Allocation Algorithms

#### First Fit
Searches from the beginning for the first free block large enough, fast but causes severe fragmentation.

#### Best Fit
Finds the free block closest in size, reduces waste but increases search time.

#### Worst Fit
Selects the largest free block, leaving larger remaining space.

## 🎨 Interface Features

- **Modern Design**: Glass morphism effects and gradient colors
- **Responsive Layout**: Adapts to different screen sizes
- **Interactive Animations**: Rich visual feedback and transition effects
- **Intuitive Visualization**: Clear charts and status displays

## 🔮 Future Plans

- [ ] Add more scheduling algorithms (Multi-level Feedback Queue, etc.)
- [ ] Support deadlock detection and avoidance algorithms
- [ ] File system management simulation
- [ ] Disk scheduling algorithm demonstration
- [ ] Multi-language support
- [ ] Export learning report functionality

## 📝 License

MIT License

## 🤝 Contributing

Welcome to submit Issues and Pull Requests to improve this project!

---

**OS Core Explorer** - Making abstract operating system concepts intuitive and easy to understand!
