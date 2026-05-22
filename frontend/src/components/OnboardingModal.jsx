import React, { useState, useEffect } from 'react';
import { Leaf, Target, TrendingDown, ArrowRight, CheckCircle2, Zap, BarChart3, Calendar } from 'lucide-react';

export default function OnboardingModal({ onComplete }) {
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState('next');
  const totalSteps = 3;

  const steps = [
    {
      id: 'welcome',
      title: "Welcome to EcoSync",
      tagline: "Operations Strategic Command",
      icon: <Zap size={32} />,
      content: "EcoSync is a high-performance ecosystem designed to bridge the gap between resource procurement and actual demand.",
      highlights: [
        { icon: <BarChart3 size={16}/>, text: "Real-time Leakage Detection" },
        { icon: <Calendar size={16}/>, text: "Dynamic Cycle Scheduling" },
        { icon: <Leaf size={16}/>, text: "ESG Metric Automation" }
      ]
    },
    {
      id: 'workflow',
      title: "The Synchronization Loop",
      tagline: "Efficiency through precision",
      icon: <Target size={32} />,
      content: "Our three-tier architecture ensures every gram of food is accounted for and every rupee is optimized.",
      highlights: [
        { icon: <CheckCircle2 size={16}/>, text: "Resource Library Registration" },
        { icon: <CheckCircle2 size={16}/>, text: "Operational Cycle Mapping" },
        { icon: <CheckCircle2 size={16}/>, text: "Daily Metric Synchronization" }
      ]
    },
    {
      id: 'impact',
      title: "Predict. Reduce. Sustain.",
      tagline: "Data-driven ecological impact",
      icon: <TrendingDown size={32} />,
      content: "By analyzing the delta between cooked and consumed volumes, EcoSync generates tactical procurement adjustments.",
      highlights: [
        { icon: <Zap size={16}/>, text: "15% Avg. Waste Reduction" },
        { icon: <Zap size={16}/>, text: "AI-Driven Cost Recovery" },
        { icon: <Zap size={16}/>, text: "Verified Carbon Offsets" }
      ]
    }
  ];

  const next = () => {
    if (step < totalSteps) {
      setDirection('next');
      setStep(s => s + 1);
    } else {
      onComplete();
    }
  };

  const current = steps[step - 1];

  return (
    <div className="onboarding-overlay">
      <div className={`onboarding-v2-card ${direction}`}>
        {/* Progress Whip */}
        <div className="onboarding-progress-container">
          <div className="onboarding-progress-bar" style={{ width: `${(step / totalSteps) * 100}%` }} />
        </div>

        <div className="onboarding-v2-content">
          <header className="onboarding-v2-header">
            <div className="onboarding-v2-badge">
              {current.icon}
              <span>{current.tagline}</span>
            </div>
            <h2 className="onboarding-v2-title">{current.title}</h2>
          </header>

          <div className="onboarding-v2-body">
            <p className="onboarding-v2-description">{current.content}</p>
            
            <div className="onboarding-v2-grid">
              {current.highlights.map((h, i) => (
                <div key={i} className="onboarding-v2-item" style={{ animationDelay: `${i * 0.1}s` }}>
                  <div className="onboarding-v2-item-icon">{h.icon}</div>
                  <span>{h.text}</span>
                </div>
              ))}
            </div>
          </div>

          <footer className="onboarding-v2-footer">
            <div className="onboarding-v2-step-info">
              Step 0{step} <span>/ 0{totalSteps}</span>
            </div>
            <button className="btn btn-primary onboarding-v2-btn" onClick={next}>
              {step === totalSteps ? "Enter Command Center" : "Proceed"}
              <ArrowRight size={18} />
            </button>
          </footer>
        </div>
      </div>
    </div>
  );
}
