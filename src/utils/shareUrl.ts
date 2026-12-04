export function getProductShareUrl(resourceId: string): string {
  if (typeof window === 'undefined') {
    return `#/product/${encodeURIComponent(resourceId)}`;
  }
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#/product/${encodeURIComponent(resourceId)}`;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
