import './ConfigWarning.css';

interface ConfigWarningProps {
  missingVars: string[];
}

export function ConfigWarning({ missingVars }: ConfigWarningProps) {
  return (
    <div className="config-warning">
      <div className="warning-icon">⚠️</div>
      <div className="warning-content">
        <h3>Configuration Required</h3>
        <p>Please set the following environment variables in your <code>.env</code> file:</p>
        <ul>
          {missingVars.map((v) => (
            <li key={v}><code>{v}</code></li>
          ))}
        </ul>
        <p className="hint">
          After updating the <code>.env</code> file, restart the development server.
        </p>
      </div>
    </div>
  );
}
