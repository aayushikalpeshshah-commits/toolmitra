import { Project, Task, Tool, Transaction, MOCK_PROJECTS, INITIAL_TASKS, MOCK_TOOLS, INITIAL_TRANSACTIONS } from "./store";

export interface ProjectCostSummary {
  projectId: string;
  projectName: string;
  customer?: string;
  status: string;
  toolsDrawn: number;
  scrapEvents: number;
  totalPartsProduced: number;
  totalAllocatedCost: number;
  avgCPC: number;
  trend: number;
}

export interface PartCostSummary {
  taskId: string;
  taskName: string;
  partCode: string;
  machineLine: string;
  targetQuantity: number;
  quantityProduced: number;
  toolsUsedCount: number;
  regrindReplaceCount: number;
  totalToolingCost: number;
  partCPC: number;
}

export interface ToolContributionSummary {
  toolId: string;
  toolName: string;
  category: string;
  issueCount: number;
  purchaseCost: number;
  usableEdges: number;
  lifeStrategy: string;
  edgesConsumed: number;
  regrindReplaceCount: number;
  costAllocated: number;
  cpcContribution: number;
}

// 1. Calculate Project-Level Summaries
export function getProjectSummaries(transactions: Transaction[]): ProjectCostSummary[] {
  return MOCK_PROJECTS.map(proj => {
    const projTxs = transactions.filter(t => t.projectId === proj.id);
    
    let totalAllocatedCost = 0;
    let totalPartsProduced = 0;
    let scrapEvents = 0;

    projTxs.forEach(tx => {
      totalAllocatedCost += tx.allocatedCost;
      totalPartsProduced += tx.partsProduced;
      if (tx.conditionCategory === 'Reject' || tx.conditionCategory === 'Replace') {
        scrapEvents++;
      }
    });

    const avgCPC = totalPartsProduced > 0 ? totalAllocatedCost / totalPartsProduced : 0;
    
    // Mock trend for visual purposes (-5% to +5%)
    const mockTrend = parseFloat((Math.random() * 10 - 5).toFixed(1));

    return {
      projectId: proj.id,
      projectName: proj.name,
      customer: proj.customer,
      status: proj.status,
      toolsDrawn: projTxs.length,
      scrapEvents,
      totalPartsProduced,
      totalAllocatedCost,
      avgCPC,
      trend: mockTrend
    };
  });
}

// 2. Calculate Part-Level Summaries for a specific Project
export function getPartSummariesForProject(projectId: string, transactions: Transaction[], tasks: Task[]): PartCostSummary[] {
  const projTasks = tasks.filter(t => t.projectId === projectId);
  
  return projTasks.map(task => {
    const taskTxs = transactions.filter(t => t.taskId === task.id);
    
    let totalToolingCost = 0;
    let quantityProduced = 0;
    let regrindReplaceCount = 0;
    const uniqueTools = new Set<string>();

    taskTxs.forEach(tx => {
      totalToolingCost += tx.allocatedCost;
      quantityProduced += tx.partsProduced;
      uniqueTools.add(tx.toolId);
      if (tx.conditionCategory === 'Regrind' || tx.conditionCategory === 'Replace') {
        regrindReplaceCount++;
      }
    });

    const partCPC = quantityProduced > 0 ? totalToolingCost / quantityProduced : 0;

    return {
      taskId: task.id,
      taskName: task.name,
      partCode: task.partCode,
      machineLine: task.machineLine,
      targetQuantity: task.targetQuantity,
      quantityProduced,
      toolsUsedCount: uniqueTools.size,
      regrindReplaceCount,
      totalToolingCost,
      partCPC
    };
  });
}

// 3. Calculate Tool Contributions for a specific Part
export function getToolContributionsForPart(taskId: string, transactions: Transaction[]): ToolContributionSummary[] {
  const taskTxs = transactions.filter(t => t.taskId === taskId);
  
  const toolMap = new Map<string, ToolContributionSummary>();
  let totalPartsForTask = 0;

  // First pass: get total parts
  taskTxs.forEach(tx => totalPartsForTask += tx.partsProduced);

  // Second pass: aggregate by tool
  taskTxs.forEach(tx => {
    const tool = MOCK_TOOLS.find(t => t.id === tx.toolId);
    if (!tool) return;

    if (!toolMap.has(tx.toolId)) {
      toolMap.set(tx.toolId, {
        toolId: tool.id,
        toolName: tool.name,
        category: tool.category,
        issueCount: 0,
        purchaseCost: tool.purchaseCost,
        usableEdges: tool.usableEdges,
        lifeStrategy: tool.lifeStrategy,
        edgesConsumed: 0,
        regrindReplaceCount: 0,
        costAllocated: 0,
        cpcContribution: 0
      });
    }

    const summary = toolMap.get(tx.toolId)!;
    summary.issueCount++;
    summary.edgesConsumed += tx.edgesConsumed;
    summary.costAllocated += tx.allocatedCost;
    if (tx.conditionCategory === 'Regrind' || tx.conditionCategory === 'Replace') {
      summary.regrindReplaceCount++;
    }
    
    // Calculate contribution to the overall part CPC
    // Tool CPC Contribution = (Tool Cost Allocated) / (Total Parts Produced for Task)
    summary.cpcContribution = totalPartsForTask > 0 ? summary.costAllocated / totalPartsForTask : 0;
  });

  return Array.from(toolMap.values());
}

// 4. Get Full Tool Lifecycle across all projects
export function getToolLifecycleHistory(toolId: string, transactions: Transaction[]) {
  const toolTxs = transactions.filter(t => t.toolId === toolId).sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime());
  
  const tool = MOCK_TOOLS.find(t => t.id === toolId);
  
  let totalAllocated = 0;
  let totalEdgesConsumed = 0;
  
  const history = toolTxs.map(tx => {
    totalAllocated += tx.allocatedCost;
    totalEdgesConsumed += tx.edgesConsumed;
    
    return {
      txId: tx.id,
      projectId: tx.projectId,
      taskId: tx.taskId,
      date: tx.issueDate,
      action: tx.conditionCategory || 'Return',
      edgesConsumed: tx.edgesConsumed,
      allocatedCost: tx.allocatedCost,
      partsProduced: tx.partsProduced,
      wearScore: tx.wearScore
    };
  });

  return {
    tool,
    totalAllocated,
    totalEdgesConsumed,
    remainingCost: tool ? tool.purchaseCost - totalAllocated : 0,
    history
  };
}
