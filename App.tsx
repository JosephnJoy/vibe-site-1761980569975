
import React, { useState, useEffect } from 'react';
import EcosystemMap from './components/EcosystemMap';
import Tooltip from './components/Tooltip';
import { applications, zones, workflows } from './data/ecosystemData';
import type { AppNode, Workflow, TooltipData } from './types';

const App: React.FC = () => {
  const [windowSize, setWindowSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  const [activeWorkflow, setActiveWorkflow] = useState<Workflow | null>(null);
  const [hoveredNode, setHoveredNode] = useState<AppNode | null>(null);
  const [tooltipData, setTooltipData] = useState<TooltipData | null>(null);

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleWorkflow = (workflow: Workflow) => {
    if (activeWorkflow?.id === workflow.id) {
      setActiveWorkflow(null);
    } else {
      setActiveWorkflow(workflow);
    }
  };

  return (
    <div className="relative w-screen h-screen bg-black overflow-hidden text-white">
      <div className="absolute top-0 left-0 w-full h-full">
        <EcosystemMap
          width={windowSize.width}
          height={windowSize.height}
          applications={applications}
          zones={zones}
          activeWorkflow={activeWorkflow}
          onNodeHover={setHoveredNode}
          setTooltipData={setTooltipData}
        />
      </div>
      
      <div className="absolute top-5 left-5 p-4 bg-gray-900 bg-opacity-70 backdrop-blur-sm rounded-lg border border-gray-700 shadow-lg">
        <h1 className="text-xl font-bold mb-1 text-glow">AI Application Ecosystem</h1>
        <p className="text-sm text-gray-400 max-w-sm">
            An interactive map of AI tools, powered by core models and organized by use-case.
        </p>
      </div>

      <div className="absolute bottom-5 left-5 p-4 bg-gray-900 bg-opacity-70 backdrop-blur-sm rounded-lg border border-gray-700 shadow-lg">
        <h2 className="text-lg font-semibold mb-3">Highlight a Workflow</h2>
        <div className="flex flex-col space-y-2">
          {workflows.map(wf => (
            <button
              key={wf.id}
              onClick={() => toggleWorkflow(wf)}
              className={`px-4 py-2 text-sm rounded-md transition-all duration-300 border ${
                activeWorkflow?.id === wf.id
                  ? 'bg-blue-500 border-blue-400 shadow-md shadow-blue-500/50'
                  : 'bg-gray-700 border-gray-600 hover:bg-gray-600'
              }`}
            >
              {wf.name}
            </button>
          ))}
        </div>
      </div>
      
      <Tooltip tooltipData={tooltipData} />
    </div>
  );
};

export default App;
