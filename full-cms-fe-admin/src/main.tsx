import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { keycloak } from './keycloak';
import './styles.css';

const root = ReactDOM.createRoot(document.getElementById('root')!);

keycloak
  .init({
    onLoad: 'login-required',
    pkceMethod: 'S256',
    checkLoginIframe: false,
  })
  .then((authenticated) => {
    if (!authenticated) {
      keycloak.login();
      return;
    }
    root.render(
      <React.StrictMode>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </React.StrictMode>
    );
  })
  .catch((err) => {
    root.render(
      <div style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
        <h1>Cannot reach Keycloak</h1>
        <p>Make sure Keycloak is running (default: http://localhost:8080) and refresh.</p>
        <pre>{String(err)}</pre>
      </div>
    );
  });
