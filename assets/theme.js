// Apply a saved theme before paint. Storage may be disabled for local files.
try {
  const accent = localStorage.getItem('youxin-accent');
  if (accent) document.documentElement.dataset.accent = accent;
  const saved = localStorage.getItem('youxin-theme');
  if (saved === 'dark' || saved === 'light') document.documentElement.dataset.theme = saved;
} catch (_) {}
