'use client';

import { useState, useCallback, useRef } from 'react';

interface Props {
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
  shaderSlug: string;
}

export default function ShaderControls({ iframeRef, shaderSlug }: Props) {
  const [playing, setPlaying] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  const togglePlay = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe?.contentWindow) return;
    iframe.contentWindow.postMessage({ type: playing ? 'pause' : 'play' }, '*');
    setPlaying(!playing);
  }, [playing, iframeRef]);

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current?.closest('[data-shader-container]') || iframeRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      el.requestFullscreen();
    }
  }, [iframeRef]);

  const resetShader = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe?.contentWindow) return;
    iframe.contentWindow.postMessage({ type: 'reset' }, '*');
  }, [iframeRef]);

  const takeScreenshot = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    try {
      const canvas = iframe.contentDocument?.querySelector('canvas');
      if (canvas) {
        const link = document.createElement('a');
        link.download = `${shaderSlug}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      }
    } catch {
      // cross-origin
    }
  }, [iframeRef, shaderSlug]);

  const copyEmbed = useCallback(() => {
    const code = `<iframe src="${window.location.origin}/shaders/${shaderSlug}.html" width="800" height="600" frameborder="0"></iframe>`;
    navigator.clipboard.writeText(code);
  }, [shaderSlug]);

  const buttons = [
    { label: playing ? 'Pause' : 'Play', icon: playing ? '⏸' : '▶', action: togglePlay, key: 'Space' },
    { label: 'Fullscreen', icon: '⛶', action: toggleFullscreen, key: 'F' },
    { label: 'Reset', icon: '↺', action: resetShader, key: 'R' },
    { label: 'Screenshot', icon: '📷', action: takeScreenshot, key: 'S' },
    { label: 'Copy Embed', icon: '⟨/⟩', action: copyEmbed, key: 'C' },
  ];

  return (
    <div ref={containerRef} className="flex items-center gap-1">
      {buttons.map((btn) => (
        <button
          key={btn.label}
          onClick={btn.action}
          className="glass flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs text-[var(--prism-text-muted)] transition-colors hover:text-[var(--prism-text)]"
          title={`${btn.label} (${btn.key})`}
        >
          <span>{btn.icon}</span>
          <span className="hidden sm:inline">{btn.label}</span>
        </button>
      ))}
    </div>
  );
}
