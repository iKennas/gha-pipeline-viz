# GHA Pipeline Viz

Paste a GitHub Actions workflow YAML and get an interactive job dependency graph.

The parser is pure TypeScript (no DOM) and covered by Vitest. The React UI layers jobs topologically so parallel work is obvious.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # parser unit tests
npm run build
```

## Example

```yaml
jobs:
  lint:
    runs-on: ubuntu-latest
  test:
    needs: lint
  deploy:
    needs: [test, lint]
```

`lint` runs first, `test` waits on it, `deploy` waits on both.

## License

MIT
