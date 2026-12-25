function callback(url:string) {
  if (url.length > 2048) return null;
  try {
    const u = new URL(url);
    if (u.protocol !== 'zenith:' || u.hostname !== 'sign-in' ||
        u.username || u.password || u.port || !['','/'].includes(u.pathname)) return null;
    return u;
  } catch { return null; }
}

export function linkError(url:string):string|null {
  const u = callback(url);
  if (!u) return null;
  for (const p of [u.searchParams, new URLSearchParams(u.hash.slice(1))]) {
    if (p.has('error') || p.has('error_code') || p.has('error_description'))
      return 'This link expired or could not be verified. Request a fresh email on this device.';
  }
  if (u.searchParams.has('code') && !validCode(u) || u.hash.includes('access_token='))
    return 'Unsupported email link. Request a new link from this installation of Zenith.';
  return null;
}

function validCode(u:URL) {
  const codes = u.searchParams.getAll('code');
  return codes.length === 1 && /^[a-zA-Z0-9_-]{8,512}$/.test(codes[0] ?? '') ? (codes[0] ?? null) : null;
}

export function recoveryCode(url:string):string|null {
  const u = callback(url);
  return u && !linkError(url) ? validCode(u) : null;
}

export function recoveryMessage(err:unknown, stage:'request'|'verify'|'save') {
  const e = err as {code?:string;status?:number;message?:string};
  if (e?.status === 429 || e?.code === 'over_email_send_rate_limit')
    return 'Too many attempts. Wait before trying again and check your latest email.';
  if (e?.status === 0 || /network request failed|failed to fetch/i.test(e?.message ?? ''))
    return 'Check your connection and try again.';
  if (e?.code === 'same_password') return 'Choose a password different from your current one.';
  if (e?.code === 'weak_password') return 'Choose a stronger password with more characters and a mix of letters, numbers and symbols.';
  if (e?.code === 'email_address_not_authorized') return 'Email delivery is restricted. Contact Zenith support.';
  if (stage === 'request') return 'Could not request a recovery email. Try again later.';
  if (stage === 'save') return 'Could not update your password. If this continues, request a fresh link.';
  return 'Link verification failed. Request a new email and open the latest link on this device.';
}
