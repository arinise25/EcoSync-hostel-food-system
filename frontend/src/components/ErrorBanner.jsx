import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function ErrorBanner({ message, onRetry }) {
  return (
    <div className="error-banner">
      <AlertTriangle size={20} className="error-icon" />
      <div style={{ flex: 1 }}>
        <p className="error-title">Something went wrong</p>
        <p className="error-msg">{message || 'An unexpected error occurred. Please try again.'}</p>
        {onRetry && (
          <button className="error-retry" onClick={onRetry}>
            Try Again
          </button>
        )}
      </div>
    </div>
  );
}