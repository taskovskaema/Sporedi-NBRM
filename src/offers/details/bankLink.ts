import type { Bank } from '@/api/types';

const HTTPS_HOST = /^https:\/\/([a-z0-9.-]+)(?::\d+)?(?:[/?#]|$)/i;

export function httpsHost(url: string | null): string | null {
  const host = url === null ? undefined : HTTPS_HOST.exec(url.trim())?.[1];
  return host ? host.toLowerCase().replace(/\.$/, '') : null;
}

const withoutWww = (host: string): string => host.replace(/^www\./, '');

export function bankOfferLink(
  url: string | null,
  bank: Pick<Bank, 'websiteUrl' | 'loansUrl' | 'depositsUrl'> | undefined,
): string | null {
  const host = httpsHost(url);
  if (url === null || host === null || bank === undefined) {
    return null;
  }
  const bankDomains = [bank.websiteUrl, bank.loansUrl, bank.depositsUrl]
    .map(httpsHost)
    .filter((domain) => domain !== null)
    .map(withoutWww);
  const offerHost = withoutWww(host);
  const belongsToBank = bankDomains.some(
    (domain) => offerHost === domain || offerHost.endsWith(`.${domain}`),
  );
  return belongsToBank ? url.trim() : null;
}
