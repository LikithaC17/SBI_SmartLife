import React from 'react';
import { WorkflowStep } from '../types';
import { Cpu, ChevronDown, CheckCircle, ArrowRight, UserCheck, Search, Calculator, ShieldAlert, Sparkles } from 'lucide-react';

interface VisualizerProps {
  workflow: WorkflowStep[];
  activeAgents: string[];
}

export const AgentWorkflowVisualizer: React.FC<VisualizerProps> = ({ workflow, activeAgents }) => {
  if (!workflow || workflow.length === 0) return null;

  // Helper to map agent names to icons and colors
  const getAgentIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('orchestrator')) return <Cpu className="w-5 h-5" />;
    if (n.includes('coach') || n.includes('financial')) return <UserCheck className="w-5 h-5" />;
    if (n.includes('spending') || n.includes('intelligence')) return <Search className="w-5 h-5" />;
    if (n.includes('goal') || n.includes('planner')) return <Calculator className="w-5 h-5" />;
    if (n.includes('engagement') || n.includes('customer')) return <Sparkles className="w-5 h-5" />;
    if (n.includes('life') || n.includes('event')) return <ShieldAlert className="w-5 h-5" />;
    return <Cpu className="w-5 h-5" />;
  };

  const getAgentColor = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('orchestrator')) return 'bg-sbi hover:bg-sbi-dark text-white ring-sbi/30';
    if (n.includes('coach') || n.includes('financial')) return 'bg-teal-600 hover:bg-teal-700 text-white ring-teal-600/30';
    if (n.includes('spending') || n.includes('intelligence')) return 'bg-indigo-600 hover:bg-indigo-700 text-white ring-indigo-600/30';
    if (n.includes('goal') || n.includes('planner')) return 'bg-purple-600 hover:bg-purple-700 text-white ring-purple-600/30';
    if (n.includes('engagement') || n.includes('customer')) return 'bg-pink-600 hover:bg-pink-700 text-white ring-pink-600/30';
    if (n.includes('life') || n.includes('event')) return 'bg-saffron bg-orange-600 hover:bg-orange-700 text-white ring-orange-600/30';
    return 'bg-slate-600 text-white ring-slate-600/30';
  };

  return (
    <div className="w-full glass-card p-6 bg-slate-900/95 text-slate-100 border-slate-800 shadow-xl overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></div>
          <span className="text-xs uppercase tracking-widest font-semibold text-slate-400">Agent Orchestrator Activation</span>
        </div>
        <span className="text-xs text-sbi-light bg-sbi/20 px-2.5 py-1 rounded-full border border-sbi/30">
          Collaborating Agents: {activeAgents.length}
        </span>
      </div>

      <div className="relative">
        {/* Connection Line */}
        <div className="absolute left-7 top-4 bottom-4 w-0.5 bg-gradient-to-b from-sbi via-indigo-500 to-teal-500 opacity-30"></div>

        <div className="flex flex-col gap-6">
          {workflow.map((step, idx) => {
            const isLast = idx === workflow.length - 1;
            const isFirst = idx === 0;
            const icon = getAgentIcon(step.agent);
            const colorClass = getAgentColor(step.agent);

            return (
              <div key={idx} className="flex gap-4 relative fade-in" style={{ animationDelay: `${idx * 0.1}s` }}>
                {/* Node Icon */}
                <div className={`relative z-10 flex items-center justify-center w-14 h-14 rounded-full border border-slate-700/50 shadow-lg shrink-0 transition-transform duration-300 ring-4 ${colorClass} ${!isLast ? 'agent-active' : ''}`}>
                  {icon}
                  {isLast && (
                    <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-slate-950 rounded-full p-0.5 border-2 border-slate-900">
                      <CheckCircle className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>

                {/* Step Details */}
                <div className="flex flex-col justify-center flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold tracking-wide text-slate-200">
                      {step.agent}
                    </span>
                    {!isFirst && (
                      <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded border border-slate-700">
                        Step {idx}
                      </span>
                    )}
                    {step.status && (
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                        step.status.toLowerCase() === 'completed' || step.status.toLowerCase() === 'success' || step.status.toLowerCase() === 'active'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                      }`}>
                        {step.status}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1.5 font-mono leading-relaxed">
                    {step.task}
                  </p>
                  {step.result && (
                    <div className="mt-2 p-2.5 bg-slate-800/40 rounded-xl border border-slate-700/50 text-xs text-teal-300 font-sans leading-normal">
                      <span className="text-[9px] uppercase font-bold text-slate-500 block mb-0.5">Result:</span>
                      {step.result}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
