export interface WorkflowJob {
  id: string;
  needs: string[];
  runsOn?: string;
}

export interface WorkflowDag {
  name: string;
  jobs: WorkflowJob[];
  edges: Array<{ from: string; to: string }>;
}

interface RawWorkflow {
  name?: string;
  jobs?: Record<string, { needs?: string | string[]; 'runs-on'?: string }>;
}

function normalizeNeeds(needs: string | string[] | undefined): string[] {
  if (!needs) return [];
  return Array.isArray(needs) ? needs : [needs];
}

import YAML from 'yaml';

export function parseWorkflowYaml(yamlText: string, fileName = 'workflow.yml'): WorkflowDag {
  const doc = YAML.parse(yamlText) as RawWorkflow | null;

  if (!doc || typeof doc !== 'object') {
    throw new Error(`Invalid workflow YAML in ${fileName}`);
  }

  const jobEntries = doc.jobs ?? {};
  const jobs: WorkflowJob[] = Object.entries(jobEntries).map(([id, cfg]) => ({
    id,
    needs: normalizeNeeds(cfg?.needs),
    runsOn: cfg?.['runs-on'],
  }));

  const edges: WorkflowDag['edges'] = [];
  for (const job of jobs) {
    for (const dep of job.needs) {
      edges.push({ from: dep, to: job.id });
    }
  }

  return {
    name: doc.name ?? fileName,
    jobs,
    edges,
  };
}

export function topologicalLayers(dag: WorkflowDag): string[][] {
  const inDegree = new Map<string, number>();
  const adj = new Map<string, string[]>();

  for (const job of dag.jobs) {
    inDegree.set(job.id, 0);
    adj.set(job.id, []);
  }

  for (const { from, to } of dag.edges) {
    if (!inDegree.has(from) || !inDegree.has(to)) continue;
    adj.get(from)!.push(to);
    inDegree.set(to, (inDegree.get(to) ?? 0) + 1);
  }

  const layers: string[][] = [];
  let queue = [...inDegree.entries()].filter(([, d]) => d === 0).map(([id]) => id);

  while (queue.length > 0) {
    layers.push([...queue].sort());
    const next: string[] = [];
    for (const node of queue) {
      for (const child of adj.get(node) ?? []) {
        const deg = (inDegree.get(child) ?? 1) - 1;
        inDegree.set(child, deg);
        if (deg === 0) next.push(child);
      }
    }
    queue = next.sort();
  }

  const scheduled = layers.flat().length;
  if (scheduled < dag.jobs.length) {
    throw new Error('Workflow contains a cycle in job dependencies');
  }

  return layers;
}
