import { useState, useEffect } from 'react';

/** Slow effective types that suggest user may benefit from reduced data */
const SLOW_EFFECTIVE_TYPES = ['2g', '3g', 'slow-2g'] as const;

/** Downlink threshold (Mbps) below which we consider connection data-saving worthy */
const SLOW_DOWNLINK_MBPS = 1;

function getConnection(): Navigator['connection'] | undefined {
  if (typeof navigator === 'undefined') return undefined;
  return (
    navigator.connection ??
    (navigator as Navigator & { mozConnection?: Navigator['connection'] }).mozConnection ??
    (navigator as Navigator & { webkitConnection?: Navigator['connection'] }).webkitConnection
  );
}

function isSlowConnection(conn: NonNullable<Navigator['connection']>): boolean {
  // saveData is the strongest signal: user explicitly asked for less data
  if (conn.saveData === true) return true;

  const et = conn.effectiveType?.toLowerCase();
  if (et && (SLOW_EFFECTIVE_TYPES as readonly string[]).includes(et)) return true;

  // Very low downlink often indicates metered/slow network
  if (typeof conn.downlink === 'number' && conn.downlink > 0 && conn.downlink < SLOW_DOWNLINK_MBPS) {
    return true;
  }

  return false;
}

/**
 * React hook that detects when the user has Data Saver / Low Data Mode enabled
 * (or is on a slow/expensive network) so you can swap to low-data alternatives.
 *
 * - Uses the Network Information API when available (saveData, effectiveType, downlink).
 * - Falls back to a heuristic (e.g. cookieEnabled) only when the API is absent.
 * - Safe for SSR: returns false on the server and updates in the client effect.
 *
 * @returns true when reduced data is preferred (use thumbnails, summaries, etc.)
 *
 * @example
 * const isDataSaver = usePrefersReducedData();
 * <Image src={isDataSaver ? product.thumb : product.full} alt={product.name} />
 */
export function usePrefersReducedData(): boolean {
  const [isDataSaver, setIsDataSaver] = useState(false);

  useEffect(() => {
    const conn = getConnection();

    if (conn) {
      const check = () => setIsDataSaver(isSlowConnection(conn));
      check();
      conn.addEventListener('change', check);
      return () => conn.removeEventListener('change', check);
    }

    // Fallback when Network Information API is not available (Safari, older browsers).
    // Data Saver / Lite mode sometimes disables or restricts cookies; use as a weak hint only.
    if (typeof navigator !== 'undefined' && typeof navigator.cookieEnabled === 'boolean') {
      setIsDataSaver(!navigator.cookieEnabled);
    }
  }, []);

  return isDataSaver;
}
