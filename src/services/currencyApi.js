// Frankfurter API v2 provides indicative reference exchange rates without an API key.
// These are not guaranteed bank, card-network or cash-exchange rates.
const FRANKFURTER_BASE_URL = 'https://api.frankfurter.dev/v2';
const REQUEST_TIMEOUT_MS = 10000;

export async function fetchCurrencyRate(from, to) {
  if (!from || !to) throw new Error('Select both currencies.');
  if (from === to) return { rate: 1, date: null, from, to };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(
      `${FRANKFURTER_BASE_URL}/rate/${encodeURIComponent(from)}/${encodeURIComponent(to)}`,
      { signal: controller.signal }
    );

    if (!response.ok) {
      throw new Error(`Exchange rate unavailable (${response.status}).`);
    }

    const data = await response.json();
    if (typeof data.rate !== 'number' || !Number.isFinite(data.rate)) {
      throw new Error('The currency API returned an invalid rate.');
    }

    return { rate: data.rate, date: data.date || null, from, to };
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error('Exchange-rate request timed out. Please try again.');
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}
