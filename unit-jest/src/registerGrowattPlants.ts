// Copied from heliofi_frontend src/lib/registerGrowattPlants.ts (+ extractErrorMessage from src/lib/errors.ts).
// Refactor for testability, behaviour unchanged:
//   1. createAsset is injected (dependency injection) instead of imported from the axios API layer.
//   2. AxiosError instanceof checks became shape checks on err.response, so no axios dependency.
//   3. The five identical onProgress({...}) blocks became one report(phase) helper.

export const GROWATT_RATE_LIMIT_RETRY_MS = 60_000
export const DEFAULT_CFE_TARIFF = '1D'

export interface HttpError {
  response?: { status?: number; data?: unknown }
}

export interface GrowattAssetPayload {
  inverter_brand: 'GROWATT'
  growatt_credential: string
  growatt_plant_id: string
  inverter_serial: string
  status: 'ACTIVE'
  interconnection_date: null
  cfe_tariff: string
}

export interface GrowattPlantFailure {
  plantId: string
  message: string
}

export interface GrowattBatchResult<Asset> {
  created: Asset[]
  failed: GrowattPlantFailure[]
}

export type GrowattBatchPhase = 'creating' | 'waiting_rate_limit'

export interface GrowattBatchProgress {
  phase: GrowattBatchPhase
  /** 1-based index of the plant currently being processed */
  current: number
  total: number
  createdCount: number
  failedCount: number
  plantId: string
}

function isRateLimited(err: unknown): boolean {
  return (err as HttpError)?.response?.status === 429
}

export function extractErrorMessage(err: unknown, fallbackKey: string, t: (key: string) => string): string {
  const data = (err as HttpError)?.response?.data
  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>
    if (typeof record.detail === 'string') return record.detail
    if (typeof record.message === 'string') return record.message
    for (const value of Object.values(record)) {
      if (Array.isArray(value) && typeof value[0] === 'string') return value[0]
    }
  }
  return t(fallbackKey)
}

export async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms))
}

/** Sequential POSTs — continue on failure; one ~60s retry on 429 per plant. */
export async function registerGrowattPlants<Asset>(options: {
  credentialId: string
  plantIds: string[]
  createAsset: (payload: GrowattAssetPayload) => Promise<Asset>
  cfeTariff?: string
  t: (key: string) => string
  delayMs?: number
  sleepFn?: (ms: number) => Promise<void>
  onProgress?: (progress: GrowattBatchProgress) => void
}): Promise<GrowattBatchResult<Asset>> {
  const {
    credentialId,
    plantIds,
    createAsset,
    cfeTariff = DEFAULT_CFE_TARIFF,
    t,
    delayMs = GROWATT_RATE_LIMIT_RETRY_MS,
    sleepFn = sleep,
    onProgress,
  } = options

  const created: Asset[] = []
  const failed: GrowattPlantFailure[] = []
  const total = plantIds.length

  for (let i = 0; i < plantIds.length; i++) {
    const plantId = plantIds[i]
    const current = i + 1
    let retried = false
    const report = (phase: GrowattBatchPhase) => onProgress?.({
      phase, current, total, createdCount: created.length, failedCount: failed.length, plantId,
    })

    report('creating')

    for (;;) {
      try {
        const asset = await createAsset({
          inverter_brand: 'GROWATT',
          growatt_credential: credentialId,
          growatt_plant_id: plantId,
          inverter_serial: `GROWATT-${plantId}`,
          status: 'ACTIVE',
          interconnection_date: null,
          cfe_tariff: cfeTariff,
        })
        created.push(asset)
        report('creating')
        break
      } catch (err) {
        if (isRateLimited(err) && !retried) {
          retried = true
          report('waiting_rate_limit')
          await sleepFn(delayMs)
          report('creating')
          continue
        }
        failed.push({
          plantId,
          message: isRateLimited(err)
            ? t('assets.growatt_rate_limit')
            : extractErrorMessage(err, 'assets.create_error_generic', t),
        })
        report('creating')
        break
      }
    }
  }

  return { created, failed }
}

/** Backend placeholders for incomplete Growatt OSS plants. */
export function hasPendingLocationOrCapacity(asset: {
  latitude: number
  longitude: number
  installed_capacity_kw: number
}): boolean {
  return (
    (asset.latitude === 0 && asset.longitude === 0)
    || asset.installed_capacity_kw === 0
  )
}
