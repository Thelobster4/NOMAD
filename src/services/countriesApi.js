import { COUNTRIES } from '../data/countries';

// REST Countries v5 requires an API key. The bundled snapshot keeps Discover
// usable immediately, even when the user has not created a REST Countries account.
const API_BASE_URL = 'https://api.restcountries.com/countries/v5';
const API_KEY = process.env.EXPO_PUBLIC_REST_COUNTRIES_API_KEY?.trim();
const PAGE_SIZE = 100;
const REQUEST_TIMEOUT_MS = 10000;
const MAX_PAGES = 5;
const RESPONSE_FIELDS = [
  'names.common',
  'codes.alpha_2',
  'capitals',
  'currencies',
  'languages',
  'region',
  'subregion',
].join(',');

function flagFromCode(code) {
  if (!code || code.length !== 2) return '🌍';
  return String.fromCodePoint(
    ...[...code.toUpperCase()].map((character) => 127463 + character.charCodeAt(0) - 65),
  );
}

function normalizeLanguages(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map((language) => {
      if (typeof language === 'string') return language;
      return language?.name || language?.english_name || language?.native_name || '';
    })
    .filter(Boolean);
}

function normalizeCapital(value) {
  if (!Array.isArray(value) || value.length === 0) return '';
  const primary = value.find((capital) => capital?.attributes?.primary) || value[0];
  return typeof primary === 'string' ? primary : primary?.name || '';
}

function normalizeApiCountry(record) {
  const cca2 = record?.codes?.alpha_2 || '';
  const currencyEntries = Object.entries(record?.currencies || {});
  const [currencyCode, currencyValue] = currencyEntries[0] || ['', null];

  return {
    cca2,
    name: record?.names?.common || 'Unknown destination',
    capital: normalizeCapital(record?.capitals),
    currencyCode,
    currencyName: typeof currencyValue === 'string' ? currencyValue : currencyValue?.name || '',
    region: record?.region || 'Other',
    subregion: record?.subregion || record?.region || 'Other',
    flag: flagFromCode(cca2),
    languages: normalizeLanguages(record?.languages),
    source: 'api',
  };
}

function mergeApiRecords(apiRecords) {
  const apiByCode = new Map(
    apiRecords
      .map(normalizeApiCountry)
      .filter((country) => country.cca2)
      .map((country) => [country.cca2, country]),
  );

  const merged = COUNTRIES.map((offlineCountry) => {
    const liveCountry = apiByCode.get(offlineCountry.cca2);
    if (!liveCountry) return offlineCountry;

    return {
      ...offlineCountry,
      ...liveCountry,
      capital: liveCountry.capital || offlineCountry.capital,
      currencyCode: liveCountry.currencyCode || offlineCountry.currencyCode,
      currencyName: liveCountry.currencyName || offlineCountry.currencyName,
      region: liveCountry.region || offlineCountry.region,
      subregion: liveCountry.subregion || offlineCountry.subregion,
      flag: liveCountry.flag || offlineCountry.flag,
      languages: liveCountry.languages.length ? liveCountry.languages : offlineCountry.languages,
      source: 'api',
    };
  });

  const localCodes = new Set(merged.map((country) => country.cca2));
  apiByCode.forEach((country, code) => {
    if (!localCodes.has(code)) merged.push(country);
  });

  return merged.sort((first, second) => first.name.localeCompare(second.name));
}

async function requestPage(offset, signal) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const forwardAbort = () => controller.abort();
  signal?.addEventListener('abort', forwardAbort, { once: true });

  try {
    const query = `limit=${PAGE_SIZE}&offset=${offset}&response_fields=${encodeURIComponent(RESPONSE_FIELDS)}`;
    const response = await fetch(`${API_BASE_URL}?${query}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        Accept: 'application/json',
      },
      signal: controller.signal,
    });

    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new Error('The country service returned an unreadable response.');
    }

    if (!response.ok) {
      const message = payload?.errors?.[0]?.message || payload?.message || `HTTP ${response.status}`;
      throw new Error(message);
    }

    const objects = payload?.data?.objects;
    if (!Array.isArray(objects)) throw new Error('Unexpected REST Countries response format.');

    return { objects, meta: payload?.data?.meta || {} };
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener('abort', forwardAbort);
  }
}

export async function fetchCountries(signal) {
  if (!API_KEY) {
    return {
      countries: COUNTRIES,
      source: 'offline',
      apiCount: 0,
      errorMessage: null,
      infoMessage: 'Offline world catalogue. Add a REST Countries API key to enrich destination details with live data.',
    };
  }

  const records = [];

  try {
    let offset = 0;
    for (let page = 0; page < MAX_PAGES; page += 1) {
      const result = await requestPage(offset, signal);
      records.push(...result.objects);

      if (!result.meta.more || result.objects.length === 0) break;
      offset = Number.isFinite(result.meta.offset)
        ? result.meta.offset + (result.meta.count || result.objects.length)
        : offset + result.objects.length;
    }

    return {
      countries: mergeApiRecords(records),
      source: records.length ? 'api' : 'offline',
      apiCount: records.length,
      errorMessage: null,
      infoMessage: null,
    };
  } catch (error) {
    return {
      countries: COUNTRIES,
      source: 'offline',
      apiCount: 0,
      errorMessage: error?.name === 'AbortError'
        ? 'The country service took too long to respond. The offline world catalogue is displayed.'
        : `Country service unavailable: ${error?.message || 'unknown error'}. The offline world catalogue is displayed.`,
      infoMessage: null,
    };
  }
}
