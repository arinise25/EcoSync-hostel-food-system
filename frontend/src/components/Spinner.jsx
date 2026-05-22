import React from 'react';

export default function Spinner({ text }) {
  return (
    <div className="spinner-wrapper">
      <div className="spinner-ring" />
      {text && <p className="spinner-text">{text}</p>}
    </div>
  );
}