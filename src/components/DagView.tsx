import { useMemo } from 'react';
import type { WorkflowDag } from '../parser/workflow';
import { topologicalLayers } from '../parser/workflow';

interface Props {
  dag: WorkflowDag;
}

export function DagView({ dag }: Props) {
  const layers = useMemo(() => topologicalLayers(dag), [dag]);

  return (
    <div className="dag">
      <h2>{dag.name}</h2>
      <div className="layers">
        {layers.map((layer, i) => (
          <div key={i} className="layer">
            {layer.map((jobId) => {
              const job = dag.jobs.find((j) => j.id === jobId)!;
              return (
                <div key={jobId} className="node" title={job.runsOn ?? ''}>
                  <strong>{jobId}</strong>
                  {job.runsOn && <span className="runs-on">{job.runsOn}</span>}
                </div>
              );
            })}
            {i < layers.length - 1 && <div className="arrow">↓</div>}
          </div>
        ))}
      </div>
      <details>
        <summary>{dag.edges.length} dependencies</summary>
        <ul>
          {dag.edges.map((e) => (
            <li key={`${e.from}-${e.to}`}>
              {e.from} → {e.to}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
