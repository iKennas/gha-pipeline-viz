import { describe, it, expect } from 'vitest';
import { parseWorkflowYaml, topologicalLayers } from './workflow';

const SAMPLE = `
name: CI
on: [push]
jobs:
  lint:
    runs-on: ubuntu-latest
  test:
    needs: lint
    runs-on: ubuntu-latest
  deploy:
    needs: [test, lint]
    runs-on: ubuntu-latest
`;

describe('parseWorkflowYaml', () => {
  it('extracts jobs and dependency edges', () => {
    const dag = parseWorkflowYaml(SAMPLE);
    expect(dag.jobs.map((j) => j.id).sort()).toEqual(['deploy', 'lint', 'test']);
    expect(dag.edges).toContainEqual({ from: 'lint', to: 'test' });
    expect(dag.edges).toContainEqual({ from: 'test', to: 'deploy' });
    expect(dag.edges).toContainEqual({ from: 'lint', to: 'deploy' });
  });

  it('handles single string needs', () => {
    const yaml = `jobs:\n  a: {}\n  b:\n    needs: a`;
    const dag = parseWorkflowYaml(yaml);
    expect(dag.jobs.find((j) => j.id === 'b')?.needs).toEqual(['a']);
  });

  it('throws on empty yaml', () => {
    expect(() => parseWorkflowYaml('')).toThrow(/Invalid workflow/);
  });
});

describe('topologicalLayers', () => {
  it('groups jobs into parallel layers', () => {
    const dag = parseWorkflowYaml(SAMPLE);
    const layers = topologicalLayers(dag);
    expect(layers[0]).toEqual(['lint']);
    expect(layers[1]).toEqual(['test']);
    expect(layers[2]).toEqual(['deploy']);
  });

  it('detects cycles', () => {
    const yaml = `jobs:\n  a:\n    needs: b\n  b:\n    needs: a`;
    const dag = parseWorkflowYaml(yaml);
    expect(() => topologicalLayers(dag)).toThrow(/cycle/);
  });
});
