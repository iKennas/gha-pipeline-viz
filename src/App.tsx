import { useState } from 'react';
import { parseWorkflowYaml } from './parser/workflow';
import { DagView } from './components/DagView';

const DEFAULT = `name: Deploy
on:
  push:
    branches: [main]
jobs:
  build:
    runs-on: ubuntu-latest
  test:
    needs: build
    runs-on: ubuntu-latest
  staging:
    needs: test
    runs-on: ubuntu-latest
  prod:
    needs: staging
    runs-on: ubuntu-latest
`;

export default function App() {
  const [yaml, setYaml] = useState(DEFAULT);
  const [error, setError] = useState<string | null>(null);

  let dag = null;
  try {
    dag = parseWorkflowYaml(yaml);
    if (error) setError(null);
  } catch (e) {
    if (!error) setError((e as Error).message);
  }

  return (
    <div className="app">
      <header>
        <h1>GHA Pipeline Viz</h1>
        <p>Paste a GitHub Actions workflow YAML to see the job DAG.</p>
      </header>
      <div className="grid">
        <textarea
          value={yaml}
          onChange={(e) => {
            setYaml(e.target.value);
            setError(null);
          }}
          spellCheck={false}
        />
        <div className="preview">
          {error && <p className="error">{error}</p>}
          {dag && !error && <DagView dag={dag} />}
        </div>
      </div>
    </div>
  );
}
