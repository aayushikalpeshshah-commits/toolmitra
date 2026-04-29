"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

export type Role = "OPERATOR" | "MANAGER" | "FINANCE";

export interface User {
  id: string;
  name: string;
  role: Role;
  department: string;
}

export interface Project {
  id: string;
  name: string;
  customer?: string;
  status: "ACTIVE" | "COMPLETED" | "DELAYED";
}

export interface Task {
  id: string;        // E.g., Work Order number
  projectId: string;
  name: string;      // Component / Part Name
  partCode: string;
  machineLine: string;
  targetQuantity: number;
}

export interface Tool {
  id: string; 
  name: string;
  category: string;
  condition: "Good" | "Minor Wear" | "Heavy Wear" | "Damaged" | "Quarantined" | "Scrapped";
  status: "Available" | "Issued" | "Maintenance" | "Manual Review";
  
  // Costing & Economics Fields
  purchaseCost: number;
  regrindCost: number;
  scrapValue: number;
  usableEdges: number;
  remainingEdges: number;
  lifeStrategy: "EDGE_BASED" | "CYCLE_BASED" | "LIFETIME_BASED";
  
  costPerUse: number; // Legacy cache fallback, though we will calculate dynamically now
  lifecycleCount: number;
  costAllocated: number; 
}

export type ConditionCategory = "Usable" | "Regrind" | "Replace" | "Reject" | "Quarantine";

export const REASON_CODES = [
  "Chipped Edge", "Blunt Edge", "Corner Broken", "Abnormal Flank Wear", 
  "Burn Marks", "Rust/Corrosion", "Insert Missing", "Wrong Tool Returned",
  "Image Unclear", "Acceptable Wear", "Calibration Due", "Unknown Anomaly"
];

export interface Transaction {
  id: string;
  toolId: string;
  toolName: string;
  userId: string;
  projectId: string; 
  taskId: string;    
  issueDate: string;
  returnDate?: string;
  
  // Traceability Fields
  wearStatus?: string;
  wearScore?: number;
  aiConfidence?: number;
  conditionCategory?: ConditionCategory;
  reasonCode?: string;
  imageCaptured?: string;
  inspectionMethod?: "AI" | "Manual" | "Hybrid";
  approvalStatus?: "Pending" | "Approved" | "Rejected";
  approverId?: string;
  quarantineReason?: string;

  // New Cost Allocation Fields
  edgesConsumed: number;
  partsProduced: number;
  partsRejected: number;
  allocatedCost: number;
}

// Mock Database
export const MOCK_PROJECTS: Project[] = [
  { id: "P1", name: "Tata Motors Gearbox Assembly", customer: "Tata Motors", status: "ACTIVE" },
  { id: "P2", name: "Mahindra Chassis Welding", customer: "Mahindra & Mahindra", status: "DELAYED" },
  { id: "P3", name: "Honda Block Machining", customer: "Honda Auto", status: "ACTIVE" },
];

export const INITIAL_TASKS: Task[] = [
  { id: "T1", projectId: "P1", name: "Precision Milling - Shaft A", partCode: "PT-SFT-001", machineLine: "CNC-MILL-04", targetQuantity: 500 },
  { id: "T2", projectId: "P1", name: "Drilling - Housing B", partCode: "PT-HSG-045", machineLine: "MULTI-DRILL-01", targetQuantity: 1200 },
  { id: "T3", projectId: "P2", name: "Spot Welding - Frame", partCode: "PT-FRM-090", machineLine: "WELD-RBT-02", targetQuantity: 300 },
  { id: "T4", projectId: "P3", name: "Bore Machining - Block C", partCode: "PT-BLK-012", machineLine: "CNC-LATHE-08", targetQuantity: 250 },
];

export const MOCK_TOOLS: Tool[] = [
  { id: "TL-001", name: "CNMG Inserts (Carbide) 120408", category: "Cutting", condition: "Good", status: "Available", purchaseCost: 400, regrindCost: 0, scrapValue: 10, usableEdges: 4, remainingEdges: 2, lifeStrategy: "EDGE_BASED", costPerUse: 100, lifecycleCount: 14, costAllocated: 200 },
  { id: "TL-002", name: "Solid Carbide End Mill 12mm", category: "Milling", condition: "Minor Wear", status: "Available", purchaseCost: 2800, regrindCost: 400, scrapValue: 150, usableEdges: 1, remainingEdges: 1, lifeStrategy: "CYCLE_BASED", costPerUse: 600, lifecycleCount: 42, costAllocated: 25200 },
  { id: "TL-003", name: "Digital Height Gauge 300mm", category: "Measurement", condition: "Good", status: "Available", purchaseCost: 12000, regrindCost: 1500, scrapValue: 500, usableEdges: 1, remainingEdges: 1, lifeStrategy: "LIFETIME_BASED", costPerUse: 120, lifecycleCount: 128, costAllocated: 15360 },
  { id: "TL-004", name: "Torque Wrench 1/2 Sq Dr", category: "Fastening", condition: "Heavy Wear", status: "Maintenance", purchaseCost: 4500, regrindCost: 800, scrapValue: 200, usableEdges: 1, remainingEdges: 1, lifeStrategy: "LIFETIME_BASED", costPerUse: 450, lifecycleCount: 8, costAllocated: 3600 },
];

export const MOCK_USERS: User[] = [
  { id: "U1", name: "Ravi Kumar", role: "OPERATOR", department: "CNC Machining" },
  { id: "U2", name: "Sanjay Singh", role: "MANAGER", department: "Tool Room" },
  { id: "U3", name: "Priya Sharma", role: "FINANCE", department: "Finance" },
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: "TX-1001",
    toolId: "TL-001",
    toolName: "CNMG Inserts (Carbide) 120408",
    userId: "U1",
    projectId: "P1",
    taskId: "T1",
    issueDate: "2026-04-20T08:00:00Z",
    returnDate: "2026-04-21T16:00:00Z",
    wearStatus: "Dull Edge",
    wearScore: 92,
    aiConfidence: 98,
    conditionCategory: "Replace", // Edge is done
    reasonCode: "Abnormal Flank Wear",
    inspectionMethod: "AI",
    approvalStatus: "Approved",
    imageCaptured: "/mock-wear-1.jpg",
    edgesConsumed: 1,
    partsProduced: 50,
    partsRejected: 2,
    allocatedCost: 100 // (Cost 400 / 4 edges) * 1 edge consumed
  },
  {
    id: "TX-1002",
    toolId: "TL-001",
    toolName: "CNMG Inserts (Carbide) 120408",
    userId: "U1",
    projectId: "P2", // Used on a DIFFERENT project entirely
    taskId: "T3",
    issueDate: "2026-04-22T08:30:00Z",
    returnDate: "2026-04-23T11:00:00Z",
    wearStatus: "Acceptable",
    wearScore: 45,
    aiConfidence: 95,
    conditionCategory: "Usable", // Edge still partly good
    inspectionMethod: "AI",
    edgesConsumed: 1,
    partsProduced: 120,
    partsRejected: 0,
    allocatedCost: 100
  },
  {
    id: "TX-1003",
    toolId: "TL-002",
    toolName: "Solid Carbide End Mill 12mm",
    userId: "U1",
    projectId: "P1",
    taskId: "T2",
    issueDate: "2026-04-24T08:30:00Z",
    returnDate: "2026-04-25T11:00:00Z",
    wearStatus: "Good",
    wearScore: 25,
    aiConfidence: 91,
    conditionCategory: "Usable",
    inspectionMethod: "AI",
    edgesConsumed: 0, 
    partsProduced: 200,
    partsRejected: 1,
    allocatedCost: 280 // Standard cycle amortized cost logic
  }
];

export interface SessionState {
  currentUser: User | null;
  isAuthenticated: boolean;
  currentProject: Project | null;
  currentTask: Task | null;
  transactions: Transaction[];
  tasks: Task[];
}

export interface SessionContextType extends SessionState {
  login: (pin: string) => boolean;
  logout: () => void;
  setProjectTask: (project: Project | null, task: Task | null) => void;
  addTransaction: (tx: Transaction) => void;
  addTask: (task: Task) => void;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({
    currentUser: null,
    isAuthenticated: false,
    currentProject: null,
    currentTask: null,
    transactions: INITIAL_TRANSACTIONS,
    tasks: INITIAL_TASKS,
  });

  const login = (pin: string) => {
    let user = null;
    if (pin === "1111") user = MOCK_USERS[0];
    else if (pin === "2222") user = MOCK_USERS[1];
    else if (pin === "3333") user = MOCK_USERS[2];

    if (user) {
      setState((prev: SessionState) => ({ ...prev, currentUser: user, isAuthenticated: true }));
      return true;
    }
    return false;
  };

  const logout = () => {
    setState((prev: SessionState) => ({
      ...prev,
      currentUser: null,
      isAuthenticated: false,
      currentProject: null,
      currentTask: null,
    }));
  };

  const setProjectTask = (project: Project | null, task: Task | null) => {
    setState((prev: SessionState) => ({ ...prev, currentProject: project, currentTask: task }));
  };

  const addTransaction = (tx: Transaction) => {
    setState((prev: SessionState) => ({ ...prev, transactions: [tx, ...prev.transactions] }));
  };

  const addTask = (task: Task) => {
    setState((prev: SessionState) => ({ ...prev, tasks: [...prev.tasks, task] }));
  };

  return (
    <SessionContext.Provider value={{ ...state, login, logout, setProjectTask, addTransaction, addTask }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error("useSession must be used within a SessionProvider");
  }
  return context;
}
