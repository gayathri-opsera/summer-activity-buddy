// MIT License — Summer Activity Buddy
import { db } from '../data-layer/db'
import { encrypt, decrypt } from './cryptoService'

const CACHE_TTL_MS = 24 * 60 * 60 * 1000 // 24 hours

export interface WeatherDay {
  date: string
  maxTemp: number // Celsius
  minTemp: number
  precipitationMm: number
  weatherCode: number
}

export interface WeatherForecast {
  city: string
  days: WeatherDay[]
  fetchedAt: number
}

function cityToSlug(city: string): string {
  return city
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
}

/** Encrypt city/region and store in WeatherCache */
export async function saveCity(city: string): Promise<void> {
  const slug = cityToSlug(city)
  const encrypted = await encrypt(city)
  const now = Date.now()
  await db.weatherCache.put({
    id: `city-${slug}`,
    city: encrypted,
    forecastJson: '',
    fetchedAt: now,
    expiresAt: now + CACHE_TTL_MS,
  })
}

/** Retrieve and decrypt the stored city name */
export async function getSavedCity(): Promise<string | null> {
  const records = await db.weatherCache.where('id').startsWith('city-').toArray()
  if (records.length === 0) return null
  try {
    return await decrypt(records[0].city)
  } catch {
    return null
  }
}

/** Fetch 3-day weather forecast from Open-Meteo (no GPS, city name only) */
export async function fetchWeatherForecast(city: string): Promise<WeatherForecast | null> {
  const slug = cityToSlug(city)
  const cacheKey = `forecast-${slug}`

  // Check cache
  const cached = await db.weatherCache.get(cacheKey)
  if (cached && cached.expiresAt > Date.now() && cached.forecastJson) {
    const parsed = JSON.parse(cached.forecastJson) as WeatherForecast
    return parsed
  }

  try {
    // Step 1: Geocode city name to lat/lon
    const geoResp = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
    )
    if (!geoResp.ok) return null
    const geoData = await geoResp.json()
    const loc = geoData?.results?.[0]
    if (!loc) return null

    // Step 2: Fetch 3-day forecast
    const wxResp = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code&timezone=auto&forecast_days=3`
    )
    if (!wxResp.ok) return null
    const wxData = await wxResp.json()

    const days: WeatherDay[] = wxData.daily.time.map((date: string, i: number) => ({
      date,
      maxTemp: wxData.daily.temperature_2m_max[i],
      minTemp: wxData.daily.temperature_2m_min[i],
      precipitationMm: wxData.daily.precipitation_sum[i],
      weatherCode: wxData.daily.weather_code[i],
    }))

    const forecast: WeatherForecast = { city, days, fetchedAt: Date.now() }

    // Cache for 24h
    await db.weatherCache.put({
      id: cacheKey,
      city: slug,
      forecastJson: JSON.stringify(forecast),
      fetchedAt: Date.now(),
      expiresAt: Date.now() + CACHE_TTL_MS,
    })

    return forecast
  } catch {
    return null // Gracefully degrade when offline or API error
  }
}

/** Returns true if the weather code indicates adverse outdoor conditions */
export function isAdverseWeather(weatherCode: number, maxTempC: number): boolean {
  const isRain = weatherCode >= 61 && weatherCode <= 99
  const isExtremeHeat = maxTempC > 35
  return isRain || isExtremeHeat
}

/** Purge expired weather cache entries */
export async function purgeExpiredCache(): Promise<void> {
  const now = Date.now()
  const expired = await db.weatherCache.where('expiresAt').below(now).primaryKeys()
  await db.weatherCache.bulkDelete(expired as string[])
}
