import {useCallback, useState} from 'react';
import {BIHAR_DISTRICTS, type BiharDistrictInfo} from '../data/biharData.ts';

export interface DetectedLocationResult {
  lat: number;
  lon: number;
  matchedDistrict: BiharDistrictInfo;
  matchedBlock: string;
  localityName: string;
  distanceToBiharKm: number;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function findNearestBiharDistrict(lat: number, lon: number): {
  district: BiharDistrictInfo;
  distanceKm: number;
} {
  let best = BIHAR_DISTRICTS[0];
  let bestDist = Infinity;
  for (const d of BIHAR_DISTRICTS) {
    const dist = haversineKm(lat, lon, d.lat, d.lon);
    if (dist < bestDist) {
      bestDist = dist;
      best = d;
    }
  }
  return {district: best, distanceKm: Math.round(bestDist)};
}

async function tryReverseGeocodeLocality(lat: number, lon: number): Promise<string> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return '';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
        lat
      )}&longitude=${encodeURIComponent(lon)}&localityLanguage=en`,
      {signal: controller.signal}
    );
    if (!res.ok) return '';
    const data = (await res.json()) as {
      locality?: string;
      city?: string;
      principalSubdivision?: string;
    };
    const parts = [data.locality, data.city].filter(
      (v, i, arr): v is string => Boolean(v && v.trim()) && arr.indexOf(v) === i
    );
    return parts.join(', ');
  } catch {
    return '';
  } finally {
    clearTimeout(timer);
  }
}

export function useCurrentLocation() {
  const supported =
    typeof navigator !== 'undefined' && 'geolocation' in navigator;

  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<DetectedLocationResult | null>(null);

  const detectLocation = useCallback(async (): Promise<DetectedLocationResult | null> => {
    if (!supported) {
      setError('GPS location is not supported in this browser. Please select your district manually.');
      return null;
    }

    setLocating(true);
    setError(null);

    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000,
        });
      });

      const lat = Number(pos.coords.latitude.toFixed(5));
      const lon = Number(pos.coords.longitude.toFixed(5));
      const {district, distanceKm} = findNearestBiharDistrict(lat, lon);
      const localityName = await tryReverseGeocodeLocality(lat, lon);

      const result: DetectedLocationResult = {
        lat,
        lon,
        matchedDistrict: district,
        matchedBlock: district.blocks[0],
        localityName: localityName || district.blocks[0],
        distanceToBiharKm: distanceKm,
      };
      setLastResult(result);
      return result;
    } catch (err) {
      const geoErr = err as GeolocationPositionError;
      if (geoErr?.code === 1) {
        setError('Location permission denied. You can still select your Bihar district and block manually.');
      } else if (geoErr?.code === 2) {
        setError('GPS signal unavailable right now. Please select your district manually.');
      } else if (geoErr?.code === 3) {
        setError('Location request timed out. Please try again or pick your district manually.');
      } else {
        setError('Unable to detect location. Please select your district manually.');
      }
      return null;
    } finally {
      setLocating(false);
    }
  }, [supported]);

  return {
    supported,
    locating,
    error,
    setError,
    lastResult,
    detectLocation,
  };
}
