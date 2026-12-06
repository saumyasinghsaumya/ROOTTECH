import type { WeatherData } from '../../src/types/agri.ts';

interface CachedWeatherEntry {
  data: WeatherData;
  expiresAt: number;
}

const WEATHER_CACHE = new Map<string, CachedWeatherEntry>();
const CACHE_TTL_MS = 15 * 60 * 1000;

async function fetchWithRetry(
  url: string,
  retries = 3,
  baseDelayMs = 800,
  timeoutMs = 10000
): Promise<Response> {
  let lastError: unknown;

  for (let attempt = 0; attempt < retries; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });

      // Retry only on transient gateway/server errors
      if ([502, 503, 504].includes(res.status) && attempt < retries - 1) {
        await new Promise((r) => setTimeout(r, baseDelayMs * (attempt + 1)));
        continue;
      }

      return res;
    } catch (err) {
      lastError = err;
      if (attempt < retries - 1) {
        await new Promise((r) => setTimeout(r, baseDelayMs * (attempt + 1)));
      }
    } finally {
      clearTimeout(timeout);
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('Open-Meteo request failed after retries.');
}

export async function fetchOpenMeteoWeather(
  lat: number,
  lon: number,
  locationLabel: string
): Promise<WeatherData> {
  const safeLat = Math.max(-90, Math.min(90, Number(lat)));
  const safeLon = Math.max(-180, Math.min(180, Number(lon)));
  if (Number.isNaN(safeLat) || Number.isNaN(safeLon)) {
    throw new Error('Invalid coordinates supplied for weather lookup.');
  }

  const cacheKey = `${safeLat.toFixed(2)},${safeLon.toFixed(2)}`;
  const cached = WEATHER_CACHE.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return {
      ...cached.data,
      locationLabel: locationLabel || cached.data.locationLabel,
      fromCache: true,
    };
  }

  const params = new URLSearchParams({
    latitude: safeLat.toFixed(4),
    longitude: safeLon.toFixed(4),
    current:
      'temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,is_day',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,et0_fao_evapotranspiration',
    past_days: '3',
    forecast_days: '7',
    timezone: 'Asia/Kolkata',
  });

  const apiUrl = new URL('/v1/forecast', 'https://api.open-meteo.com');
  apiUrl.search = params.toString();
  const url = apiUrl.toString();

  try {
    const res = await fetchWithRetry(url);

    if (!res.ok) {
      throw new Error(`Open-Meteo API responded with status ${res.status}`);
    }

    const raw = (await res.json()) as {
      current?: {
        temperature_2m?: number;
        relative_humidity_2m?: number;
        precipitation?: number;
        weather_code?: number;
        wind_speed_10m?: number;
        is_day?: number;
      };
      daily?: {
        time?: string[];
        weather_code?: number[];
        temperature_2m_max?: number[];
        temperature_2m_min?: number[];
        precipitation_sum?: number[];
        precipitation_probability_max?: number[];
        et0_fao_evapotranspiration?: number[];
      };
    };

    const times = raw.daily?.time || [];
    // Compute today's YYYY-MM-DD in Asia/Kolkata to match the API timezone
    const todayStr = new Date().toLocaleDateString('en-CA', {
      timeZone: 'Asia/Kolkata',
    });

    let past3DaysRainMm = 0;
    const forecastDaily: WeatherData['daily'] = [];

    for (let i = 0; i < times.length; i++) {
      const dStr = times[i];
      const precip = Number(raw.daily?.precipitation_sum?.[i] ?? 0);
      if (dStr < todayStr) {
        past3DaysRainMm += precip;
      } else {
        forecastDaily.push({
          date: dStr,
          tempMaxC: Number(raw.daily?.temperature_2m_max?.[i] ?? 0),
          tempMinC: Number(raw.daily?.temperature_2m_min?.[i] ?? 0),
          precipitationMm: precip,
          precipitationProbPct: Number(
            raw.daily?.precipitation_probability_max?.[i] ?? 0
          ),
          weatherCode: Number(raw.daily?.weather_code?.[i] ?? 0),
          et0Mm:
            raw.daily?.et0_fao_evapotranspiration?.[i] != null
              ? Number(raw.daily.et0_fao_evapotranspiration[i])
              : undefined,
        });
      }
    }

    const nextTwo = forecastDaily.slice(0, 2);
    const next48hRainMm = Number(
      nextTwo.reduce((acc, d) => acc + d.precipitationMm, 0).toFixed(1)
    );
    const next48hRainProbPct = nextTwo.reduce(
      (max, d) => Math.max(max, d.precipitationProbPct),
      0
    );

    const data: WeatherData = {
      lat: safeLat,
      lon: safeLon,
      locationLabel:
        locationLabel || `${safeLat.toFixed(2)}, ${safeLon.toFixed(2)}`,
      current: {
        temperatureC: Number(raw.current?.temperature_2m ?? 0),
        humidityPct: Number(raw.current?.relative_humidity_2m ?? 0),
        precipitationMm: Number(raw.current?.precipitation ?? 0),
        windSpeedKmh: Number(raw.current?.wind_speed_10m ?? 0),
        weatherCode: Number(raw.current?.weather_code ?? 0),
        isDay: Boolean(raw.current?.is_day ?? 1),
      },
      past3DaysRainMm: Number(past3DaysRainMm.toFixed(1)),
      next48hRainMm,
      next48hRainProbPct,
      daily: forecastDaily,
      fetchedAt: new Date().toISOString(),
      source: 'open-meteo',
      fromCache: false,
    };

    WEATHER_CACHE.set(cacheKey, {
      data,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });

    return data;
  } catch (error) {
    // Serve stale cached data if Open-Meteo is down (e.g., persistent 502)
    if (cached) {
      return {
        ...cached.data,
        locationLabel: locationLabel || cached.data.locationLabel,
        fromCache: true,
      };
    }
    throw error;
  }
}
