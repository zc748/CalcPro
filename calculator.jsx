import { useState, useEffect, useRef, useCallback } from "react";
import * as math from "mathjs";

/* ═══════════════════════════════════════════════════════
   GLOBAL CSS INJECTION
   ═══════════════════════════════════════════════════════ */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Syne:wght@700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --dark-bg: #0a0b0e;
    --dark-surface: #111215;
    --dark-surface2: #161820;
    --dark-border: #1e2028;
    --dark-border-hover: #2a2d35;
    --dark-text: #f0f1f3;
    --dark-text-muted: #5a5f6e;
    --dark-text-subtle: #3a3f4a;
    --light-bg: #f3f4f6;
    --light-surface: #ffffff;
    --light-surface2: #f7f8fa;
    --light-border: #e4e6ea;
    --light-border-hover: #d0d3da;
    --light-text: #0f1117;
    --light-text-muted: #6b7280;
    --light-text-subtle: #9ca3af;
  }

  .calcpro-app { font-family: 'Inter', sans-serif; min-height: 100vh; transition: background 0.4s, color 0.4s; }
  .calcpro-app.dark { background: var(--dark-bg); color: var(--dark-text); }
  .calcpro-app.light { background: var(--light-bg); color: var(--light-text); }

  /* ── Header ── */
  .cp-header {
    position: sticky; top: 0; z-index: 200;
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 28px; height: 64px;
    border-bottom: 1px solid;
    backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
  }
  .dark .cp-header { background: rgba(17,18,21,0.82); border-color: var(--dark-border); }
  .light .cp-header { background: rgba(255,255,255,0.88); border-color: var(--light-border); box-shadow: 0 1px 0 rgba(0,0,0,0.06); }

  .cp-logo { display: flex; align-items: center; gap: 10px; cursor: pointer; text-decoration: none; }
  .cp-logo-icon {
    width: 34px; height: 34px; border-radius: 10px;
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    display: flex; align-items: center; justify-content: center;
    font-size: 18px; box-shadow: 0 2px 12px rgba(99,102,241,0.35);
  }
  .cp-logo-text { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 20px; letter-spacing: -0.5px; }
  .dark .cp-logo-text { color: #fff; }
  .light .cp-logo-text { color: #0f1117; }

  .cp-header-right { display: flex; align-items: center; gap: 10px; }

  .cp-btn-nav {
    display: flex; align-items: center; gap: 6px;
    padding: 7px 14px; border-radius: 8px; border: 1px solid; cursor: pointer;
    font-size: 13px; font-weight: 500; font-family: 'Inter', sans-serif;
    transition: all 0.2s;
  }
  .dark .cp-btn-nav { border-color: var(--dark-border); color: var(--dark-text-muted); background: transparent; }
  .dark .cp-btn-nav:hover { border-color: var(--dark-border-hover); background: var(--dark-surface2); color: var(--dark-text); }
  .light .cp-btn-nav { border-color: var(--light-border); color: var(--light-text-muted); background: transparent; }
  .light .cp-btn-nav:hover { border-color: var(--light-border-hover); background: var(--light-surface2); color: var(--light-text); }

  .cp-theme-toggle {
    width: 56px; height: 30px; border-radius: 15px; border: 1px solid; cursor: pointer;
    position: relative; transition: background 0.3s, border-color 0.3s;
  }
  .dark .cp-theme-toggle { background: var(--dark-surface2); border-color: var(--dark-border); }
  .light .cp-theme-toggle { background: var(--light-surface2); border-color: var(--light-border); }
  .cp-theme-toggle .knob {
    position: absolute; top: 3px; width: 22px; height: 22px; border-radius: 50%;
    transition: left 0.3s cubic-bezier(.4,0,.2,1), background 0.3s;
    display: flex; align-items: center; justify-content: center; font-size: 13px;
  }
  .dark .cp-theme-toggle .knob { left: 3px; background: #2a2d35; }
  .light .cp-theme-toggle .knob { left: 31px; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.15); }

  /* ── Dashboard ── */
  .cp-dashboard { max-width: 1080px; margin: 0 auto; padding: 48px 24px 80px; }
  .cp-hero { text-align: center; margin-bottom: 56px; }
  .cp-hero-badge {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 5px 14px; border-radius: 20px; font-size: 12px; font-weight: 600;
    letter-spacing: 0.8px; text-transform: uppercase; margin-bottom: 20px;
  }
  .dark .cp-hero-badge { background: rgba(99,102,241,0.12); color: #818cf8; border: 1px solid rgba(99,102,241,0.2); }
  .light .cp-hero-badge { background: rgba(99,102,241,0.08); color: #6366f1; border: 1px solid rgba(99,102,241,0.15); }
  .cp-hero-badge .dot { width: 6px; height: 6px; border-radius: 50%; background: #6366f1; animation: pulse-dot 2s infinite; }
  @keyframes pulse-dot { 0%,100% { opacity:1; } 50% { opacity:0.4; } }

  .cp-hero h1 { font-family: 'Syne', sans-serif; font-weight: 800; font-size: clamp(30px, 5vw, 44px); letter-spacing: -1.5px; line-height: 1.1; }
  .dark .cp-hero h1 { color: #fff; }
  .light .cp-hero h1 { color: #0f1117; }
  .cp-hero h1 .grad { background: linear-gradient(135deg, #6366f1 0%, #a78bfa 50%, #c4b5fd 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
  .cp-hero p { margin-top: 14px; font-size: 15px; max-width: 480px; margin-left: auto; margin-right: auto; line-height: 1.6; }
  .dark .cp-hero p { color: var(--dark-text-muted); }
  .light .cp-hero p { color: var(--light-text-muted); }

  .cp-card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 14px; }

  .cp-card {
    position: relative; overflow: hidden; cursor: pointer;
    border-radius: 16px; padding: 24px 22px 20px; border: 1px solid;
    transition: transform 0.25s cubic-bezier(.4,0,.2,1), box-shadow 0.25s, border-color 0.25s;
    animation: card-rise 0.5s cubic-bezier(.4,0,.2,1) both;
  }
  @keyframes card-rise { from { opacity:0; transform: translateY(18px); } to { opacity:1; transform: translateY(0); } }
  .cp-card:nth-child(1){animation-delay:0s} .cp-card:nth-child(2){animation-delay:.04s}
  .cp-card:nth-child(3){animation-delay:.08s} .cp-card:nth-child(4){animation-delay:.12s}
  .cp-card:nth-child(5){animation-delay:.16s} .cp-card:nth-child(6){animation-delay:.2s}
  .cp-card:nth-child(7){animation-delay:.24s} .cp-card:nth-child(8){animation-delay:.28s}
  .cp-card:nth-child(9){animation-delay:.32s} .cp-card:nth-child(10){animation-delay:.36s}

  .dark .cp-card { background: var(--dark-surface); border-color: var(--dark-border); }
  .dark .cp-card:hover { border-color: var(--dark-border-hover); transform: translateY(-2px); box-shadow: 0 8px 32px rgba(0,0,0,0.25); }
  .light .cp-card { background: var(--light-surface); border-color: var(--light-border); }
  .light .cp-card:hover { border-color: var(--light-border-hover); transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.08); }

  .cp-card .card-glow {
    position: absolute; top: -40px; right: -40px;
    width: 120px; height: 120px; border-radius: 50%; opacity: 0.12;
    transition: opacity 0.3s;
  }
  .cp-card:hover .card-glow { opacity: 0.22; }

  .cp-card-icon {
    width: 44px; height: 44px; border-radius: 12px;
    display: flex; align-items: center; justify-content: center;
    font-size: 20px; margin-bottom: 16px; position: relative; z-index:1;
  }
  .cp-card-title { font-weight: 600; font-size: 15px; letter-spacing: -0.2px; position: relative; z-index:1; }
  .dark .cp-card-title { color: #fff; }
  .light .cp-card-title { color: #0f1117; }
  .cp-card-desc { font-size: 13px; margin-top: 5px; line-height: 1.45; position: relative; z-index:1; }
  .dark .cp-card-desc { color: var(--dark-text-muted); }
  .light .cp-card-desc { color: var(--light-text-muted); }
  .cp-card-arrow {
    position: absolute; bottom: 20px; right: 22px; width: 28px; height: 28px;
    border-radius: 50%; display: flex; align-items: center; justify-content: center;
    font-size: 14px; transition: transform 0.2s, background 0.2s; z-index:1;
  }
  .dark .cp-card-arrow { background: var(--dark-surface2); color: var(--dark-text-muted); }
  .dark .cp-card:hover .cp-card-arrow { transform: translateX(3px); }
  .light .cp-card-arrow { background: var(--light-surface2); color: var(--light-text-muted); }
  .light .cp-card:hover .cp-card-arrow { transform: translateX(3px); }

  /* ── Calc Page Layout ── */
  .cp-calc-page { max-width: 780px; margin: 0 auto; padding: 36px 24px 80px; animation: fade-in 0.35s ease; }
  @keyframes fade-in { from { opacity:0; transform: translateY(8px); } to { opacity:1; transform: translateY(0); } }

  .cp-calc-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 28px; flex-wrap: wrap; gap: 12px; }
  .cp-calc-header-left { display: flex; align-items: center; gap: 14px; }
  .cp-calc-header-icon {
    width: 48px; height: 48px; border-radius: 14px;
    display: flex; align-items: center; justify-content: center; font-size: 22px;
  }
  .cp-calc-header h2 { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 22px; letter-spacing: -0.8px; }
  .dark .cp-calc-header h2 { color: #fff; }
  .light .cp-calc-header h2 { color: #0f1117; }
  .cp-calc-header-btns { display: flex; gap: 8px; }

  .cp-btn-ghost {
    display: flex; align-items: center; gap: 6px;
    padding: 7px 13px; border-radius: 8px; border: 1px solid; cursor: pointer;
    font-size: 12.5px; font-weight: 500; font-family: 'Inter', sans-serif;
    background: transparent; transition: all 0.18s;
  }
  .dark .cp-btn-ghost { border-color: var(--dark-border); color: var(--dark-text-muted); }
  .dark .cp-btn-ghost:hover { border-color: var(--dark-border-hover); background: var(--dark-surface2); color: var(--dark-text); }
  .light .cp-btn-ghost { border-color: var(--light-border); color: var(--light-text-muted); }
  .light .cp-btn-ghost:hover { border-color: var(--light-border-hover); background: var(--light-surface2); color: var(--light-text); }

  /* ── Mode Pills ── */
  .cp-pills { display: flex; gap: 4px; margin-bottom: 18px; padding: 3px; border-radius: 10px; width: fit-content; flex-wrap: wrap; }
  .dark .cp-pills { background: var(--dark-surface); border: 1px solid var(--dark-border); }
  .light .cp-pills { background: var(--light-surface2); border: 1px solid var(--light-border); }
  .cp-pill {
    padding: 6px 16px; border-radius: 8px; cursor: pointer;
    font-size: 13px; font-weight: 500; border: none; font-family: 'Inter',sans-serif;
    transition: all 0.2s; background: transparent;
  }
  .dark .cp-pill { color: var(--dark-text-muted); }
  .dark .cp-pill.active { background: #fff; color: #0f1117; box-shadow: 0 1px 3px rgba(0,0,0,0.35); }
  .light .cp-pill { color: var(--light-text-muted); }
  .light .cp-pill.active { background: #fff; color: #0f1117; box-shadow: 0 1px 3px rgba(0,0,0,0.12); border: 1px solid var(--light-border); }

  /* ── Input Display ── */
  .cp-input-wrap { position: relative; }
  .cp-input {
    width: 100%; padding: 15px 18px; border-radius: 12px; border: 1.5px solid;
    font-family: 'JetBrains Mono', monospace; font-size: 17px; font-weight: 500;
    outline: none; transition: border-color 0.2s, box-shadow 0.2s;
  }
  .dark .cp-input { background: var(--dark-surface); color: #fff; border-color: var(--dark-border); }
  .dark .cp-input:focus { border-color: #6366f1; box-shadow: 0 0 0 3px rgba(99,102,241,0.15); }
  .dark .cp-input::placeholder { color: var(--dark-text-subtle); }
  .light .cp-input { background: #fff; color: #0f1117; border-color: var(--light-border); }
  .light .cp-input:focus { border-color: #6366f1; box-shadow: 0 0 0 3px rgba(99,102,241,0.12); }
  .light .cp-input::placeholder { color: var(--light-text-subtle); }

  /* ── Keyboard ── */
  .cp-kb-toggle {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 5px 12px; border-radius: 7px; border: 1px solid; cursor: pointer;
    font-size: 12px; font-weight: 600; font-family: 'Inter',sans-serif;
    margin-top: 10px; background: transparent; transition: all 0.18s;
  }
  .dark .cp-kb-toggle { border-color: var(--dark-border); color: var(--dark-text-muted); }
  .dark .cp-kb-toggle:hover { border-color: var(--dark-border-hover); color: var(--dark-text); background: var(--dark-surface2); }
  .light .cp-kb-toggle { border-color: var(--light-border); color: var(--light-text-muted); }
  .light .cp-kb-toggle:hover { border-color: var(--light-border-hover); color: var(--light-text); background: var(--light-surface2); }

  .cp-keyboard {
    margin-top: 10px; padding: 14px; border-radius: 14px; border: 1px solid;
    display: flex; flex-direction: column; gap: 6px;
  }
  .dark .cp-keyboard { background: var(--dark-surface); border-color: var(--dark-border); }
  .light .cp-keyboard { background: var(--light-surface2); border-color: var(--light-border); }
  .cp-kb-row { display: flex; gap: 5px; flex-wrap: wrap; }

  .cp-key {
    min-width: 48px; height: 42px; border-radius: 9px; border: 1px solid;
    cursor: pointer; font-size: 14px; font-weight: 500; font-family: 'JetBrains Mono', monospace;
    display: flex; align-items: center; justify-content: center;
    transition: all 0.12s; user-select: none;
  }
  .dark .cp-key { background: var(--dark-surface2); border-color: var(--dark-border); color: var(--dark-text); }
  .dark .cp-key:hover { background: #222428; border-color: var(--dark-border-hover); }
  .dark .cp-key:active { transform: scale(0.92); }
  .light .cp-key { background: #fff; border-color: var(--light-border); color: #0f1117; }
  .light .cp-key:hover { background: #f0f1f3; border-color: var(--light-border-hover); }
  .light .cp-key:active { transform: scale(0.92); }
  .cp-key.key-eq { background: linear-gradient(135deg, #6366f1, #8b5cf6) !important; color: #fff !important; border-color: transparent !important; font-weight: 700; box-shadow: 0 2px 10px rgba(99,102,241,0.3); }
  .cp-key.key-eq:hover { box-shadow: 0 3px 14px rgba(99,102,241,0.45); }
  .cp-key.key-del { font-size: 16px; }
  .dark .cp-key.key-del { background: #1f2128; color: #f87171; }
  .light .cp-key.key-del { background: #fef2f2; color: #ef4444; }

  /* ── Action buttons ── */
  .cp-actions { display: flex; gap: 10px; margin-top: 16px; }
  .cp-btn-primary {
    flex: 1; padding: 13px; border-radius: 11px; border: none; cursor: pointer;
    font-size: 15px; font-weight: 700; font-family: 'Inter', sans-serif;
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    color: #fff; box-shadow: 0 2px 12px rgba(99,102,241,0.35);
    transition: box-shadow 0.2s, transform 0.1s;
  }
  .cp-btn-primary:hover { box-shadow: 0 4px 18px rgba(99,102,241,0.45); }
  .cp-btn-primary:active { transform: scale(0.97); }
  .cp-btn-secondary {
    padding: 13px 20px; border-radius: 11px; border: 1px solid; cursor: pointer;
    font-size: 14px; font-weight: 500; font-family: 'Inter', sans-serif;
    background: transparent; transition: all 0.18s;
  }
  .dark .cp-btn-secondary { border-color: var(--dark-border); color: var(--dark-text-muted); }
  .dark .cp-btn-secondary:hover { background: var(--dark-surface2); color: var(--dark-text); border-color: var(--dark-border-hover); }
  .light .cp-btn-secondary { border-color: var(--light-border); color: var(--light-text-muted); }
  .light .cp-btn-secondary:hover { background: var(--light-surface2); color: var(--light-text); }

  /* ── Result Box ── */
  .cp-result {
    margin-top: 20px; border-radius: 14px; border: 1px solid; overflow: hidden;
    animation: result-pop 0.3s cubic-bezier(.4,0,.2,1);
  }
  @keyframes result-pop { from { opacity:0; transform: translateY(6px); } to { opacity:1; transform: translateY(0); } }
  .dark .cp-result { background: var(--dark-surface); border-color: var(--dark-border); }
  .light .cp-result { background: var(--light-surface); border-color: var(--light-border); }

  .cp-result-header { padding: 18px 20px 12px; }
  .cp-result-label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; }
  .dark .cp-result-label { color: var(--dark-text-subtle); }
  .light .cp-result-label { color: var(--light-text-subtle); }
  .cp-result-value { font-family: 'JetBrains Mono', monospace; font-size: 26px; font-weight: 600; margin-top: 4px; word-break: break-all; white-space: pre-wrap; }
  .dark .cp-result-value { color: #fff; }
  .light .cp-result-value { color: #0f1117; }

  .cp-steps-toggle {
    display: inline-flex; align-items: center; gap: 6px; margin-top: 10px;
    padding: 5px 0; border: none; background: transparent; cursor: pointer;
    font-size: 12.5px; font-weight: 600; font-family: 'Inter', sans-serif;
    transition: color 0.18s;
  }
  .dark .cp-steps-toggle { color: #6366f1; }
  .light .cp-steps-toggle { color: #6366f1; }
  .cp-steps-toggle:hover { opacity: 0.75; }
  .cp-steps-toggle .chevron { transition: transform 0.2s; display: inline-block; }
  .cp-steps-toggle.open .chevron { transform: rotate(180deg); }

  .cp-steps-list { padding: 0 20px 18px; display: flex; flex-direction: column; gap: 6px; }
  .cp-step {
    display: flex; gap: 11px; align-items: flex-start;
  }
  .cp-step-num {
    min-width: 22px; height: 22px; border-radius: 6px;
    display: flex; align-items: center; justify-content: center;
    font-size: 11px; font-weight: 700; flex-shrink: 0; margin-top: 2px;
    background: linear-gradient(135deg, #6366f1, #8b5cf6); color: #fff;
  }
  .cp-step-body {
    flex: 1; padding: 8px 12px; border-radius: 8px; border: 1px solid;
  }
  .dark .cp-step-body { background: var(--dark-surface2); border-color: var(--dark-border); }
  .light .cp-step-body { background: var(--light-surface2); border-color: var(--light-border); }
  .cp-step-label { font-size: 11px; }
  .dark .cp-step-label { color: var(--dark-text-subtle); }
  .light .cp-step-label { color: var(--light-text-subtle); }
  .cp-step-expr { font-family: 'JetBrains Mono', monospace; font-size: 13px; font-weight: 500; margin-top: 1px; }
  .dark .cp-step-expr { color: var(--dark-text); }
  .light .cp-step-expr { color: #0f1117; }

  /* ── Modal ── */
  .cp-modal-overlay {
    position: fixed; inset: 0; z-index: 500;
    display: flex; align-items: center; justify-content: center; padding: 20px;
    background: rgba(0,0,0,0.5); backdrop-filter: blur(4px);
    animation: overlay-in 0.18s ease;
  }
  @keyframes overlay-in { from { opacity:0; } to { opacity:1; } }
  .cp-modal {
    width: 100%; max-width: 520px; max-height: 78vh; overflow-y: auto;
    border-radius: 18px; border: 1px solid; padding: 26px;
    animation: modal-up 0.25s cubic-bezier(.4,0,.2,1);
  }
  @keyframes modal-up { from { opacity:0; transform: translateY(20px) scale(0.97); } to { opacity:1; transform: translateY(0) scale(1); } }
  .dark .cp-modal { background: var(--dark-surface); border-color: var(--dark-border); box-shadow: 0 24px 64px rgba(0,0,0,0.45); }
  .light .cp-modal { background: #fff; border-color: var(--light-border); box-shadow: 0 24px 48px rgba(0,0,0,0.12); }
  .cp-modal-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
  .cp-modal-head h3 { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 17px; letter-spacing: -0.4px; }
  .dark .cp-modal-head h3 { color: #fff; }
  .light .cp-modal-head h3 { color: #0f1117; }
  .cp-modal-close { width: 30px; height: 30px; border-radius: 8px; border: 1px solid; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 16px; background: transparent; transition: all 0.15s; }
  .dark .cp-modal-close { border-color: var(--dark-border); color: var(--dark-text-muted); }
  .dark .cp-modal-close:hover { background: var(--dark-surface2); color: var(--dark-text); }
  .light .cp-modal-close { border-color: var(--light-border); color: var(--light-text-muted); }
  .light .cp-modal-close:hover { background: var(--light-surface2); color: var(--light-text); }

  /* ── Shortcut Items ── */
  .cp-shortcut {
    display: flex; gap: 14px; align-items: flex-start;
    padding: 9px 12px; border-radius: 9px; border: 1px solid;
  }
  .dark .cp-shortcut { background: var(--dark-surface2); border-color: var(--dark-border); }
  .light .cp-shortcut { background: var(--light-surface2); border-color: var(--light-border); }
  .cp-shortcut code {
    font-family: 'JetBrains Mono', monospace; font-size: 12.5px; font-weight: 600;
    padding: 3px 9px; border-radius: 5px; white-space: nowrap;
    background: linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.12));
    color: #818cf8; border: 1px solid rgba(99,102,241,0.2);
  }
  .cp-shortcut span { font-size: 13px; padding-top: 2px; }
  .dark .cp-shortcut span { color: var(--dark-text-muted); }
  .light .cp-shortcut span { color: var(--light-text-muted); }

  /* ── Glossary Items ── */
  .cp-gloss-item {
    padding: 11px 14px; border-radius: 10px; border-left: 3px solid #6366f1; border-top: 1px solid; border-right: 1px solid; border-bottom: 1px solid;
  }
  .dark .cp-gloss-item { background: var(--dark-surface2); border-top-color: var(--dark-border); border-right-color: var(--dark-border); border-bottom-color: var(--dark-border); }
  .light .cp-gloss-item { background: var(--light-surface2); border-top-color: var(--light-border); border-right-color: var(--light-border); border-bottom-color: var(--light-border); }
  .cp-gloss-fn { font-size: 13.5px; font-weight: 600; color: #818cf8; }
  .cp-gloss-def { font-size: 13px; margin-top: 3px; line-height: 1.45; }
  .dark .cp-gloss-def { color: var(--dark-text-muted); }
  .light .cp-gloss-def { color: var(--light-text-muted); }

  /* ── Sub-inputs (bounds, physics fields etc) ── */
  .cp-sub-label { font-size: 11.5px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 5px; display: block; }
  .dark .cp-sub-label { color: var(--dark-text-subtle); }
  .light .cp-sub-label { color: var(--light-text-subtle); }
  .cp-sub-input {
    width: 100%; padding: 10px 13px; border-radius: 10px; border: 1.5px solid;
    font-family: 'JetBrains Mono', monospace; font-size: 15px; outline: none; transition: border-color 0.2s, box-shadow 0.2s;
  }
  .dark .cp-sub-input { background: var(--dark-surface); color: #fff; border-color: var(--dark-border); }
  .dark .cp-sub-input:focus { border-color: #6366f1; box-shadow: 0 0 0 3px rgba(99,102,241,0.15); }
  .light .cp-sub-input { background: #fff; color: #0f1117; border-color: var(--light-border); }
  .light .cp-sub-input:focus { border-color: #6366f1; box-shadow: 0 0 0 3px rgba(99,102,241,0.12); }

  .cp-sub-row { display: flex; gap: 10px; align-items: flex-end; flex-wrap: wrap; margin-top: 12px; }
  .cp-sub-row .cp-sub-field { flex: 1 1 120px; min-width: 100px; }

  .cp-arrow-sep { font-size: 20px; font-weight: 700; color: #6366f1; padding-bottom: 6px; flex-shrink:0; }

  /* ── Select ── */
  .cp-select {
    width: 100%; padding: 10px 13px; border-radius: 10px; border: 1.5px solid;
    font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 500; outline: none;
    cursor: pointer; transition: border-color 0.2s;
    -webkit-appearance: none; appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg width='12' height='8' viewBox='0 0 12 8' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%236366f1' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
    background-repeat: no-repeat; background-position: right 12px center;
    padding-right: 36px;
  }
  .dark .cp-select { background-color: var(--dark-surface); color: var(--dark-text); border-color: var(--dark-border); }
  .dark .cp-select:focus { border-color: #6366f1; }
  .light .cp-select { background-color: #fff; color: #0f1117; border-color: var(--light-border); }
  .light .cp-select:focus { border-color: #6366f1; }

  /* ── Matrix Grid ── */
  .cp-matrix-wrap { display: inline-block; }
  .cp-matrix-label { font-size: 11.5px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 8px; }
  .dark .cp-matrix-label { color: var(--dark-text-subtle); }
  .light .cp-matrix-label { color: var(--light-text-subtle); }
  .cp-matrix {
    display: inline-grid; gap: 5px; padding: 12px; border-radius: 12px; border: 1.5px solid;
  }
  .dark .cp-matrix { background: var(--dark-surface); border-color: var(--dark-border); }
  .light .cp-matrix { background: var(--light-surface2); border-color: var(--light-border); }
  .cp-matrix input {
    width: 52px; height: 44px; text-align: center; border-radius: 8px; border: 1px solid;
    font-family: 'JetBrains Mono', monospace; font-size: 15px; font-weight: 600; outline: none;
    transition: border-color 0.2s;
  }
  .dark .cp-matrix input { background: var(--dark-surface2); color: #fff; border-color: var(--dark-border); }
  .dark .cp-matrix input:focus { border-color: #6366f1; }
  .light .cp-matrix input { background: #fff; color: #0f1117; border-color: var(--light-border); }
  .light .cp-matrix input:focus { border-color: #6366f1; }

  /* ── Size Selector ── */
  .cp-size-row { display: flex; align-items: center; gap: 8px; margin-bottom: 18px; flex-wrap: wrap; }
  .cp-size-label { font-size: 13px; font-weight: 500; }
  .dark .cp-size-label { color: var(--dark-text-muted); }
  .light .cp-size-label { color: var(--light-text-muted); }
  .cp-size-btn {
    width: 38px; height: 38px; border-radius: 9px; border: 1.5px solid; cursor: pointer;
    font-size: 13.5px; font-weight: 600; font-family: 'Inter',sans-serif;
    display: flex; align-items: center; justify-content: center; transition: all 0.18s;
    background: transparent;
  }
  .dark .cp-size-btn { border-color: var(--dark-border); color: var(--dark-text-muted); }
  .dark .cp-size-btn.active { border-color: #6366f1; background: rgba(99,102,241,0.12); color: #818cf8; }
  .dark .cp-size-btn:hover:not(.active) { border-color: var(--dark-border-hover); color: var(--dark-text); }
  .light .cp-size-btn { border-color: var(--light-border); color: var(--light-text-muted); }
  .light .cp-size-btn.active { border-color: #6366f1; background: rgba(99,102,241,0.1); color: #6366f1; }
  .light .cp-size-btn:hover:not(.active) { border-color: var(--light-border-hover); color: var(--light-text); }

  /* ── Trig Quick Ref ── */
  .cp-quickref {
    margin-top: 20px; padding: 16px; border-radius: 12px; border: 1px solid;
  }
  .dark .cp-quickref { background: var(--dark-surface); border-color: var(--dark-border); }
  .light .cp-quickref { background: var(--light-surface); border-color: var(--light-border); }
  .cp-quickref-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px; }
  .dark .cp-quickref-title { color: var(--dark-text-subtle); }
  .light .cp-quickref-title { color: var(--light-text-subtle); }
  .cp-quickref-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(90px, 1fr)); gap: 6px; }
  .cp-qr-cell {
    text-align: center; padding: 7px 6px; border-radius: 8px; border: 1px solid;
  }
  .dark .cp-qr-cell { background: var(--dark-surface2); border-color: var(--dark-border); }
  .light .cp-qr-cell { background: var(--light-surface2); border-color: var(--light-border); }
  .cp-qr-fn { font-size: 11px; color: #818cf8; font-weight: 600; }
  .cp-qr-val { font-size: 13.5px; font-weight: 700; margin-top: 1px; }
  .dark .cp-qr-val { color: var(--dark-text); }
  .light .cp-qr-val { color: #0f1117; }

  /* ── Physics Formula Card ── */
  .cp-formula-card {
    padding: 14px 16px; border-radius: 12px; border: 1px solid; margin-bottom: 18px;
  }
  .dark .cp-formula-card { background: var(--dark-surface); border-color: rgba(99,102,241,0.25); }
  .light .cp-formula-card { background: rgba(99,102,241,0.04); border-color: rgba(99,102,241,0.2); }
  .cp-formula-card h4 { font-size: 15px; font-weight: 700; color: #818cf8; font-family: 'JetBrains Mono', monospace; }
  .cp-formula-card p { font-size: 12.5px; margin-top: 3px; }
  .dark .cp-formula-card p { color: var(--dark-text-muted); }
  .light .cp-formula-card p { color: var(--light-text-muted); }

  /* ── Graphing ── */
  .cp-graph-fn-row { display: flex; gap: 8px; align-items: center; margin-bottom: 8px; }
  .cp-graph-color { width: 16px; height: 16px; border-radius: 5px; flex-shrink: 0; }
  .cp-graph-label { font-size: 13px; font-weight: 600; min-width: 22px; }
  .dark .cp-graph-label { color: var(--dark-text-muted); }
  .light .cp-graph-label { color: var(--light-text-muted); }
  .cp-graph-input {
    flex: 1; padding: 9px 13px; border-radius: 10px; border: 1.5px solid;
    font-family: 'JetBrains Mono', monospace; font-size: 14px; outline: none; transition: border-color 0.2s;
  }
  .dark .cp-graph-input { background: var(--dark-surface); color: #fff; border-color: var(--dark-border); }
  .dark .cp-graph-input:focus { border-color: #6366f1; }
  .light .cp-graph-input { background: #fff; color: #0f1117; border-color: var(--light-border); }
  .light .cp-graph-input:focus { border-color: #6366f1; }
  .cp-graph-remove { width: 28px; height: 28px; border-radius: 6px; border: none; cursor: pointer; font-size: 16px; display: flex; align-items: center; justify-content: center; background: transparent; transition: background 0.15s; }
  .dark .cp-graph-remove { color: #f87171; }
  .dark .cp-graph-remove:hover { background: rgba(248,113,113,0.1); }
  .light .cp-graph-remove { color: #ef4444; }
  .light .cp-graph-remove:hover { background: rgba(239,68,68,0.08); }
  .cp-graph-add {
    border: 1.5px dashed; border-radius: 10px; padding: 8px; cursor: pointer;
    font-size: 13px; font-weight: 500; text-align: center; transition: all 0.18s; background: transparent;
    font-family: 'Inter',sans-serif;
  }
  .dark .cp-graph-add { border-color: var(--dark-border); color: var(--dark-text-muted); }
  .dark .cp-graph-add:hover { border-color: var(--dark-border-hover); color: var(--dark-text); background: var(--dark-surface2); }
  .light .cp-graph-add { border-color: var(--light-border); color: var(--light-text-muted); }
  .light .cp-graph-add:hover { border-color: var(--light-border-hover); background: var(--light-surface2); }
  .cp-canvas-wrap { margin-top: 16px; border-radius: 12px; border: 1px solid; overflow: hidden; }
  .dark .cp-canvas-wrap { border-color: var(--dark-border); }
  .light .cp-canvas-wrap { border-color: var(--light-border); }
  .cp-canvas-wrap canvas { display: block; width: 100%; height: auto; }
  .cp-graph-hint { margin-top: 10px; font-size: 12px; line-height: 1.5; }
  .dark .cp-graph-hint { color: var(--dark-text-subtle); }
  .light .cp-graph-hint { color: var(--light-text-subtle); }
  .cp-graph-hint code { background: rgba(99,102,241,0.12); color: #818cf8; padding: 1px 6px; border-radius: 4px; font-size: 11.5px; }

  /* ── Finance mode pills colored ── */
  .cp-fin-pills { display: flex; gap: 4px; margin-bottom: 18px; padding: 3px; border-radius: 10px; width: fit-content; flex-wrap: wrap; }
  .dark .cp-fin-pills { background: var(--dark-surface); border: 1px solid var(--dark-border); }
  .light .cp-fin-pills { background: var(--light-surface2); border: 1px solid var(--light-border); }

  /* ── Responsive ── */
  @media (max-width: 600px) {
    .cp-header { padding: 0 16px; height: 58px; }
    .cp-dashboard { padding: 32px 16px 60px; }
    .cp-calc-page { padding: 24px 14px 60px; }
    .cp-hero { margin-bottom: 36px; }
    .cp-card-grid { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
    .cp-card { padding: 18px 16px 16px; }
    .cp-key { min-width: 40px; height: 38px; font-size: 13px; }
    .cp-input { font-size: 15px; padding: 12px 14px; }
    .cp-result-value { font-size: 22px; }
  }
`;

/* ═══════════════════════════════════════════════════════
   DATA CONSTANTS (kept from original)
   ═══════════════════════════════════════════════════════ */
const CATEGORIES = [
  { id: "scientific", label: "Scientific", icon: "🔢", desc: "Roots, logs, trig & more", color: "#6c63ff" },
  { id: "statistics", label: "Statistics", icon: "📊", desc: "Mean, variance, distributions", color: "#00d4aa" },
  { id: "calculus", label: "Calculus", icon: "∫", desc: "Derivatives, integrals, limits", color: "#ff6b6b" },
  { id: "algebra", label: "Algebra", icon: "🔤", desc: "Equations, factoring, inequalities", color: "#f39c12" },
  { id: "graphing", label: "Graphing", icon: "📈", desc: "Plot functions & curves", color: "#9b59b6" },
  { id: "linearalgebra", label: "Linear Algebra", icon: "🧮", desc: "Matrices, determinants, inverse", color: "#e67e22" },
  { id: "trigonometry", label: "Trigonometry", icon: "△", desc: "Sin, cos, tan & identities", color: "#1abc9c" },
  { id: "physics", label: "Chemistry/Physics", icon: "⚗️", desc: "Formulas & unit conversions", color: "#e74c3c" },
  { id: "finance", label: "Finance", icon: "💰", desc: "Interest, loans, mortgage", color: "#27ae60" },
  { id: "conversions", label: "Conversions", icon: "📏", desc: "Length, mass, temp & more", color: "#3498db" },
];

// ─────────────────────────────────────────────
// GLOSSARIES
// ─────────────────────────────────────────────
const GLOSSARIES = {
  scientific: [
    { fn: "Square Root (√x)", def: "The number that, when multiplied by itself, gives you x. E.g. √9 = 3 because 3×3=9." },
    { fn: "Cube Root (∛x)", def: "The number that, when multiplied by itself 3 times, gives x. E.g. ∛27 = 3." },
    { fn: "nth Root (x^(1/n))", def: "Generalization of square/cube root. The number that raised to the nth power gives x." },
    { fn: "Power (x^y)", def: "Multiply x by itself y times. E.g. 2^3 = 2×2×2 = 8." },
    { fn: "Factorial (n!)", def: "Multiply all positive integers up to n. E.g. 5! = 5×4×3×2×1 = 120." },
    { fn: "Absolute Value (|x|)", def: "The distance of x from zero, always positive. E.g. |-5| = 5." },
    { fn: "Modulo (x % y)", def: "The remainder after dividing x by y. E.g. 10 % 3 = 1." },
    { fn: "Log₁₀(x)", def: "Asks: '10 to what power equals x?' E.g. log(100) = 2 because 10² = 100." },
    { fn: "Ln(x)", def: "Natural log. Asks: 'e to what power equals x?' Used a lot in science and math." },
    { fn: "π (Pi)", def: "The ratio of a circle's circumference to its diameter ≈ 3.14159." },
    { fn: "e (Euler's Number)", def: "A math constant ≈ 2.71828. Shows up in growth, decay, and probability." },
  ],
  statistics: [
    { fn: "Mean", def: "The average. Add all values and divide by how many there are." },
    { fn: "Median", def: "The middle value when numbers are sorted. If even count, average the two middle ones." },
    { fn: "Mode", def: "The value that appears most often in a set of numbers." },
    { fn: "Range", def: "The difference between the largest and smallest values." },
    { fn: "Variance", def: "Measures how spread out the data is from the mean. Higher = more spread." },
    { fn: "Std Deviation", def: "The square root of variance. Tells you the average distance from the mean." },
    { fn: "Combinations (nCr)", def: "How many ways to choose r items from n items when order doesn't matter." },
    { fn: "Permutations (nPr)", def: "How many ways to arrange r items from n items when order matters." },
    { fn: "Z-Score", def: "How many standard deviations a value is from the mean. 0 = at the mean." },
    { fn: "Normal Distribution", def: "The classic bell curve. Most real-world data falls somewhere in this pattern." },
    { fn: "Binomial Prob.", def: "Probability of getting exactly k successes in n trials (like flipping coins)." },
  ],
  calculus: [
    { fn: "Derivative", def: "Shows how fast something is changing at any given point. The slope of a curve." },
    { fn: "Integral", def: "The opposite of a derivative. Finds the total area under a curve." },
    { fn: "Definite Integral", def: "Finds the exact area under a curve between two points (a and b)." },
    { fn: "Indefinite Integral", def: "Finds all possible functions whose derivative is the given function. Has a +C." },
    { fn: "Limit", def: "The value a function approaches as x gets closer to a specific number." },
    { fn: "Chain Rule", def: "A method to find the derivative of a function inside another function." },
    { fn: "Product Rule", def: "A method to find the derivative of two functions multiplied together." },
    { fn: "Quotient Rule", def: "A method to find the derivative of one function divided by another." },
  ],
  algebra: [
    { fn: "Solve Equation", def: "Find the value of x that makes the equation true." },
    { fn: "Quadratic Formula", def: "Solves ax²+bx+c=0 using x = (-b ± √(b²-4ac)) / 2a." },
    { fn: "Factoring", def: "Breaking a polynomial into simpler parts multiplied together." },
    { fn: "Simplify", def: "Reduce an expression to its simplest form by combining like terms." },
    { fn: "Inequality", def: "Like an equation but uses <, >, ≤, or ≥ instead of =. Finds a range of values." },
  ],
  graphing: [
    { fn: "Function Plot", def: "Draws the shape of a math equation on an x-y grid." },
    { fn: "Slope", def: "How steep a line is. Rise over run. Positive = goes up, negative = goes down." },
    { fn: "Y-Intercept", def: "The point where a graph crosses the vertical (y) axis." },
    { fn: "Vertex", def: "The highest or lowest point on a parabola (U-shaped curve)." },
    { fn: "Asymptote", def: "A line that a curve approaches but never actually touches." },
  ],
  linearalgebra: [
    { fn: "Matrix", def: "A grid of numbers arranged in rows and columns. Used to organize and transform data." },
    { fn: "Determinant", def: "A single number from a square matrix. Tells you if the matrix can be inverted." },
    { fn: "Transpose", def: "Flip a matrix by swapping rows and columns. Rows become columns." },
    { fn: "Inverse", def: "A matrix that, when multiplied by the original, gives the identity matrix." },
    { fn: "Identity Matrix", def: "A square matrix with 1s on the diagonal and 0s everywhere else. The 'neutral' matrix." },
    { fn: "Scalar Multiply", def: "Multiply every number in a matrix by the same number." },
    { fn: "Eigenvalue", def: "Special numbers linked to a matrix that show how it stretches or shrinks space." },
  ],
  trigonometry: [
    { fn: "Sin (Sine)", def: "Ratio of the opposite side to the hypotenuse in a right triangle." },
    { fn: "Cos (Cosine)", def: "Ratio of the adjacent side to the hypotenuse in a right triangle." },
    { fn: "Tan (Tangent)", def: "Ratio of the opposite side to the adjacent side. Equal to sin/cos." },
    { fn: "Arcsin (Sin⁻¹)", def: "The reverse of sine. Given a ratio, finds the angle." },
    { fn: "Arccos (Cos⁻¹)", def: "The reverse of cosine. Given a ratio, finds the angle." },
    { fn: "Arctan (Tan⁻¹)", def: "The reverse of tangent. Given a ratio, finds the angle." },
    { fn: "Sinh, Cosh, Tanh", def: "Hyperbolic versions of sin, cos, tan. Used in advanced math and physics." },
    { fn: "Radians", def: "Another way to measure angles. A full circle = 2π radians ≈ 6.28." },
    { fn: "Degrees", def: "The common way to measure angles. A full circle = 360°." },
  ],
  physics: [
    { fn: "Velocity", def: "How fast something is moving in a specific direction. Speed + direction." },
    { fn: "Force (F=ma)", def: "Push or pull on an object. Equals mass × acceleration." },
    { fn: "Kinetic Energy", def: "Energy an object has because it's moving. KE = ½mv²." },
    { fn: "Ohm's Law", def: "Relationship between voltage, current, and resistance: V = I × R." },
    { fn: "Ideal Gas Law", def: "Relates pressure, volume, temperature, and moles of a gas: PV = nRT." },
    { fn: "Gravitational PE", def: "Energy stored because of an object's height. PE = mgh." },
  ],
  finance: [
    { fn: "Simple Interest", def: "Interest calculated only on the original amount. I = P × r × t." },
    { fn: "Compound Interest", def: "Interest earned on interest too. Money grows faster over time." },
    { fn: "Loan Payment", def: "The fixed monthly amount needed to pay off a loan over time." },
    { fn: "Mortgage", def: "A loan specifically for buying a house, usually over 15-30 years." },
    { fn: "ROI", def: "Return on Investment. How much profit you made compared to what you spent." },
    { fn: "NPV", def: "Net Present Value. Today's worth of future cash flows minus the initial cost." },
  ],
  conversions: [
    { fn: "Length", def: "Distance from one point to another. Meters, feet, inches, km, miles..." },
    { fn: "Mass/Weight", def: "How heavy something is. Kilograms, pounds, grams, ounces..." },
    { fn: "Temperature", def: "How hot or cold. Celsius, Fahrenheit, and Kelvin scales." },
    { fn: "Time", def: "Convert between seconds, minutes, hours, days, weeks, months, years." },
    { fn: "Volume", def: "How much space something takes up. Liters, gallons, cubic meters..." },
    { fn: "Area", def: "The size of a 2D surface. Square meters, square feet, acres, hectares..." },
    { fn: "Speed", def: "Distance per unit of time. km/h, mph, m/s, knots..." },
    { fn: "Energy", def: "Ability to do work. Joules, calories, BTU, kilowatt-hours..." },
  ],
};

// ─────────────────────────────────────────────
// KEYBOARD DEFINITIONS
// ─────────────────────────────────────────────
const KEYBOARDS = {
  scientific: [
    ["7","8","9","÷","⌫"],
    ["4","5","6","×","("],
    ["1","2","3","−",")"],
    ["0",".","±","=",""],
    ["√","x²","x³","x^y","n!"],
    ["|x|","log","ln","π","e"],
    ["sin","cos","tan","mod",""],
  ],
  statistics: [
    ["7","8","9","÷","⌫"],
    ["4","5","6","×","("],
    ["1","2","3","−",")"],
    ["0",".","±","=",""],
    ["mean","median","mode","range",""],
    ["σ","σ²","nCr","nPr",""],
    ["z-score","norm","binom","",""],
  ],
  calculus: [
    ["7","8","9","÷","⌫"],
    ["4","5","6","×","("],
    ["1","2","3","−",")"],
    ["0",".","x","=",""],
    ["d/dx","∫","lim","x²","x³"],
    ["sin","cos","tan","ln","e^x"],
    ["π","^","√","",""],
  ],
  algebra: [
    ["7","8","9","÷","⌫"],
    ["4","5","6","×","("],
    ["1","2","3","−",")"],
    ["0",".","x","=",""],
    ["x²","x³","x^y","√",""],
    ["<",">","≤","≥",""],
    ["solve","factor","simplify","",""],
  ],
  linearalgebra: [
    ["7","8","9","÷","⌫"],
    ["4","5","6","×","("],
    ["1","2","3","−",")"],
    ["0",".","±","=",""],
    ["det","inv","T","I","scalar"],
  ],
  trigonometry: [
    ["7","8","9","÷","⌫"],
    ["4","5","6","×","("],
    ["1","2","3","−",")"],
    ["0",".","±","=",""],
    ["sin","cos","tan","π","°"],
    ["sin⁻¹","cos⁻¹","tan⁻¹","rad",""],
    ["sinh","cosh","tanh","",""],
  ],
  physics: [
    ["7","8","9","÷","⌫"],
    ["4","5","6","×","("],
    ["1","2","3","−",")"],
    ["0",".","±","=",""],
  ],
  finance: [
    ["7","8","9","÷","⌫"],
    ["4","5","6","×","("],
    ["1","2","3","−",")"],
    ["0",".","%","=",""],
  ],
  conversions: [
    ["7","8","9","÷","⌫"],
    ["4","5","6","×","("],
    ["1","2","3","−",")"],
    ["0",".","±","=",""],
  ],
};

// ─────────────────────────────────────────────
// SHORTCUTS
// ─────────────────────────────────────────────
const SHORTCUTS = {
  scientific: [
    { input: "sqrt(x)", desc: "Square root of x" },
    { input: "x^(1/3)", desc: "Cube root of x" },
    { input: "x^y", desc: "x raised to power y" },
    { input: "factorial(n)", desc: "Factorial of n" },
    { input: "abs(x)", desc: "Absolute value" },
    { input: "log(x)", desc: "Log base 10" },
    { input: "ln(x) or log(x,e)", desc: "Natural log" },
    { input: "log(x, b)", desc: "Log with custom base b" },
    { input: "sin(x), cos(x), tan(x)", desc: "Trig functions (radians)" },
    { input: "x % y", desc: "Modulo (remainder)" },
    { input: "pi or π", desc: "Pi constant" },
    { input: "e", desc: "Euler's number" },
  ],
  statistics: [
    { input: "Enter comma-separated values", desc: "e.g. 4, 8, 15, 16, 23, 42" },
    { input: "Select operation from menu", desc: "Mean, Median, Mode, etc." },
    { input: "nCr(n, r)", desc: "Combinations" },
    { input: "nPr(n, r)", desc: "Permutations" },
    { input: "z-score: enter value, mean, std dev", desc: "Three separate inputs" },
  ],
  calculus: [
    { input: "d/dx: x^2 + 3x + 1", desc: "Derivative of polynomial" },
    { input: "d/dx: sin(x)", desc: "Derivative of trig" },
    { input: "d/dx: e^x", desc: "Derivative of exponential" },
    { input: "d/dx: ln(x)", desc: "Derivative of natural log" },
    { input: "∫ x^2 dx", desc: "Indefinite integral" },
    { input: "∫ from 0 to 1: x^2", desc: "Definite integral" },
    { input: "lim x→0: sin(x)/x", desc: "Limit" },
  ],
  algebra: [
    { input: "solve: x^2 + 5x + 6 = 0", desc: "Solve quadratic equation" },
    { input: "solve: 2x + 3 = 7", desc: "Solve linear equation" },
    { input: "factor: x^2 + 5x + 6", desc: "Factor a polynomial" },
    { input: "simplify: (x+1)^2", desc: "Expand/simplify expression" },
    { input: "Use <, >, <=, >=", desc: "Write inequalities" },
  ],
  linearalgebra: [
    { input: "Enter values in matrix grid", desc: "Choose size first, then fill in" },
    { input: "Select: Det, Inv, Transpose", desc: "Pick operation from menu" },
    { input: "Matrix A + Matrix B", desc: "Enter both matrices for add/subtract" },
    { input: "Scalar × Matrix", desc: "Enter scalar value and matrix" },
  ],
  trigonometry: [
    { input: "sin(45)", desc: "Sine of 45 degrees" },
    { input: "cos(pi/3)", desc: "Cosine of π/3 radians" },
    { input: "asin(0.5)", desc: "Inverse sine (arcsin)" },
    { input: "sinh(2)", desc: "Hyperbolic sine" },
    { input: "Toggle deg/rad mode", desc: "Switch angle measurement" },
  ],
  physics: [
    { input: "Select a formula", desc: "Choose from the formula list" },
    { input: "Leave one field empty", desc: "It will solve for that value" },
    { input: "Enter known values", desc: "Fill in what you know" },
  ],
  finance: [
    { input: "Select calculator type", desc: "Interest, Loan, Mortgage, etc." },
    { input: "Fill in known values", desc: "Rate in %, time in years" },
    { input: "Leave target field empty", desc: "It solves for that value" },
  ],
  conversions: [
    { input: "Select a category", desc: "Length, Mass, Temperature, etc." },
    { input: "Enter a value", desc: "Type the number you want to convert" },
    { input: "Pick From & To units", desc: "Select source and target unit" },
  ],
};

// ─────────────────────────────────────────────
// CONVERSION DATA
// ─────────────────────────────────────────────
const CONVERSION_CATEGORIES = {
  length: {
    label: "Length",
    units: ["meter","kilometer","centimeter","millimeter","mile","yard","foot","inch","nautical mile"],
    toBase: { meter:1, kilometer:1000, centimeter:0.01, millimeter:0.001, mile:1609.344, yard:0.9144, foot:0.3048, inch:0.0254, "nautical mile":1852 },
  },
  mass: {
    label: "Mass",
    units: ["kilogram","gram","milligram","pound","ounce","metric ton","stone"],
    toBase: { kilogram:1, gram:0.001, milligram:0.000001, pound:0.453592, ounce:0.0283495, "metric ton":1000, stone:6.35029 },
  },
  temperature: { label: "Temperature", units: ["Celsius","Fahrenheit","Kelvin"], special: true },
  time: {
    label: "Time",
    units: ["second","minute","hour","day","week","month","year"],
    toBase: { second:1, minute:60, hour:3600, day:86400, week:604800, month:2629746, year:31556952 },
  },
  volume: {
    label: "Volume",
    units: ["liter","milliliter","gallon (US)","quart","pint","cup","fluid ounce","cubic meter","cubic foot"],
    toBase: { liter:1, milliliter:0.001, "gallon (US)":3.78541, quart:0.946353, pint:0.473176, cup:0.236588, "fluid ounce":0.0295735, "cubic meter":1000, "cubic foot":28.3168 },
  },
  area: {
    label: "Area",
    units: ["square meter","square kilometer","square foot","square yard","acre","hectare","square mile"],
    toBase: { "square meter":1, "square kilometer":1000000, "square foot":0.092903, "square yard":0.836127, acre:4046.86, hectare:10000, "square mile":2589988 },
  },
  speed: {
    label: "Speed",
    units: ["m/s","km/h","mph","knot","ft/s"],
    toBase: { "m/s":1, "km/h":0.277778, mph:0.44704, knot:0.514444, "ft/s":0.3048 },
  },
  energy: {
    label: "Energy",
    units: ["joule","kilojoule","calorie","kilocalorie","BTU","kilowatt-hour","watt-hour"],
    toBase: { joule:1, kilojoule:1000, calorie:4.184, kilocalorie:4184, BTU:1055.06, "kilowatt-hour":3600000, "watt-hour":3600 },
  },
};

// ─────────────────────────────────────────────
// PHYSICS FORMULAS
// ─────────────────────────────────────────────
const PHYSICS_FORMULAS = [
  { name: "Velocity (v = d/t)", vars: ["v","d","t"], labels: ["Velocity (m/s)","Distance (m)","Time (s)"], solve: (vals) => {
    if (vals[0]==null) return { idx:0, val: vals[1]/vals[2], steps:["v = d / t",`v = ${vals[1]} / ${vals[2]}`,`v = ${(vals[1]/vals[2]).toFixed(4)} m/s`] };
    if (vals[1]==null) return { idx:1, val: vals[0]*vals[2], steps:["d = v × t",`d = ${vals[0]} × ${vals[2]}`,`d = ${(vals[0]*vals[2]).toFixed(4)} m`] };
    return { idx:2, val: vals[1]/vals[0], steps:["t = d / v",`t = ${vals[1]} / ${vals[0]}`,`t = ${(vals[1]/vals[0]).toFixed(4)} s`] };
  }},
  { name: "Force (F = m×a)", vars: ["F","m","a"], labels: ["Force (N)","Mass (kg)","Acceleration (m/s²)"], solve: (vals) => {
    if (vals[0]==null) return { idx:0, val: vals[1]*vals[2], steps:["F = m × a",`F = ${vals[1]} × ${vals[2]}`,`F = ${(vals[1]*vals[2]).toFixed(4)} N`] };
    if (vals[1]==null) return { idx:1, val: vals[0]/vals[2], steps:["m = F / a",`m = ${vals[0]} / ${vals[2]}`,`m = ${(vals[0]/vals[2]).toFixed(4)} kg`] };
    return { idx:2, val: vals[0]/vals[1], steps:["a = F / m",`a = ${vals[0]} / ${vals[1]}`,`a = ${(vals[0]/vals[1]).toFixed(4)} m/s²`] };
  }},
  { name: "Kinetic Energy (KE = ½mv²)", vars: ["KE","m","v"], labels: ["Kinetic Energy (J)","Mass (kg)","Velocity (m/s)"], solve: (vals) => {
    if (vals[0]==null) return { idx:0, val: 0.5*vals[1]*vals[2]*vals[2], steps:["KE = ½ × m × v²",`KE = 0.5 × ${vals[1]} × ${vals[2]}²`,`KE = 0.5 × ${vals[1]} × ${vals[2]*vals[2]}`,`KE = ${(0.5*vals[1]*vals[2]*vals[2]).toFixed(4)} J`] };
    if (vals[1]==null) return { idx:1, val: vals[0]/(0.5*vals[2]*vals[2]), steps:["m = 2×KE / v²",`m = 2×${vals[0]} / ${vals[2]}²`,`m = ${(vals[0]/(0.5*vals[2]*vals[2])).toFixed(4)} kg`] };
    return { idx:2, val: Math.sqrt(2*vals[0]/vals[1]), steps:["v = √(2×KE / m)",`v = √(2×${vals[0]} / ${vals[1]})`,`v = ${Math.sqrt(2*vals[0]/vals[1]).toFixed(4)} m/s`] };
  }},
  { name: "Ohm's Law (V = I×R)", vars: ["V","I","R"], labels: ["Voltage (V)","Current (A)","Resistance (Ω)"], solve: (vals) => {
    if (vals[0]==null) return { idx:0, val: vals[1]*vals[2], steps:["V = I × R",`V = ${vals[1]} × ${vals[2]}`,`V = ${(vals[1]*vals[2]).toFixed(4)} V`] };
    if (vals[1]==null) return { idx:1, val: vals[0]/vals[2], steps:["I = V / R",`I = ${vals[0]} / ${vals[2]}`,`I = ${(vals[0]/vals[2]).toFixed(4)} A`] };
    return { idx:2, val: vals[0]/vals[1], steps:["R = V / I",`R = ${vals[0]} / ${vals[1]}`,`R = ${(vals[0]/vals[1]).toFixed(4)} Ω`] };
  }},
  { name: "Ideal Gas Law (PV = nRT)", vars: ["P","V","n","T"], labels: ["Pressure (Pa)","Volume (m³)","Moles (mol)","Temperature (K)"], solve: (vals) => {
    const R = 8.314;
    if (vals[0]==null) return { idx:0, val: vals[1]*vals[2]*R*vals[3]/(vals[1]), steps:["P = nRT / V",`P = ${vals[2]} × 8.314 × ${vals[3]} / ${vals[1]}`,`P = ${(vals[2]*R*vals[3]/vals[1]).toFixed(4)} Pa`] };
    if (vals[1]==null) return { idx:1, val: vals[2]*R*vals[3]/vals[0], steps:["V = nRT / P",`V = ${vals[2]} × 8.314 × ${vals[3]} / ${vals[0]}`,`V = ${(vals[2]*R*vals[3]/vals[0]).toFixed(4)} m³`] };
    if (vals[2]==null) return { idx:2, val: vals[0]*vals[1]/(R*vals[3]), steps:["n = PV / RT",`n = ${vals[0]} × ${vals[1]} / (8.314 × ${vals[3]})`,`n = ${(vals[0]*vals[1]/(R*vals[3])).toFixed(4)} mol`] };
    return { idx:3, val: vals[0]*vals[1]/(vals[2]*R), steps:["T = PV / nR",`T = ${vals[0]} × ${vals[1]} / (${vals[2]} × 8.314)`,`T = ${(vals[0]*vals[1]/(vals[2]*R)).toFixed(4)} K`] };
  }},
  { name: "Gravitational PE (PE = mgh)", vars: ["PE","m","g","h"], labels: ["Potential Energy (J)","Mass (kg)","Gravity (m/s²)","Height (m)"], solve: (vals) => {
    if (vals[0]==null) return { idx:0, val: vals[1]*vals[2]*vals[3], steps:["PE = m × g × h",`PE = ${vals[1]} × ${vals[2]} × ${vals[3]}`,`PE = ${(vals[1]*vals[2]*vals[3]).toFixed(4)} J`] };
    if (vals[1]==null) return { idx:1, val: vals[0]/(vals[2]*vals[3]), steps:["m = PE / (g×h)",`m = ${vals[0]} / (${vals[2]} × ${vals[3]})`,`m = ${(vals[0]/(vals[2]*vals[3])).toFixed(4)} kg`] };
    if (vals[2]==null) return { idx:2, val: vals[0]/(vals[1]*vals[3]), steps:["g = PE / (m×h)",`g = ${vals[0]} / (${vals[1]} × ${vals[3]})`,`g = ${(vals[0]/(vals[1]*vals[3])).toFixed(4)} m/s²`] };
    return { idx:3, val: vals[0]/(vals[1]*vals[2]), steps:["h = PE / (m×g)",`h = ${vals[0]} / (${vals[1]} × ${vals[2]})`,`h = ${(vals[0]/(vals[1]*vals[2])).toFixed(4)} m`] };
  }},
  { name: "Work (W = F×d)", vars: ["W","F","d"], labels: ["Work (J)","Force (N)","Distance (m)"], solve: (vals) => {
    if (vals[0]==null) return { idx:0, val: vals[1]*vals[2], steps:["W = F × d",`W = ${vals[1]} × ${vals[2]}`,`W = ${(vals[1]*vals[2]).toFixed(4)} J`] };
    if (vals[1]==null) return { idx:1, val: vals[0]/vals[2], steps:["F = W / d",`F = ${vals[0]} / ${vals[2]}`,`F = ${(vals[0]/vals[2]).toFixed(4)} N`] };
    return { idx:2, val: vals[0]/vals[1], steps:["d = W / F",`d = ${vals[0]} / ${vals[1]}`,`d = ${(vals[0]/vals[1]).toFixed(4)} m`] };
  }},
  { name: "Density (ρ = m/V)", vars: ["ρ","m","V"], labels: ["Density (kg/m³)","Mass (kg)","Volume (m³)"], solve: (vals) => {
    if (vals[0]==null) return { idx:0, val: vals[1]/vals[2], steps:["ρ = m / V",`ρ = ${vals[1]} / ${vals[2]}`,`ρ = ${(vals[1]/vals[2]).toFixed(4)} kg/m³`] };

// ─── ENGINE FUNCTIONS ───
// ─────────────────────────────────────────────
function symbolicDerivative(expr) {
  // Tokenize and evaluate using known rules
  expr = expr.trim().toLowerCase();
  const steps = [];
  steps.push({ label: "Original expression", expr: expr });

  // Power rule: x^n → n*x^(n-1)
  const powerMatch = expr.match(/^x\^(\d+(?:\.\d+)?)$/);
  if (powerMatch) {
    const n = parseFloat(powerMatch[1]);
    steps.push({ label: "Apply Power Rule: d/dx[xⁿ] = n·x^(n-1)", expr: `${n} · x^(${n}-1)` });
    steps.push({ label: "Simplify exponent", expr: `${n}x^${n-1}` });
    const result = n === 2 ? `${n}x` : n - 1 === 1 ? `${n}x` : n - 1 === 0 ? `${n}` : `${n}x^${n-1}`;
    steps.push({ label: "Final answer", expr: result });
    return { result, steps };
  }

  // Constant: number → 0
  if (/^\d+(\.\d+)?$/.test(expr)) {
    steps.push({ label: "Derivative of a constant is 0", expr: "0" });
    return { result: "0", steps };
  }

  // x → 1
  if (expr === "x") {
    steps.push({ label: "Apply Power Rule: d/dx[x¹] = 1·x⁰ = 1", expr: "1" });
    return { result: "1", steps };
  }

  // ax → a
  const linearMatch = expr.match(/^(\d+(?:\.\d+)?)x$/);
  if (linearMatch) {
    const a = linearMatch[1];
    steps.push({ label: "Apply Constant Multiple Rule", expr: `${a} · d/dx[x]` });
    steps.push({ label: "d/dx[x] = 1", expr: `${a} · 1` });
    steps.push({ label: "Simplify", expr: a });
    return { result: a, steps };
  }

  // ax^n
  const axnMatch = expr.match(/^(\d+(?:\.\d+)?)x\^(\d+(?:\.\d+)?)$/);
  if (axnMatch) {
    const a = parseFloat(axnMatch[1]), n = parseFloat(axnMatch[2]);
    steps.push({ label: "Apply Constant Multiple + Power Rule", expr: `${a} · ${n}x^(${n}-1)` });
    steps.push({ label: "Simplify", expr: `${a*n}x^${n-1}` });
    const coeff = a * n;
    const result = n - 1 === 0 ? `${coeff}` : n - 1 === 1 ? `${coeff}x` : `${coeff}x^${n-1}`;
    steps.push({ label: "Final answer", expr: result });
    return { result, steps };
  }

  // sin(x) → cos(x)
  if (expr === "sin(x)") {
    steps.push({ label: "Known derivative: d/dx[sin(x)] = cos(x)", expr: "cos(x)" });
    return { result: "cos(x)", steps };
  }
  // cos(x) → -sin(x)
  if (expr === "cos(x)") {
    steps.push({ label: "Known derivative: d/dx[cos(x)] = -sin(x)", expr: "-sin(x)" });
    return { result: "-sin(x)", steps };
  }
  // tan(x) → sec²(x)
  if (expr === "tan(x)") {
    steps.push({ label: "Known derivative: d/dx[tan(x)] = sec²(x)", expr: "sec²(x)" });
    return { result: "sec²(x)", steps };
  }
  // e^x → e^x
  if (expr === "e^x") {
    steps.push({ label: "Known derivative: d/dx[eˣ] = eˣ", expr: "e^x" });
    return { result: "e^x", steps };
  }
  // ln(x) → 1/x
  if (expr === "ln(x)") {
    steps.push({ label: "Known derivative: d/dx[ln(x)] = 1/x", expr: "1/x" });
    return { result: "1/x", steps };
  }
  // x^2 + bx + c style polynomials
  const polyMatch = expr.match(/^x\^2\s*([+-])\s*(\d+(?:\.\d+)?)x\s*([+-])\s*(\d+(?:\.\d+)?)$/);
  if (polyMatch) {
    const bSign = polyMatch[1] === "-" ? -1 : 1;
    const b = bSign * parseFloat(polyMatch[2]);
    steps.push({ label: "Apply sum rule term by term", expr: `d/dx[x²] + d/dx[${b}x] + d/dx[${polyMatch[3]}${polyMatch[4]}]` });
    steps.push({ label: "Power rule on x²", expr: `2x` });
    steps.push({ label: "Constant multiple rule on ${b}x", expr: `${b}` });
    steps.push({ label: "Derivative of constant = 0", expr: "0" });
    const result = `2x ${b >= 0 ? "+" : "-"} ${Math.abs(b)}`;
    steps.push({ label: "Combine", expr: result });
    return { result, steps };
  }

  // Fallback: try mathjs
  try {
    const node = math.parse(expr);
    const d = math.derivative(node, "x");
    const simplified = d.toString();
    steps.push({ label: "Computed using differentiation rules", expr: simplified });
    return { result: simplified, steps };
  } catch(e) {
    return { result: "Could not differentiate. Try simpler expressions like x^2, sin(x), e^x, ln(x)", steps: [{ label: "Error", expr: e.message }] };
  }
}

function symbolicIntegrate(expr, a, b) {
  expr = expr.trim().toLowerCase();
  const steps = [];
  steps.push({ label: "Original expression", expr: expr });
  const isDefinite = a !== "" && b !== "";

  // Power rule: x^n → x^(n+1)/(n+1)
  const powerMatch = expr.match(/^x\^(\d+(?:\.\d+)?)$/);
  if (powerMatch) {
    const n = parseFloat(powerMatch[1]);
    steps.push({ label: `Apply Power Rule: ∫x^n dx = x^(n+1)/(n+1)`, expr: `x^${n+1} / ${n+1}` });
    if (isDefinite) {
      const upper = Math.pow(parseFloat(b), n+1)/(n+1);
      const lower = Math.pow(parseFloat(a), n+1)/(n+1);
      steps.push({ label: `Evaluate at upper bound (${b})`, expr: `${parseFloat(b)}^${n+1} / ${n+1} = ${upper.toFixed(4)}` });
      steps.push({ label: `Evaluate at lower bound (${a})`, expr: `${parseFloat(a)}^${n+1} / ${n+1} = ${lower.toFixed(4)}` });
      steps.push({ label: "Subtract: upper - lower", expr: `${upper.toFixed(4)} - ${lower.toFixed(4)} = ${(upper-lower).toFixed(4)}` });
      return { result: (upper-lower).toFixed(4), steps };
    }
    return { result: `x^${n+1} / ${n+1} + C`, steps: [...steps, { label: "Add constant of integration", expr: `x^${n+1} / ${n+1} + C` }] };
  }

  if (expr === "x") {
    steps.push({ label: "∫x dx = x²/2", expr: "x² / 2" });
    if (isDefinite) {
      const upper = Math.pow(parseFloat(b),2)/2, lower = Math.pow(parseFloat(a),2)/2;
      steps.push({ label: `Evaluate [${a}, ${b}]`, expr: `${upper.toFixed(4)} - ${lower.toFixed(4)} = ${(upper-lower).toFixed(4)}` });
      return { result: (upper-lower).toFixed(4), steps };
    }
    return { result: "x²/2 + C", steps: [...steps, { label: "Add C", expr: "x²/2 + C" }] };
  }

  // Constant
  if (/^\d+(\.\d+)?$/.test(expr)) {
    const c = expr;
    steps.push({ label: "∫c dx = c·x", expr: `${c}x` });
    if (isDefinite) {
      const val = parseFloat(c) * (parseFloat(b) - parseFloat(a));
      steps.push({ label: `Evaluate [${a}, ${b}]`, expr: `${c}×${b} - ${c}×${a} = ${val.toFixed(4)}` });
      return { result: val.toFixed(4), steps };
    }
    return { result: `${c}x + C`, steps: [...steps, { label: "Add C", expr: `${c}x + C` }] };
  }

  // sin(x) → -cos(x)
  if (expr === "sin(x)") {
    steps.push({ label: "Known integral: ∫sin(x)dx = -cos(x)", expr: "-cos(x)" });
    if (isDefinite) {
      const val = -Math.cos(parseFloat(b)) - (-Math.cos(parseFloat(a)));
      steps.push({ label: `Evaluate [${a}, ${b}]`, expr: `(-cos(${b})) - (-cos(${a})) = ${val.toFixed(4)}` });
      return { result: val.toFixed(4), steps };
    }
    return { result: "-cos(x) + C", steps: [...steps, { label: "Add C", expr: "-cos(x) + C" }] };
  }

  // cos(x) → sin(x)
  if (expr === "cos(x)") {
    steps.push({ label: "Known integral: ∫cos(x)dx = sin(x)", expr: "sin(x)" });
    if (isDefinite) {
      const val = Math.sin(parseFloat(b)) - Math.sin(parseFloat(a));
      steps.push({ label: `Evaluate [${a}, ${b}]`, expr: `sin(${b}) - sin(${a}) = ${val.toFixed(4)}` });
      return { result: val.toFixed(4), steps };
    }
    return { result: "sin(x) + C", steps: [...steps, { label: "Add C", expr: "sin(x) + C" }] };
  }

  // e^x → e^x
  if (expr === "e^x") {
    steps.push({ label: "Known integral: ∫eˣdx = eˣ", expr: "e^x" });
    if (isDefinite) {
      const val = Math.exp(parseFloat(b)) - Math.exp(parseFloat(a));
      steps.push({ label: `Evaluate [${a}, ${b}]`, expr: `e^${b} - e^${a} = ${val.toFixed(4)}` });
      return { result: val.toFixed(4), steps };
    }
    return { result: "e^x + C", steps: [...steps, { label: "Add C", expr: "e^x + C" }] };
  }

  // 1/x → ln|x|
  if (expr === "1/x") {
    steps.push({ label: "Known integral: ∫(1/x)dx = ln|x|", expr: "ln|x|" });
    if (isDefinite) {
      const val = Math.log(Math.abs(parseFloat(b))) - Math.log(Math.abs(parseFloat(a)));
      steps.push({ label: `Evaluate [${a}, ${b}]`, expr: `ln|${b}| - ln|${a}| = ${val.toFixed(4)}` });
      return { result: val.toFixed(4), steps };
    }
    return { result: "ln|x| + C", steps: [...steps, { label: "Add C", expr: "ln|x| + C" }] };
  }

  // ax^n
  const axnMatch = expr.match(/^(\d+(?:\.\d+)?)x\^(\d+(?:\.\d+)?)$/);
  if (axnMatch) {
    const a2 = parseFloat(axnMatch[1]), n = parseFloat(axnMatch[2]);
    steps.push({ label: "Apply Constant Multiple + Power Rule", expr: `${a2} · x^${n+1} / ${n+1}` });
    const coeff = a2/(n+1);
    if (isDefinite) {
      const upper = coeff * Math.pow(parseFloat(b), n+1);
      const lower = coeff * Math.pow(parseFloat(a), n+1);
      steps.push({ label: `Evaluate [${a}, ${b}]`, expr: `${upper.toFixed(4)} - ${lower.toFixed(4)} = ${(upper-lower).toFixed(4)}` });
      return { result: (upper-lower).toFixed(4), steps };
    }
    return { result: `(${a2}/${n+1})x^${n+1} + C`, steps: [...steps, { label: "Add C", expr: `(${a2}/${n+1})x^${n+1} + C` }] };
  }

  return { result: "Could not integrate. Try: x^n, sin(x), cos(x), e^x, 1/x, or constants", steps: [{ label: "Error", expr: "Expression not supported" }] };
}

function computeLimit(expr, point) {
  expr = expr.trim().toLowerCase();
  const steps = [];
  steps.push({ label: "Original expression", expr });
  const x = parseFloat(point);

  // sin(x)/x at 0
  if (expr.includes("sin(x)/x") && x === 0) {
    steps.push({ label: "This is a famous limit", expr: "lim x→0 sin(x)/x" });
    steps.push({ label: "Cannot substitute directly (0/0 indeterminate)", expr: "0/0 — indeterminate form" });
    steps.push({ label: "Apply L'Hôpital's Rule or known result", expr: "lim x→0 sin(x)/x = 1" });
    return { result: "1", steps };
  }

  // (1 + 1/x)^x as x→∞
  if (expr.includes("(1+1/x)^x") && point.toLowerCase().includes("inf")) {
    steps.push({ label: "Famous limit definition of e", expr: "lim x→∞ (1+1/x)^x" });
    steps.push({ label: "As x grows, (1+1/x) → 1, but raised to x", expr: "Grows toward e" });
    steps.push({ label: "Known result", expr: "= e ≈ 2.71828" });
    return { result: "e ≈ 2.71828", steps };
  }

  // Try direct substitution
  try {
    const fn = new Function("x", `with(Math){return ${expr.replace(/\^/g,"**").replace(/sin/g,"Math.sin").replace(/cos/g,"Math.cos").replace(/tan/g,"Math.tan").replace(/ln/g,"Math.log")}}`);
    const val = fn(x);
    if (!isNaN(val) && isFinite(val)) {
      steps.push({ label: "Try direct substitution", expr: `Substitute x = ${point}` });
      steps.push({ label: "Result", expr: `= ${val.toFixed(6)}` });
      return { result: val.toFixed(6), steps };
    }
    // Numerical approach from both sides
    const eps = 0.0001;
    const left = fn(x - eps), right = fn(x + eps);
    if (!isNaN(left) && !isNaN(right) && Math.abs(left - right) < 0.001) {
      const avg = (left + right) / 2;
      steps.push({ label: "Direct substitution gives indeterminate form", expr: "Using numerical approach" });
      steps.push({ label: `Evaluate at x = ${point} - ε`, expr: `f(${(x-eps).toFixed(4)}) = ${left.toFixed(6)}` });
      steps.push({ label: `Evaluate at x = ${point} + ε`, expr: `f(${(x+eps).toFixed(4)}) = ${right.toFixed(6)}` });
      steps.push({ label: "Left and right limits agree", expr: `Limit ≈ ${avg.toFixed(6)}` });
      return { result: avg.toFixed(6), steps };
    }
    return { result: "Limit does not exist (left ≠ right)", steps: [...steps, { label: "Left limit", expr: left.toFixed(6) }, { label: "Right limit", expr: right.toFixed(6) }] };
  } catch(e) {
    return { result: "Could not compute. Try: sin(x)/x with point 0", steps: [{ label: "Error", expr: "Check expression format" }] };
  }
}

// ─────────────────────────────────────────────
// STATISTICS ENGINE
// ─────────────────────────────────────────────
function parseNumbers(str) { return str.split(",").map(s => parseFloat(s.trim())).filter(n => !isNaN(n)); }

function calcMean(nums) {
  const sum = nums.reduce((a,b)=>a+b,0);
  return { result: sum/nums.length, steps: [`Sum all values: ${nums.join(" + ")} = ${sum}`, `Divide by count: ${sum} / ${nums.length} = ${(sum/nums.length).toFixed(4)}`] };
}
function calcMedian(nums) {
  const sorted = [...nums].sort((a,b)=>a-b);
  const mid = Math.floor(sorted.length/2);
  const steps = [`Sort the values: [${sorted.join(", ")}]`];
  if (sorted.length % 2 === 0) {
    const med = (sorted[mid-1]+sorted[mid])/2;
    steps.push(`Even count — average the two middle values: (${sorted[mid-1]} + ${sorted[mid]}) / 2 = ${med}`);
    return { result: med, steps };
  }
  steps.push(`Odd count — the middle value is: ${sorted[mid]}`);
  return { result: sorted[mid], steps };
}
function calcMode(nums) {
  const freq = {};
  nums.forEach(n => freq[n] = (freq[n]||0)+1);
  const maxFreq = Math.max(...Object.values(freq));
  const modes = Object.keys(freq).filter(k => freq[k]===maxFreq).map(Number);
  return { result: modes.join(", "), steps: [`Count frequency of each value: ${JSON.stringify(freq)}`, `Highest frequency = ${maxFreq}`, `Mode(s): ${modes.join(", ")}`] };
}
function calcRange(nums) {
  const min = Math.min(...nums), max = Math.max(...nums);
  return { result: max - min, steps: [`Find max: ${max}`, `Find min: ${min}`, `Range = max - min = ${max} - ${min} = ${max-min}`] };
}
function calcVariance(nums) {
  const mean = nums.reduce((a,b)=>a+b,0)/nums.length;
  const diffs = nums.map(n => (n-mean)**2);
  const variance = diffs.reduce((a,b)=>a+b,0)/nums.length;
  return { result: variance.toFixed(4), steps: [`Mean = ${mean.toFixed(4)}`, `Squared differences: [${diffs.map(d=>d.toFixed(4)).join(", ")}]`, `Sum of squared diffs = ${diffs.reduce((a,b)=>a+b,0).toFixed(4)}`, `Variance = sum / n = ${diffs.reduce((a,b)=>a+b,0).toFixed(4)} / ${nums.length} = ${variance.toFixed(4)}`] };
}
function calcStdDev(nums) {
  const v = calcVariance(nums);
  const sd = Math.sqrt(parseFloat(v.result));
  return { result: sd.toFixed(4), steps: [...v.steps, `Std Dev = √Variance = √${v.result} = ${sd.toFixed(4)}`] };
}

// ─────────────────────────────────────────────
// ALGEBRA ENGINE
// ─────────────────────────────────────────────
function solveAlgebra(input) {
  input = input.trim().toLowerCase();
  const steps = [];

  // Quadratic: ax^2 + bx + c = 0
  const quadMatch = input.match(/^(\-?\d*\.?\d*)x\^2\s*([+-]\s*\d*\.?\d*)x\s*([+-]\s*\d*\.?\d*)\s*=\s*0$/);
  if (quadMatch) {
    let a = parseFloat(quadMatch[1].replace(/\s/g,"")) || 1;
    let b = parseFloat(quadMatch[2].replace(/\s/g,"")) || 0;
    let c = parseFloat(quadMatch[3].replace(/\s/g,"")) || 0;
    steps.push({ label: "Identify coefficients", expr: `a = ${a}, b = ${b}, c = ${c}` });
    steps.push({ label: "Quadratic Formula", expr: "x = (-b ± √(b² - 4ac)) / 2a" });
    const disc = b*b - 4*a*c;
    steps.push({ label: "Calculate discriminant", expr: `Δ = b² - 4ac = ${b}² - 4(${a})(${c}) = ${disc}` });
    if (disc < 0) {
      steps.push({ label: "Discriminant < 0", expr: "No real solutions" });
      const realPart = -b/(2*a), imagPart = Math.sqrt(-disc)/(2*a);
      return { result: `x = ${realPart.toFixed(4)} ± ${imagPart.toFixed(4)}i`, steps };
    }
    const x1 = (-b + Math.sqrt(disc))/(2*a);
    const x2 = (-b - Math.sqrt(disc))/(2*a);
    steps.push({ label: "x₁ = (-b + √Δ) / 2a", expr: `x₁ = (${-b} + √${disc}) / ${2*a} = ${x1.toFixed(4)}` });
    steps.push({ label: "x₂ = (-b - √Δ) / 2a", expr: `x₂ = (${-b} - √${disc}) / ${2*a} = ${x2.toFixed(4)}` });
    return { result: disc === 0 ? `x = ${x1.toFixed(4)}` : `x₁ = ${x1.toFixed(4)}, x₂ = ${x2.toFixed(4)}`, steps };
  }

  // Linear: ax + b = c
  const linMatch = input.match(/^(\-?\d*\.?\d*)x\s*([+-]\s*\d+\.?\d*)\s*=\s*(\-?\d+\.?\d*)$/);
  if (linMatch) {
    const a = parseFloat(linMatch[1]) || 1;
    const b = parseFloat(linMatch[2].replace(/\s/g,""));
    const c = parseFloat(linMatch[3]);
    steps.push({ label: "Original equation", expr: `${a}x + ${b} = ${c}` });
    steps.push({ label: "Subtract constant from both sides", expr: `${a}x = ${c} - ${b} = ${c-b}` });
    steps.push({ label: "Divide both sides by coefficient", expr: `x = ${c-b} / ${a} = ${((c-b)/a).toFixed(4)}` });
    return { result: `x = ${((c-b)/a).toFixed(4)}`, steps };
  }

  // Try mathjs solve
  try {
    if (input.includes("=")) {
      const [left, right] = input.split("=").map(s => s.trim());
      const node = math.parse(`(${left}) - (${right})`);
      // Try to evaluate symbolically
      const compiled = node.compile();
      // Simple numeric solver for single variable
      let found = null;
      for (let x = -1000; x <= 1000; x += 0.01) {
        const val = compiled.evaluate({ x });
        if (Math.abs(val) < 0.005) { found = x; break; }
      }
      if (found !== null) {
        steps.push({ label: "Rearranged to f(x) = 0", expr: `(${left}) - (${right}) = 0` });
        steps.push({ label: "Solved numerically", expr: `x ≈ ${found.toFixed(4)}` });
        return { result: `x ≈ ${found.toFixed(4)}`, steps };
      }
    }
    // Simplify
    const simplified = math.simplify(input).toString();
    steps.push({ label: "Simplified expression", expr: simplified });
    return { result: simplified, steps };
  } catch(e) {
    return { result: "Could not solve. Try: 2x + 3 = 7 or x^2 + 5x + 6 = 0", steps: [{ label: "Error", expr: e.message }] };
  }
}

function factorPoly(input) {
  input = input.trim().toLowerCase();
  const steps = [];
  // x^2 + bx + c
  const m = input.match(/^x\^2\s*([+-]\s*\d+)x\s*([+-]\s*\d+)$/);
  if (m) {
    const b = parseInt(m[1].replace(/\s/g,"")), c = parseInt(m[2].replace(/\s/g,""));
    steps.push({ label: "Find two numbers that multiply to c and add to b", expr: `Product = ${c}, Sum = ${b}` });
    let found = false;
    for (let i = -100; i <= 100; i++) {
      if (i !== 0 && c % i === 0) {
        const j = c / i;
        if (i + j === b) {
          steps.push({ label: "Found factors", expr: `${i} and ${j} (${i}×${j}=${c}, ${i}+${j}=${b})` });
          steps.push({ label: "Write factored form", expr: `(x + ${i})(x + ${j})` });
          return { result: `(x + ${i})(x + ${j})`, steps };
        }
      }
    }
    // Use quadratic formula
    const disc = b*b - 4*c;
    if (disc >= 0) {
      const r1 = (-b+Math.sqrt(disc))/2, r2 = (-b-Math.sqrt(disc))/2;
      steps.push({ label: "Use quadratic formula to find roots", expr: `roots: ${r1.toFixed(4)}, ${r2.toFixed(4)}` });
      steps.push({ label: "Factored form", expr: `(x - ${r1.toFixed(4)})(x - ${r2.toFixed(4)})` });
      return { result: `(x - ${r1.toFixed(4)})(x - ${r2.toFixed(4)})`, steps };
    }
    return { result: "Cannot be factored over reals (negative discriminant)", steps: [...steps, { label: "Discriminant", expr: `b²-4c = ${disc} < 0` }] };
  }
  // Try mathjs
  try {
    const simplified = math.simplify(input).toString();
    steps.push({ label: "Simplified", expr: simplified });
    return { result: simplified, steps };
  } catch(e) {
    return { result: "Try format: x^2 + 5x + 6", steps: [{ label: "Error", expr: "Unsupported format" }] };
  }
}

// ─────────────────────────────────────────────
// MATRIX ENGINE
// ─────────────────────────────────────────────
function matDet(m) {
  const n = m.length;
  if (n === 1) return m[0][0];
  if (n === 2) return m[0][0]*m[1][1] - m[0][1]*m[1][0];
  let det = 0;
  for (let j = 0; j < n; j++) {
    const sub = m.slice(1).map(row => [...row.slice(0,j), ...row.slice(j+1)]);
    det += (j%2===0?1:-1) * m[0][j] * matDet(sub);
  }
  return det;
}

function matInverse(m) {
  const n = m.length;
  const det = matDet(m);
  if (Math.abs(det) < 1e-10) return null;
  if (n === 2) {
    return [[m[1][1]/det, -m[0][1]/det],[-m[1][0]/det, m[0][0]/det]];
  }
  // Cofactor method for larger
  const cofactors = m.map((row, i) => row.map((_, j) => {
    const sub = m.filter((_,ri)=>ri!==i).map(r => r.filter((_,ci)=>ci!==j));
    return ((i+j)%2===0?1:-1) * matDet(sub);
  }));
  // Transpose cofactors (adjugate) and divide by det
  return cofactors[0].map((_, j) => cofactors.map(row => row[j]/det));
}

function matMultiply(a, b) {
  if (a[0].length !== b.length) return null;
  return a.map(row => b[0].map((_, j) => row.reduce((sum, val, k) => sum + val * b[k][j], 0)));
}

// ─────────────────────────────────────────────
// FINANCE ENGINE
// ─────────────────────────────────────────────
function calcSimpleInterest(P, r, t) {
  const I = P * (r/100) * t;
  return { result: I.toFixed(2), steps: [`I = P × r × t`, `I = ${P} × ${r/100} × ${t}`, `I = ${I.toFixed(2)}`], total: (P+I).toFixed(2) };
}
function calcCompoundInterest(P, r, n, t) {
  const A = P * Math.pow(1 + r/(100*n), n*t);
  const I = A - P;
  return { result: I.toFixed(2), steps: [`A = P(1 + r/n)^(nt)`, `A = ${P}(1 + ${r/100}/${n})^(${n}×${t})`, `A = ${P} × ${Math.pow(1+r/(100*n),n*t).toFixed(6)}`, `A = ${A.toFixed(2)}`, `Interest = A - P = ${A.toFixed(2)} - ${P} = ${I.toFixed(2)}`], total: A.toFixed(2) };
}
function calcLoanPayment(P, r, years) {
  const monthlyRate = r / 100 / 12;
  const months = years * 12;
  const M = P * (monthlyRate * Math.pow(1+monthlyRate, months)) / (Math.pow(1+monthlyRate, months) - 1);
  return { result: M.toFixed(2), steps: [`Monthly rate = ${r}% / 12 = ${(monthlyRate*100).toFixed(4)}%`, `Months = ${years} × 12 = ${months}`, `M = P × [r(1+r)^n] / [(1+r)^n - 1]`, `M = ${P} × [${monthlyRate.toFixed(6)} × ${Math.pow(1+monthlyRate,months).toFixed(4)}] / [${Math.pow(1+monthlyRate,months).toFixed(4)} - 1]`, `Monthly Payment = $${M.toFixed(2)}`], total: (M*months).toFixed(2), interest: (M*months - P).toFixed(2) };
}
function calcROI(gain, cost) {
  const roi = ((gain - cost) / cost) * 100;
  return { result: `${roi.toFixed(2)}%`, steps: [`ROI = (Gain - Cost) / Cost × 100`, `ROI = (${gain} - ${cost}) / ${cost} × 100`, `ROI = ${((gain-cost)/cost).toFixed(4)} × 100`, `ROI = ${roi.toFixed(2)}%`] };
}

// ─────────────────────────────────────────────
// NORMAL DISTRIBUTION
// ─────────────────────────────────────────────
function normalPDF(x, mean, std) { return (1/(std*Math.sqrt(2*Math.PI)))*Math.exp(-0.5*((x-mean)/std)**2); }
function normalCDF(x, mean, std) {
  // Approximation using error function
  const z = (x - mean) / (std * Math.sqrt(2));
  const t = 1/(1+0.3275911*Math.abs(z));
  const poly = t*(0.254829592+t*(-0.284496736+t*(1.421413741+t*(-1.453152027+t*1.061405429))));
  const erf = 1 - poly*Math.exp(-z*z);
  return 0.5*(1+(z>=0?erf:-erf));
}
function binomialPMF(k, n, p) {
  // C(n,k) * p^k * (1-p)^(n-k)
  let logC = 0;
  for (let i = 0; i < k; i++) logC += Math.log(n-i) - Math.log(i+1);
  return Math.exp(logC + k*Math.log(p) + (n-k)*Math.log(1-p));
}

// ─────────────────────────────────────────────
// GRAPHING ENGINE
// ─────────────────────────────────────────────
function parseAndEval(expr, xVal) {
  try {
    const e = expr.replace(/\^/g,"**").replace(/pi/g,"Math.PI").replace(/e(?![x])/g,"Math.E");
    const fn = new Function("x", `with(Math){return ${e}}`);
    return fn(xVal);
  } catch { return NaN; }
}

// ─────────────────────────────────────────────
// MAIN APP

/* ═══════════════════════════════════════════════════════
   CSS INJECTOR HOOK
   ═══════════════════════════════════════════════════════ */
function useCSS() {
  useEffect(() => {
    if (document.getElementById("calcpro-css")) return;
    const el = document.createElement("style");
    el.id = "calcpro-css";
    el.textContent = CSS;
    document.head.appendChild(el);
  }, []);
}

/* ═══════════════════════════════════════════════════════
   ROOT APP
   ═══════════════════════════════════════════════════════ */
export default function App() {
  useCSS();
  const [dark, setDark] = useState(true);
  const [page, setPage] = useState("dashboard");
  const mode = dark ? "dark" : "light";

  return (
    <div className={`calcpro-app ${mode}`}>
      {/* HEADER */}
      <header className="cp-header">
        <div className="cp-logo" onClick={() => setPage("dashboard")}>
          <div className="cp-logo-icon">🧮</div>
          <span className="cp-logo-text">CalcPro</span>
        </div>
        <div className="cp-header-right">
          {page !== "dashboard" && (
            <button className="cp-btn-nav" onClick={() => setPage("dashboard")}>← Back</button>
          )}
          <div className="cp-theme-toggle" onClick={() => setDark(!dark)}>
            <div className="knob">{dark ? "🌙" : "☀️"}</div>
          </div>
        </div>
      </header>

      {/* BODY */}
      {page === "dashboard"
        ? <Dashboard onSelect={setPage} />
        : <CalcRouter id={page} dark={dark} />
      }
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   DASHBOARD
   ═══════════════════════════════════════════════════════ */
function Dashboard({ onSelect }) {
  return (
    <div className="cp-dashboard">
      <div className="cp-hero">
        <div className="cp-hero-badge"><span className="dot" /> College Calculator Suite</div>
        <h1>The smarter way to <span className="grad">calculate</span></h1>
        <p>10 powerful calculators built for college & university students. Every tool includes step-by-step solutions.</p>
      </div>
      <div className="cp-card-grid">
        {CATEGORIES.map(cat => (
          <div key={cat.id} className="cp-card" onClick={() => onSelect(cat.id)}>
            <div className="card-glow" style={{ background: cat.color }} />
            <div className="cp-card-icon" style={{ background: cat.color + "18" }}>{cat.icon}</div>
            <div className="cp-card-title">{cat.label}</div>
            <div className="cp-card-desc">{cat.desc}</div>
            <div className="cp-card-arrow" style={{ color: cat.color }}>→</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   ROUTER
   ═══════════════════════════════════════════════════════ */
function CalcRouter({ id, dark }) {
  switch (id) {
    case "scientific":    return <ScientificCalc />;
    case "statistics":    return <StatisticsCalc />;
    case "calculus":      return <CalculusCalc />;
    case "algebra":       return <AlgebraCalc />;
    case "graphing":      return <GraphingCalc />;
    case "linearalgebra": return <LinearAlgebraCalc />;
    case "trigonometry":  return <TrigCalc />;
    case "physics":       return <PhysicsCalc />;
    case "finance":       return <FinanceCalc />;
    case "conversions":   return <ConversionsCalc />;
    default: return null;
  }
}

/* ═══════════════════════════════════════════════════════
   SHARED UI COMPONENTS
   ═══════════════════════════════════════════════════════ */
function CalcShell({ catId, children }) {
  const [showHelp, setShowHelp] = useState(false);
  const [showGloss, setShowGloss] = useState(false);
  const cat = CATEGORIES.find(c => c.id === catId);

  return (
    <div className="cp-calc-page">
      <div className="cp-calc-header">
        <div className="cp-calc-header-left">
          <div className="cp-calc-header-icon" style={{ background: cat.color + "18" }}>{cat.icon}</div>
          <h2>{cat.label}</h2>
        </div>
        <div className="cp-calc-header-btns">
          <button className="cp-btn-ghost" onClick={() => setShowHelp(true)}>⌨️ Shortcuts</button>
          <button className="cp-btn-ghost" onClick={() => setShowGloss(true)}>📖 Glossary</button>
        </div>
      </div>
      {children}

      {/* SHORTCUTS MODAL */}
      {showHelp && (
        <div className="cp-modal-overlay" onClick={() => setShowHelp(false)}>
          <div className="cp-modal" onClick={e => e.stopPropagation()}>
            <div className="cp-modal-head">
              <h3>⌨️ Keyboard Shortcuts</h3>
              <button className="cp-modal-close" onClick={() => setShowHelp(false)}>✕</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {(SHORTCUTS[catId] || []).map((s, i) => (
                <div key={i} className="cp-shortcut">
                  <code>{s.input}</code>
                  <span>{s.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* GLOSSARY MODAL */}
      {showGloss && (
        <div className="cp-modal-overlay" onClick={() => setShowGloss(false)}>
          <div className="cp-modal" onClick={e => e.stopPropagation()}>
            <div className="cp-modal-head">
              <h3>📖 Function Glossary</h3>
              <button className="cp-modal-close" onClick={() => setShowGloss(false)}>✕</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {(GLOSSARIES[catId] || []).map((g, i) => (
                <div key={i} className="cp-gloss-item" style={{ borderLeftColor: cat.color }}>
                  <div className="cp-gloss-fn" style={{ color: cat.color }}>{g.fn}</div>
                  <div className="cp-gloss-def">{g.def}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ResultBox({ result, steps, color }) {
  const [open, setOpen] = useState(false);
  if (result === null || result === undefined) return null;
  return (
    <div className="cp-result">
      <div className="cp-result-header">
        <div className="cp-result-label">Result</div>
        <div className="cp-result-value" style={{ color: color || "#818cf8" }}>{String(result)}</div>
        {steps && steps.length > 0 && (
          <button className={`cp-steps-toggle ${open ? "open" : ""}`} onClick={() => setOpen(!open)}>
            Show step-by-step <span className="chevron">▼</span>
          </button>
        )}
      </div>
      {open && steps && (
        <div className="cp-steps-list">
          {steps.map((s, i) => (
            <div key={i} className="cp-step">
              <div className="cp-step-num">{i + 1}</div>
              <div className="cp-step-body">
                {typeof s === "string"
                  ? <div className="cp-step-expr">{s}</div>
                  : <>
                      {s.label && <div className="cp-step-label">{s.label}</div>}
                      <div className="cp-step-expr">{s.expr}</div>
                    </>
                  }
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Keyboard({ keys, onPress, color }) {
  const [show, setShow] = useState(true);
  return (
    <div>
      <button className="cp-kb-toggle" onClick={() => setShow(!show)} style={{ borderColor: color + "44", color: color }}>
        ⌨️ {show ? "Hide" : "Show"} Keyboard
      </button>
      {show && (
        <div className="cp-keyboard">
          {keys.map((row, ri) => (
            <div key={ri} className="cp-kb-row">
              {row.map((k, ki) => k ? (
                <button key={ki} className={`cp-key ${k === "=" ? "key-eq" : k === "⌫" ? "key-del" : ""}`} onClick={() => onPress(k)}>{k}</button>
              ) : null)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   1. SCIENTIFIC
   ═══════════════════════════════════════════════════════ */
function ScientificCalc() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const [steps, setSteps] = useState([]);
  const color = "#6366f1";

  const handleKey = (k) => {
    if (k === "=") return calculate();
    if (k === "⌫") { setInput(p => p.slice(0, -1)); return; }
    const map = { "√":"sqrt(","x²":"^2","x³":"^3","x^y":"^","n!":"!","|x|":"abs(","log":"log(","ln":"log(","sin":"sin(","cos":"cos(","tan":"tan(","÷":"/","×":"*","−":"-","±":"(-1)*","mod":"%" };
    setInput(p => p + (map[k] || k));
  };

  const calculate = () => {
    if (!input.trim()) return;
    const stps = [{ label: "Input", expr: input }];
    try {
      let expr = input.replace(/÷/g, "/").replace(/×/g, "*").replace(/−/g, "-").replace(/π/g, "pi");
      if (expr.includes("!")) {
        const m = expr.match(/(\d+)!/);
        if (m) {
          const n = parseInt(m[1]);
          let f = 1; for (let i = 2; i <= n; i++) f *= i;
          stps.push({ label: `Factorial`, expr: `${n}! = ${f}` });
          expr = expr.replace(`${n}!`, String(f));
        }
      }
      const res = math.evaluate(expr);
      stps.push({ label: "Evaluated", expr: `= ${typeof res === "number" ? res.toFixed(6) : res}` });
      setResult(typeof res === "number" ? (Number.isInteger(res) ? res : parseFloat(res.toFixed(6))) : res);
      setSteps(stps);
    } catch (e) { setResult("Error: " + e.message); setSteps(stps); }
  };

  return (
    <CalcShell catId="scientific">
      <input className="cp-input" value={input} onChange={e => setInput(e.target.value)} placeholder="e.g. sqrt(144) or 2^10 or sin(pi/4)" onKeyDown={e => e.key === "Enter" && calculate()} />
      <Keyboard keys={KEYBOARDS.scientific} onPress={handleKey} color={color} />
      <div className="cp-actions">
        <button className="cp-btn-primary" onClick={calculate}>= Calculate</button>
        <button className="cp-btn-secondary" onClick={() => { setInput(""); setResult(null); setSteps([]); }}>Clear</button>
      </div>
      <ResultBox result={result} steps={steps} color={color} />
    </CalcShell>
  );
}

/* ═══════════════════════════════════════════════════════
   2. STATISTICS
   ═══════════════════════════════════════════════════════ */
function StatisticsCalc() {
  const [input, setInput] = useState("");
  const [op, setOp] = useState("mean");
  const [result, setResult] = useState(null);
  const [steps, setSteps] = useState([]);
  const [showDist, setShowDist] = useState(false);
  const [distType, setDistType] = useState("normal");
  const [dp, setDp] = useState({ mean: "0", std: "1", x: "1.5", n: "10", k: "3", p: "0.5" });
  const color = "#10b981";
  const ops = ["mean", "median", "mode", "range", "variance", "std dev", "nCr", "nPr", "z-score"];

  const calculate = () => {
    if (showDist) { calcDist(); return; }
    const nums = parseNumbers(input);
    if (nums.length === 0 && !["nCr", "nPr", "z-score"].includes(op)) { setResult("Enter comma-separated numbers"); return; }
    let res;
    switch (op) {
      case "mean": res = calcMean(nums); break;
      case "median": res = calcMedian(nums); break;
      case "mode": res = calcMode(nums); break;
      case "range": res = calcRange(nums); break;
      case "variance": res = calcVariance(nums); break;
      case "std dev": res = calcStdDev(nums); break;
      case "nCr": {
        const parts = input.split(",").map(s => parseInt(s.trim()));
        if (parts.length < 2) { setResult("Enter n, r"); return; }
        const [n, r] = parts;
        let c = 1; for (let i = 0; i < r; i++) c = c * (n - i) / (i + 1);
        res = { result: Math.round(c), steps: [`C(${n},${r}) = n! / (r!(n-r)!)`, `= ${n}! / (${r}! × ${n - r}!)`, `= ${Math.round(c)}`] };
        break;
      }
      case "nPr": {
        const parts = input.split(",").map(s => parseInt(s.trim()));
        if (parts.length < 2) { setResult("Enter n, r"); return; }
        const [n, r] = parts;
        let p2 = 1; for (let i = 0; i < r; i++) p2 *= (n - i);
        res = { result: p2, steps: [`P(${n},${r}) = n! / (n-r)!`, `= ${n}! / ${n - r}!`, `= ${p2}`] };
        break;
      }
      case "z-score": {
        const parts = input.split(",").map(s => parseFloat(s.trim()));
        if (parts.length < 3) { setResult("Enter: value, mean, std dev"); return; }
        const [x, mean, std] = parts;
        const z = (x - mean) / std;
        res = { result: z.toFixed(4), steps: [`z = (x - μ) / σ`, `z = (${x} - ${mean}) / ${std}`, `z = ${z.toFixed(4)}`] };
        break;
      }
      default: return;
    }
    setResult(res.result);
    setSteps(res.steps);
  };

  const calcDist = () => {
    if (distType === "normal") {
      const mean = parseFloat(dp.mean), std = parseFloat(dp.std), x = parseFloat(dp.x);
      const pdf = normalPDF(x, mean, std);
      const cdf = normalCDF(x, mean, std);
      setResult(`PDF(${x}) = ${pdf.toFixed(6)}\nCDF(${x}) = ${cdf.toFixed(6)}`);
      setSteps([
        { label: "Parameters", expr: `μ = ${mean}, σ = ${std}` },
        { label: "PDF at x", expr: `f(${x}) = ${pdf.toFixed(6)}` },
        { label: "CDF (cumulative)", expr: `P(X ≤ ${x}) = ${cdf.toFixed(6)}` },
        { label: "P(X > x)", expr: `= ${(1 - cdf).toFixed(6)}` },
      ]);
    } else {
      const n = parseInt(dp.n), k = parseInt(dp.k), p = parseFloat(dp.p);
      const pmf = binomialPMF(k, n, p);
      let cdf = 0; for (let i = 0; i <= k; i++) cdf += binomialPMF(i, n, p);
      setResult(`P(X = ${k}) = ${pmf.toFixed(6)}\nP(X ≤ ${k}) = ${cdf.toFixed(6)}`);
      setSteps([
        { label: "Parameters", expr: `n=${n}, k=${k}, p=${p}` },
        { label: "PMF", expr: `P(X=${k}) = ${pmf.toFixed(6)}` },
        { label: "CDF", expr: `P(X≤${k}) = ${cdf.toFixed(6)}` },
        { label: "Expected value", expr: `E(X) = np = ${(n * p).toFixed(4)}` },
      ]);
    }
  };

  return (
    <CalcShell catId="statistics">
      {/* Basic / Distribution toggle */}
      <div className="cp-pills">
        <button className={`cp-pill ${!showDist ? "active" : ""}`} onClick={() => setShowDist(false)}>Basic Stats</button>
        <button className={`cp-pill ${showDist ? "active" : ""}`} onClick={() => setShowDist(true)}>Distributions</button>
      </div>

      {!showDist ? (
        <>
          {/* op pills */}
          <div className="cp-pills" style={{ marginBottom: 14 }}>
            {ops.map(o => <button key={o} className={`cp-pill ${op === o ? "active" : ""}`} onClick={() => setOp(o)}>{o}</button>)}
          </div>
          <input className="cp-input" value={input} onChange={e => setInput(e.target.value)} placeholder={op === "z-score" ? "value, mean, std dev" : op === "nCr" || op === "nPr" ? "n, r" : "e.g. 4, 8, 15, 16, 23, 42"} onKeyDown={e => e.key === "Enter" && calculate()} />
          <Keyboard keys={KEYBOARDS.statistics} onPress={(k) => {
            if (k === "⌫") { setInput(p => p.slice(0, -1)); return; }
            if (k === "=") { calculate(); return; }
            if (k === "σ") { setOp("std dev"); return; }
            if (k === "σ²") { setOp("variance"); return; }
            if (k === "nCr") { setOp("nCr"); return; }
            if (k === "nPr") { setOp("nPr"); return; }
            const map = { "÷": "/", "×": "*", "−": "-" };
            setInput(p => p + (map[k] || k));
          }} color={color} />
        </>
      ) : (
        <>
          <div className="cp-pills" style={{ marginBottom: 14 }}>
            <button className={`cp-pill ${distType === "normal" ? "active" : ""}`} onClick={() => setDistType("normal")}>Normal</button>
            <button className={`cp-pill ${distType === "binomial" ? "active" : ""}`} onClick={() => setDistType("binomial")}>Binomial</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px,1fr))", gap: 10 }}>
            {(distType === "normal"
              ? [["mean", "Mean (μ)"], ["std", "Std Dev (σ)"], ["x", "x value"]]
              : [["n", "Trials (n)"], ["k", "Successes (k)"], ["p", "Probability (p)"]]
            ).map(([key, label]) => (
              <div key={key}>
                <label className="cp-sub-label">{label}</label>
                <input className="cp-sub-input" value={dp[key]} onChange={e => setDp(prev => ({ ...prev, [key]: e.target.value }))} />
              </div>
            ))}
          </div>
        </>
      )}

      <div className="cp-actions">
        <button className="cp-btn-primary" onClick={calculate}>= Calculate</button>
        <button className="cp-btn-secondary" onClick={() => { setInput(""); setResult(null); setSteps([]); }}>Clear</button>
      </div>
      <ResultBox result={result} steps={steps} color={color} />
    </CalcShell>
  );
}

/* ═══════════════════════════════════════════════════════
   3. CALCULUS
   ═══════════════════════════════════════════════════════ */
function CalculusCalc() {
  const [mode, setMode] = useState("derivative");
  const [input, setInput] = useState("");
  const [lb, setLb] = useState("");
  const [ub, setUb] = useState("");
  const [lp, setLp] = useState("0");
  const [result, setResult] = useState(null);
  const [steps, setSteps] = useState([]);
  const color = "#f43f5e";

  const calculate = () => {
    let res;
    if (mode === "derivative") res = symbolicDerivative(input);
    else if (mode === "integral") res = symbolicIntegrate(input, lb, ub);
    else res = computeLimit(input, lp);
    setResult(res.result);
    setSteps(res.steps);
  };

  const handleKey = (k) => {
    if (k === "=") return calculate();
    if (k === "⌫") { setInput(p => p.slice(0, -1)); return; }
    if (k === "d/dx") { setMode("derivative"); return; }
    if (k === "∫") { setMode("integral"); return; }
    if (k === "lim") { setMode("limit"); return; }
    const map = { "x²": "x^2", "x³": "x^3", "÷": "/", "×": "*", "−": "-", "e^x": "e^x", "π": "pi" };
    setInput(p => p + (map[k] !== undefined ? map[k] : k));
  };

  return (
    <CalcShell catId="calculus">
      <div className="cp-pills">
        <button className={`cp-pill ${mode === "derivative" ? "active" : ""}`} onClick={() => setMode("derivative")}>d/dx Derivative</button>
        <button className={`cp-pill ${mode === "integral" ? "active" : ""}`} onClick={() => setMode("integral")}>∫ Integral</button>
        <button className={`cp-pill ${mode === "limit" ? "active" : ""}`} onClick={() => setMode("limit")}>lim Limit</button>
      </div>

      <input className="cp-input" value={input} onChange={e => setInput(e.target.value)}
        placeholder={mode === "derivative" ? "e.g. x^3 or sin(x) or e^x" : mode === "integral" ? "e.g. x^2 or cos(x)" : "e.g. sin(x)/x"}
        onKeyDown={e => e.key === "Enter" && calculate()} />

      {mode === "integral" && (
        <div className="cp-sub-row">
          <div className="cp-sub-field"><label className="cp-sub-label">Lower bound (a)</label><input className="cp-sub-input" value={lb} onChange={e => setLb(e.target.value)} placeholder="Leave empty for indefinite" /></div>
          <div className="cp-sub-field"><label className="cp-sub-label">Upper bound (b)</label><input className="cp-sub-input" value={ub} onChange={e => setUb(e.target.value)} placeholder="b" /></div>
        </div>
      )}
      {mode === "limit" && (
        <div style={{ marginTop: 12 }}>
          <label className="cp-sub-label">x approaches (type "inf" for ∞)</label>
          <input className="cp-sub-input" value={lp} onChange={e => setLp(e.target.value)} placeholder="0" />
        </div>
      )}

      <Keyboard keys={KEYBOARDS.calculus} onPress={handleKey} color={color} />
      <div className="cp-actions">
        <button className="cp-btn-primary" onClick={calculate}>= Calculate</button>
        <button className="cp-btn-secondary" onClick={() => { setInput(""); setResult(null); setSteps([]); }}>Clear</button>
      </div>
      <ResultBox result={result} steps={steps} color={color} />
    </CalcShell>
  );
}

/* ═══════════════════════════════════════════════════════
   4. ALGEBRA
   ═══════════════════════════════════════════════════════ */
function AlgebraCalc() {
  const [mode, setMode] = useState("solve");
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const [steps, setSteps] = useState([]);
  const color = "#f59e0b";

  const calculate = () => {
    let res;
    if (mode === "solve") res = solveAlgebra(input);
    else if (mode === "factor") res = factorPoly(input);
    else {
      try {
        const s = math.simplify(input).toString();
        res = { result: s, steps: [{ label: "Original", expr: input }, { label: "Simplified", expr: s }] };
      } catch (e) { res = { result: "Error: " + e.message, steps: [{ label: "Error", expr: e.message }] }; }
    }
    setResult(res.result);
    setSteps(res.steps);
  };

  const handleKey = (k) => {
    if (k === "=") return calculate();
    if (k === "⌫") { setInput(p => p.slice(0, -1)); return; }
    if (k === "solve") { setMode("solve"); return; }
    if (k === "factor") { setMode("factor"); return; }
    if (k === "simplify") { setMode("simplify"); return; }
    const map = { "÷": "/", "×": "*", "−": "-", "x²": "x^2", "x³": "x^3", "x^y": "x^", "√": "sqrt(", "≤": "<=", "≥": ">=" };
    setInput(p => p + (map[k] || k));
  };

  return (
    <CalcShell catId="algebra">
      <div className="cp-pills">
        <button className={`cp-pill ${mode === "solve" ? "active" : ""}`} onClick={() => setMode("solve")}>Solve</button>
        <button className={`cp-pill ${mode === "factor" ? "active" : ""}`} onClick={() => setMode("factor")}>Factor</button>
        <button className={`cp-pill ${mode === "simplify" ? "active" : ""}`} onClick={() => setMode("simplify")}>Simplify</button>
      </div>
      <input className="cp-input" value={input} onChange={e => setInput(e.target.value)}
        placeholder={mode === "solve" ? "e.g. x^2 + 5x + 6 = 0" : mode === "factor" ? "e.g. x^2 + 5x + 6" : "e.g. (x+1)^2"}
        onKeyDown={e => e.key === "Enter" && calculate()} />
      <Keyboard keys={KEYBOARDS.algebra} onPress={handleKey} color={color} />
      <div className="cp-actions">
        <button className="cp-btn-primary" onClick={calculate}>= Calculate</button>
        <button className="cp-btn-secondary" onClick={() => { setInput(""); setResult(null); setSteps([]); }}>Clear</button>
      </div>
      <ResultBox result={result} steps={steps} color={color} />
    </CalcShell>
  );
}

/* ═══════════════════════════════════════════════════════
   5. GRAPHING
   ═══════════════════════════════════════════════════════ */
function GraphingCalc() {
  const [fns, setFns] = useState([{ expr: "x^2" }, { expr: "sin(x)*3" }]);
  const [xMin, setXMin] = useState("-10");
  const [xMax, setXMax] = useState("10");
  const canvasRef = useRef(null);
  const COLORS = ["#6366f1", "#f43f5e", "#10b981", "#f59e0b", "#8b5cf6", "#06b6d4", "#ec4899", "#14b8a6"];

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const xmin = parseFloat(xMin) || -10, xmax = parseFloat(xMax) || 10;
    const ymin = -(H / W) * (xmax - xmin) / 2, ymax = (H / W) * (xmax - xmin) / 2;
    const toX = x => (x - xmin) / (xmax - xmin) * W;
    const toY = y => H - (y - ymin) / (ymax - ymin) * H;

    // Detect dark/light
    const isDark = document.querySelector(".calcpro-app")?.classList.contains("dark");
    ctx.fillStyle = isDark ? "#111215" : "#f7f8fa";
    ctx.fillRect(0, 0, W, H);

    // Grid
    ctx.strokeStyle = isDark ? "#1e2028" : "#e4e6ea";
    ctx.lineWidth = 1;
    const step = (xmax - xmin) / 10;
    for (let x = Math.ceil(xmin / step) * step; x <= xmax; x += step) { ctx.beginPath(); ctx.moveTo(toX(x), 0); ctx.lineTo(toX(x), H); ctx.stroke(); }
    for (let y = Math.ceil(ymin / step) * step; y <= ymax; y += step) { ctx.beginPath(); ctx.moveTo(0, toY(y)); ctx.lineTo(W, toY(y)); ctx.stroke(); }

    // Axes
    ctx.strokeStyle = isDark ? "#3a3f4a" : "#9ca3af";
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(toX(0), 0); ctx.lineTo(toX(0), H); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, toY(0)); ctx.lineTo(W, toY(0)); ctx.stroke();

    // Axis labels
    ctx.fillStyle = isDark ? "#5a5f6e" : "#9ca3af";
    ctx.font = "11px 'JetBrains Mono', monospace";
    for (let x = Math.ceil(xmin); x <= xmax; x++) { if (x !== 0) ctx.fillText(String(x), toX(x) - 4, toY(0) + 16); }
    for (let y = Math.ceil(ymin); y <= ymax; y++) { if (y !== 0) ctx.fillText(String(y), toX(0) + 5, toY(y) + 4); }

    // Functions
    fns.forEach((fn, idx) => {
      if (!fn.expr.trim()) return;
      ctx.strokeStyle = COLORS[idx % COLORS.length];
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      let started = false;
      for (let px = 0; px <= W; px++) {
        const x = xmin + (px / W) * (xmax - xmin);
        const y = parseAndEval(fn.expr, x);
        if (isNaN(y) || !isFinite(y) || y > ymax * 10 || y < ymin * 10) { started = false; continue; }
        if (!started) { ctx.moveTo(px, toY(y)); started = true; } else ctx.lineTo(px, toY(y));
      }
      ctx.stroke();
    });
  }, [fns, xMin, xMax]);

  useEffect(() => { draw(); }, [draw]);

  return (
    <CalcShell catId="graphing">
      <div style={{ marginBottom: 10 }}>
        {fns.map((fn, i) => (
          <div key={i} className="cp-graph-fn-row">
            <div className="cp-graph-color" style={{ background: COLORS[i % COLORS.length] }} />
            <span className="cp-graph-label">f{i + 1}:</span>
            <input className="cp-graph-input" value={fn.expr} onChange={e => { const f = [...fns]; f[i] = { ...f[i], expr: e.target.value }; setFns(f); }} placeholder="e.g. x^2" />
            {fns.length > 1 && <button className="cp-graph-remove" onClick={() => setFns(fns.filter((_, j) => j !== i))}>×</button>}
          </div>
        ))}
        <button className="cp-graph-add" onClick={() => setFns([...fns, { expr: "" }])}>+ Add function</button>
      </div>

      <div className="cp-sub-row">
        <div className="cp-sub-field"><label className="cp-sub-label">X min</label><input className="cp-sub-input" value={xMin} onChange={e => setXMin(e.target.value)} /></div>
        <div className="cp-sub-field"><label className="cp-sub-label">X max</label><input className="cp-sub-input" value={xMax} onChange={e => setXMax(e.target.value)} /></div>
      </div>

      <div className="cp-canvas-wrap" style={{ marginTop: 16 }}>
        <canvas ref={canvasRef} width={700} height={420} />
      </div>
      <div className="cp-graph-hint">Supported: <code>x^n</code> <code>sin(x)</code> <code>cos(x)</code> <code>tan(x)</code> <code>log(x)</code> <code>sqrt(x)</code> <code>abs(x)</code> <code>pi</code> <code>e</code></div>
    </CalcShell>
  );
}

/* ═══════════════════════════════════════════════════════
   6. LINEAR ALGEBRA
   ═══════════════════════════════════════════════════════ */
function LinearAlgebraCalc() {
  const [size, setSize] = useState(2);
  const [matA, setMatA] = useState([[1, 2], [3, 4]]);
  const [matB, setMatB] = useState([[5, 6], [7, 8]]);
  const [op, setOp] = useState("det");
  const [scalar, setScalar] = useState("2");
  const [result, setResult] = useState(null);
  const [steps, setSteps] = useState([]);
  const color = "#f97316";

  const resizeMat = (n) => {
    setSize(n);
    const resize = m => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => m[i]?.[j] || 0));
    setMatA(resize(matA));
    setMatB(resize(matB));
  };

  const updateCell = (mat, setMat, i, j, val) => {
    const m = mat.map(r => [...r]);
    m[i][j] = parseFloat(val) || 0;
    setMat(m);
  };

  const calculate = () => {
    const stps = [{ label: "Matrix A", expr: matA.map(r => r.join("  ")).join("\n") }];
    let res;
    switch (op) {
      case "det": {
        const d = matDet(matA);
        stps.push({ label: size === 2 ? `det = (${matA[0][0]}×${matA[1][1]}) − (${matA[0][1]}×${matA[1][0]})` : "Cofactor expansion", expr: `det(A) = ${d}` });
        res = `det(A) = ${d}`;
        break;
      }
      case "inv": {
        const inv = matInverse(matA);
        if (!inv) { res = "Not invertible (det = 0)"; stps.push({ label: "Error", expr: "det(A) = 0" }); }
        else {
          stps.push({ label: "det(A)", expr: String(matDet(matA).toFixed(4)) });
          stps.push({ label: "A⁻¹ = adj(A) / det(A)", expr: inv.map(r => r.map(v => v.toFixed(3)).join("  ")).join("\n") });
          res = inv.map(r => r.map(v => v.toFixed(3)).join("  ")).join("\n");
        }
        break;
      }
      case "transpose": {
        const tr = matA[0].map((_, i) => matA.map(r => r[i]));
        stps.push({ label: "Swap rows ↔ columns", expr: tr.map(r => r.join("  ")).join("\n") });
        res = tr.map(r => r.join("  ")).join("\n");
        break;
      }
      case "add": {
        stps.push({ label: "Matrix B", expr: matB.map(r => r.join("  ")).join("\n") });
        const sum = matA.map((r, i) => r.map((v, j) => v + matB[i][j]));
        stps.push({ label: "A + B", expr: sum.map(r => r.join("  ")).join("\n") });
        res = sum.map(r => r.join("  ")).join("\n");
        break;
      }
      case "subtract": {
        stps.push({ label: "Matrix B", expr: matB.map(r => r.join("  ")).join("\n") });
        const diff = matA.map((r, i) => r.map((v, j) => v - matB[i][j]));
        stps.push({ label: "A − B", expr: diff.map(r => r.join("  ")).join("\n") });
        res = diff.map(r => r.join("  ")).join("\n");
        break;
      }
      case "multiply": {
        stps.push({ label: "Matrix B", expr: matB.map(r => r.join("  ")).join("\n") });
        const prod = matMultiply(matA, matB);
        if (!prod) res = "Incompatible dimensions";
        else {
          stps.push({ label: "A × B", expr: prod.map(r => r.join("  ")).join("\n") });
          res = prod.map(r => r.join("  ")).join("\n");
        }
        break;
      }
      case "scalar": {
        const s = parseFloat(scalar) || 1;
        const scaled = matA.map(r => r.map(v => v * s));
        stps.push({ label: `Each element × ${s}`, expr: scaled.map(r => r.join("  ")).join("\n") });
        res = scaled.map(r => r.join("  ")).join("\n");
        break;
      }
      default: return;
    }
    setResult(res);
    setSteps(stps);
  };

  const MatGrid = ({ mat, setMat, label }) => (
    <div className="cp-matrix-wrap">
      <div className="cp-matrix-label">{label}</div>
      <div className="cp-matrix" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
        {mat.map((row, i) => row.map((val, j) => (
          <input key={`${i}-${j}`} type="number" value={val} onChange={e => updateCell(mat, setMat, i, j, e.target.value)} />
        )))}
      </div>
    </div>
  );

  return (
    <CalcShell catId="linearalgebra">
      {/* Size */}
      <div className="cp-size-row">
        <span className="cp-size-label">Size:</span>
        {[2, 3, 4, 5].map(s => <button key={s} className={`cp-size-btn ${size === s ? "active" : ""}`} onClick={() => resizeMat(s)}>{s}×{s}</button>)}
        <input type="number" value={size} onChange={e => { const v = parseInt(e.target.value); if (v >= 2 && v <= 10) resizeMat(v); }} className="cp-sub-input" style={{ width: 52, textAlign: "center", padding: "6px 0" }} />
      </div>

      {/* Operation pills */}
      <div className="cp-pills" style={{ marginBottom: 16 }}>
        {[["det", "Determinant"], ["inv", "Inverse"], ["transpose", "Transpose"], ["add", "Add"], ["subtract", "Subtract"], ["multiply", "Multiply"], ["scalar", "Scalar ×"]].map(([id, label]) => (
          <button key={id} className={`cp-pill ${op === id ? "active" : ""}`} onClick={() => setOp(id)}>{label}</button>
        ))}
      </div>

      <MatGrid mat={matA} setMat={setMatA} label="Matrix A" />
      {["add", "subtract", "multiply"].includes(op) && <div style={{ marginTop: 16 }}><MatGrid mat={matB} setMat={setMatB} label="Matrix B" /></div>}
      {op === "scalar" && (
        <div style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 10 }}>
          <label className="cp-sub-label">Scalar:</label>
          <input className="cp-sub-input" value={scalar} onChange={e => setScalar(e.target.value)} style={{ width: 80 }} />
        </div>
      )}

      <Keyboard keys={KEYBOARDS.linearalgebra} onPress={(k) => {
        if (k === "=") calculate();
        if (k === "det") setOp("det");
        if (k === "inv") setOp("inv");
        if (k === "T") setOp("transpose");
        if (k === "I") setMatA(Array.from({ length: size }, (_, i) => Array.from({ length: size }, (_, j) => i === j ? 1 : 0)));
        if (k === "scalar") setOp("scalar");
      }} color={color} />

      <div className="cp-actions">
        <button className="cp-btn-primary" onClick={calculate}>= Calculate</button>
        <button className="cp-btn-secondary" onClick={() => { setResult(null); setSteps([]); }}>Clear</button>
      </div>
      <ResultBox result={result} steps={steps} color={color} />
    </CalcShell>
  );
}

/* ═══════════════════════════════════════════════════════
   7. TRIGONOMETRY
   ═══════════════════════════════════════════════════════ */
function TrigCalc() {
  const [input, setInput] = useState("");
  const [useDeg, setUseDeg] = useState(true);
  const [result, setResult] = useState(null);
  const [steps, setSteps] = useState([]);
  const color = "#14b8a6";

  const calculate = () => {
    let expr = input.trim().toLowerCase();
    const stps = [{ label: "Input", expr: input }, { label: "Mode", expr: useDeg ? "Degrees" : "Radians" }];
    try {
      let evalExpr = expr;
      if (useDeg) {
        evalExpr = evalExpr
          .replace(/asin\(([^)]+)\)/g, (_, v) => `(Math.asin(${v})*180/Math.PI)`)
          .replace(/acos\(([^)]+)\)/g, (_, v) => `(Math.acos(${v})*180/Math.PI)`)
          .replace(/atan\(([^)]+)\)/g, (_, v) => `(Math.atan(${v})*180/Math.PI)`)
          .replace(/sin\(([^)]+)\)/g, (_, v) => `Math.sin(${v}*Math.PI/180)`)
          .replace(/cos\(([^)]+)\)/g, (_, v) => `Math.cos(${v}*Math.PI/180)`)
          .replace(/tan\(([^)]+)\)/g, (_, v) => `Math.tan(${v}*Math.PI/180)`);
      } else {
        evalExpr = evalExpr.replace(/asin/g, "Math.asin").replace(/acos/g, "Math.acos").replace(/atan/g, "Math.atan").replace(/sin/g, "Math.sin").replace(/cos/g, "Math.cos").replace(/tan/g, "Math.tan");
      }
      evalExpr = evalExpr.replace(/sinh/g, "Math.sinh").replace(/cosh/g, "Math.cosh").replace(/tanh/g, "Math.tanh").replace(/π/g, "Math.PI").replace(/pi/g, "Math.PI").replace(/\^/g, "**");
      const safeFn = new Function("Math", "return " + evalExpr);
      const res = safeFn(Math);
      const rounded = parseFloat(res.toFixed(8));
      stps.push({ label: "Result", expr: `= ${rounded}` });
      // exact value hints
      const checks = [[0, "0"], [1, "1"], [-1, "-1"], [0.5, "1/2"], [Math.sqrt(2) / 2, "√2/2"], [Math.sqrt(3) / 2, "√3/2"], [Math.sqrt(3), "√3"], [1 / Math.sqrt(3), "√3/3"]];
      for (const [v, name] of checks) { if (Math.abs(rounded - v) < 0.0001) { stps.push({ label: "Exact value", expr: name }); break; } }
      setResult(rounded);
      setSteps(stps);
    } catch (e) { setResult("Error — check format"); setSteps([...stps, { label: "Error", expr: e.message }]); }
  };

  const handleKey = (k) => {
    if (k === "=") return calculate();
    if (k === "⌫") { setInput(p => p.slice(0, -1)); return; }
    if (k === "°") { setUseDeg(true); return; }
    if (k === "rad") { setUseDeg(false); return; }
    const map = { "÷": "/", "×": "*", "−": "-", "sin": "sin(", "cos": "cos(", "tan": "tan(", "sin⁻¹": "asin(", "cos⁻¹": "acos(", "tan⁻¹": "atan(", "sinh": "sinh(", "cosh": "cosh(", "tanh": "tanh(", "π": "pi" };
    setInput(p => p + (map[k] || k));
  };

  return (
    <CalcShell catId="trigonometry">
      {/* Degree / Radian toggle */}
      <div className="cp-pills" style={{ marginBottom: 14 }}>
        <button className={`cp-pill ${useDeg ? "active" : ""}`} onClick={() => setUseDeg(true)}>Degrees °</button>
        <button className={`cp-pill ${!useDeg ? "active" : ""}`} onClick={() => setUseDeg(false)}>Radians</button>
      </div>

      <input className="cp-input" value={input} onChange={e => setInput(e.target.value)} placeholder="e.g. sin(30) or cos(60)" onKeyDown={e => e.key === "Enter" && calculate()} />
      <Keyboard keys={KEYBOARDS.trigonometry} onPress={handleKey} color={color} />
      <div className="cp-actions">
        <button className="cp-btn-primary" onClick={calculate}>= Calculate</button>
        <button className="cp-btn-secondary" onClick={() => { setInput(""); setResult(null); setSteps([]); }}>Clear</button>
      </div>

      {/* Quick reference */}
      <div className="cp-quickref">
        <div className="cp-quickref-title">Common Values</div>
        <div className="cp-quickref-grid">
          {[["sin 30°", "1/2"], ["sin 45°", "√2/2"], ["sin 60°", "√3/2"], ["cos 30°", "√3/2"], ["cos 45°", "√2/2"], ["cos 60°", "1/2"], ["tan 30°", "√3/3"], ["tan 45°", "1"], ["tan 60°", "√3"]].map(([fn, val]) => (
            <div key={fn} className="cp-qr-cell">
              <div className="cp-qr-fn">{fn}</div>
              <div className="cp-qr-val">{val}</div>
            </div>
          ))}
        </div>
      </div>

      <ResultBox result={result} steps={steps} color={color} />
    </CalcShell>
  );
}

/* ═══════════════════════════════════════════════════════
   8. PHYSICS
   ═══════════════════════════════════════════════════════ */
function PhysicsCalc() {
  const [fIdx, setFIdx] = useState(0);
  const [values, setValues] = useState([null, null, null, null]);
  const [result, setResult] = useState(null);
  const [steps, setSteps] = useState([]);
  const color = "#ef4444";
  const formula = PHYSICS_FORMULAS[fIdx];

  useEffect(() => { setValues(formula.vars.map(() => null)); setResult(null); setSteps([]); }, [fIdx]);

  const calculate = () => {
    const vals = values.map(v => (v === null || v === "") ? null : parseFloat(v));
    if (vals.filter(v => v === null).length !== 1) { setResult("Leave exactly ONE field empty"); setSteps([]); return; }
    try {
      const res = formula.solve(vals);
      setResult(`${formula.vars[res.idx]} = ${res.val.toFixed(4)}`);
      setSteps(res.steps.map(s => ({ label: "", expr: s })));
    } catch (e) { setResult("Error: " + e.message); }
  };

  return (
    <CalcShell catId="physics">
      {/* Formula pills */}
      <div className="cp-pills" style={{ marginBottom: 16 }}>
        {PHYSICS_FORMULAS.map((f, i) => <button key={i} className={`cp-pill ${fIdx === i ? "active" : ""}`} onClick={() => setFIdx(i)}>{f.name}</button>)}
      </div>

      <div className="cp-formula-card">
        <h4>{formula.name}</h4>
        <p>Fill in all fields except one — it will be solved automatically.</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px,1fr))", gap: 12 }}>
        {formula.labels.map((label, i) => (
          <div key={i}>
            <label className="cp-sub-label">{label}</label>
            <input className="cp-sub-input" type="number" value={values[i] ?? ""} onChange={e => { const v = [...values]; v[i] = e.target.value; setValues(v); }} placeholder="?" />
          </div>
        ))}
      </div>

      <div className="cp-actions">
        <button className="cp-btn-primary" onClick={calculate}>= Solve</button>
        <button className="cp-btn-secondary" onClick={() => { setValues(formula.vars.map(() => null)); setResult(null); setSteps([]); }}>Clear</button>
      </div>
      <ResultBox result={result} steps={steps} color={color} />
    </CalcShell>
  );
}

/* ═══════════════════════════════════════════════════════
   9. FINANCE
   ═══════════════════════════════════════════════════════ */
function FinanceCalc() {
  const [mode, setMode] = useState("simple");
  const [params, setParams] = useState({ P: "1000", r: "5", t: "1", n: "12", gain: "1500", cost: "1000" });
  const [result, setResult] = useState(null);
  const [steps, setSteps] = useState([]);
  const color = "#22c55e";
  const setP = (k, v) => setParams(p => ({ ...p, [k]: v }));

  const calculate = () => {
    const P = parseFloat(params.P), r = parseFloat(params.r), t2 = parseFloat(params.t), n = parseFloat(params.n);
    let res;
    switch (mode) {
      case "simple": res = calcSimpleInterest(P, r, t2); setResult(`Interest: $${res.result}\nTotal: $${res.total}`); setSteps(res.steps); break;
      case "compound": res = calcCompoundInterest(P, r, n, t2); setResult(`Interest: $${res.result}\nTotal: $${res.total}`); setSteps(res.steps); break;
      case "loan": res = calcLoanPayment(P, r, t2); setResult(`Monthly: $${res.result}\nTotal: $${res.total}\nInterest: $${res.interest}`); setSteps(res.steps); break;
      case "roi": {
        res = calcROI(parseFloat(params.gain), parseFloat(params.cost));
        setResult(res.result); setSteps(res.steps); break;
      }
      default: return;
    }
  };

  const fields = {
    simple: [["P", "Principal ($)"], ["r", "Rate (%)"], ["t", "Time (years)"]],
    compound: [["P", "Principal ($)"], ["r", "Rate (%)"], ["n", "Compounds/year"], ["t", "Time (years)"]],
    loan: [["P", "Loan Amount ($)"], ["r", "Rate (%)"], ["t", "Term (years)"]],
    roi: [["gain", "Final Value ($)"], ["cost", "Initial Cost ($)"]],
  };

  return (
    <CalcShell catId="finance">
      <div className="cp-pills" style={{ marginBottom: 16 }}>
        {[["simple", "Simple Interest"], ["compound", "Compound Interest"], ["loan", "Loan / Mortgage"], ["roi", "ROI"]].map(([id, label]) => (
          <button key={id} className={`cp-pill ${mode === id ? "active" : ""}`} onClick={() => setMode(id)}>{label}</button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px,1fr))", gap: 12 }}>
        {(fields[mode] || []).map(([key, label]) => (
          <div key={key}>
            <label className="cp-sub-label">{label}</label>
            <input className="cp-sub-input" type="number" value={params[key]} onChange={e => setP(key, e.target.value)} />
          </div>
        ))}
      </div>

      <div className="cp-actions">
        <button className="cp-btn-primary" onClick={calculate}>= Calculate</button>
        <button className="cp-btn-secondary" onClick={() => { setResult(null); setSteps([]); }}>Clear</button>
      </div>
      <ResultBox result={result} steps={steps} color={color} />
    </CalcShell>
  );
}

/* ═══════════════════════════════════════════════════════
   10. CONVERSIONS
   ═══════════════════════════════════════════════════════ */
function ConversionsCalc() {
  const [catKey, setCatKey] = useState("length");
  const [value, setValue] = useState("1");
  const [fromUnit, setFromUnit] = useState("meter");
  const [toUnit, setToUnit] = useState("foot");
  const [result, setResult] = useState(null);
  const [steps, setSteps] = useState([]);
  const color = "#3b82f6";
  const cat = CONVERSION_CATEGORIES[catKey];

  useEffect(() => { setFromUnit(cat.units[0]); setToUnit(cat.units[1] || cat.units[0]); setResult(null); setSteps([]); }, [catKey]);

  const convert = () => {
    const val = parseFloat(value);
    if (isNaN(val)) { setResult("Enter a valid number"); return; }
    const stps = [{ label: "Input", expr: `${val} ${fromUnit}` }];
    if (catKey === "temperature") {
      let res;
      if (fromUnit === "Celsius" && toUnit === "Fahrenheit") { res = val * 9 / 5 + 32; stps.push({ label: "°F = °C × 9/5 + 32", expr: `= ${res.toFixed(4)}` }); }
      else if (fromUnit === "Fahrenheit" && toUnit === "Celsius") { res = (val - 32) * 5 / 9; stps.push({ label: "°C = (°F−32) × 5/9", expr: `= ${res.toFixed(4)}` }); }
      else if (fromUnit === "Celsius" && toUnit === "Kelvin") { res = val + 273.15; stps.push({ label: "K = °C + 273.15", expr: `= ${res.toFixed(4)}` }); }
      else if (fromUnit === "Kelvin" && toUnit === "Celsius") { res = val - 273.15; stps.push({ label: "°C = K − 273.15", expr: `= ${res.toFixed(4)}` }); }
      else if (fromUnit === "Fahrenheit" && toUnit === "Kelvin") { const c = (val - 32) * 5 / 9; res = c + 273.15; stps.push({ label: "°F → °C", expr: `${c.toFixed(4)}` }, { label: "°C → K", expr: `${res.toFixed(4)}` }); }
      else if (fromUnit === "Kelvin" && toUnit === "Fahrenheit") { const c = val - 273.15; res = c * 9 / 5 + 32; stps.push({ label: "K → °C", expr: `${c.toFixed(4)}` }, { label: "°C → °F", expr: `${res.toFixed(4)}` }); }
      else res = val;
      stps.push({ label: "Result", expr: `${res.toFixed(4)} ${toUnit}` });
      setResult(`${res.toFixed(4)} ${toUnit}`);
    } else {
      const baseVal = val * cat.toBase[fromUnit];
      const converted = baseVal / cat.toBase[toUnit];
      stps.push({ label: "To base unit", expr: `${val} × ${cat.toBase[fromUnit]} = ${baseVal.toFixed(6)}` });
      stps.push({ label: `To ${toUnit}`, expr: `${baseVal.toFixed(6)} ÷ ${cat.toBase[toUnit]} = ${converted.toFixed(6)}` });
      setResult(`${converted.toFixed(6)} ${toUnit}`);
    }
    setSteps(stps);
  };

  return (
    <CalcShell catId="conversions">
      {/* Category pills */}
      <div className="cp-pills" style={{ marginBottom: 16 }}>
        {Object.entries(CONVERSION_CATEGORIES).map(([key, c]) => (
          <button key={key} className={`cp-pill ${catKey === key ? "active" : ""}`} onClick={() => setCatKey(key)}>{c.label}</button>
        ))}
      </div>

      <div className="cp-sub-row" style={{ alignItems: "flex-end" }}>
        <div className="cp-sub-field">
          <label className="cp-sub-label">Value</label>
          <input className="cp-sub-input" type="number" value={value} onChange={e => setValue(e.target.value)} style={{ fontSize: 20 }} />
        </div>
        <div className="cp-sub-field">
          <label className="cp-sub-label">From</label>
          <select className="cp-select" value={fromUnit} onChange={e => setFromUnit(e.target.value)}>
            {cat.units.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
        <span className="cp-arrow-sep">→</span>
        <div className="cp-sub-field">
          <label className="cp-sub-label">To</label>
          <select className="cp-select" value={toUnit} onChange={e => setToUnit(e.target.value)}>
            {cat.units.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
      </div>

      <Keyboard keys={KEYBOARDS.conversions} onPress={(k) => {
        if (k === "=") { convert(); return; }
        if (k === "⌫") { setValue(p => p.slice(0, -1)); return; }
        if (k === "÷" || k === "×" || k === "−") return;
        setValue(prev => (prev === "0" ? k : prev + k));
      }} color={color} />

      <div className="cp-actions">
        <button className="cp-btn-primary" onClick={convert}>= Convert</button>
        <button className="cp-btn-secondary" onClick={() => { setValue("1"); setResult(null); setSteps([]); }}>Clear</button>
      </div>
      <ResultBox result={result} steps={steps} color={color} />
    </CalcShell>
  );
}
