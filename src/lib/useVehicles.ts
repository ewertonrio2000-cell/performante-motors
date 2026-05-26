import { useEffect, useState } from 'react'
import type { Vehicle } from '@/data/vehicles'
import type { PublicAgency } from '@/types/database'
import { fetchAgency, fetchVehicles, fetchVehicleById } from './api'

type State<T> = { data: T | null; loading: boolean; error: Error | null }

export function useVehicles() {
  const [state, setState] = useState<State<Vehicle[]>>({ data: null, loading: true, error: null })
  useEffect(() => {
    let alive = true
    fetchVehicles()
      .then((data) => alive && setState({ data, loading: false, error: null }))
      .catch((err) => alive && setState({ data: null, loading: false, error: err instanceof Error ? err : new Error(String(err)) }))
    return () => { alive = false }
  }, [])
  return state
}

export function useVehicle(id: string | undefined) {
  const [state, setState] = useState<State<Vehicle>>({ data: null, loading: true, error: null })
  useEffect(() => {
    if (!id) {
      setState({ data: null, loading: false, error: new Error('Missing vehicle id') })
      return
    }
    let alive = true
    fetchVehicleById(id)
      .then((data) => alive && setState({ data, loading: false, error: null }))
      .catch((err) => alive && setState({ data: null, loading: false, error: err instanceof Error ? err : new Error(String(err)) }))
    return () => { alive = false }
  }, [id])
  return state
}

export function useAgency() {
  const [state, setState] = useState<State<PublicAgency>>({ data: null, loading: true, error: null })
  useEffect(() => {
    let alive = true
    fetchAgency()
      .then((data) => alive && setState({ data, loading: false, error: null }))
      .catch((err) => alive && setState({ data: null, loading: false, error: err instanceof Error ? err : new Error(String(err)) }))
    return () => { alive = false }
  }, [])
  return state
}
