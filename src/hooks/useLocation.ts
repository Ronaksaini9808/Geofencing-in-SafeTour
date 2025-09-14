import { useState, useEffect } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Tables } from '@/integrations/supabase/types'
import { useAuth } from '@/hooks/useAuth'
import { useIncidents } from '@/hooks/useIncidents'
import { useToast } from '@/hooks/use-toast'

type TouristLocation = Tables<'tourist_locations'>
type UnsafeZone = Tables<'unsafe_zones'>

export const useLocation = () => {
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [unsafeZones, setUnsafeZones] = useState<UnsafeZone[]>([])
  const [isTracking, setIsTracking] = useState(false)
  const [locationHistory, setLocationHistory] = useState<TouristLocation[]>([])
  const { user, profile } = useAuth()
  const { createGeoFenceViolation } = useIncidents()
  const { toast } = useToast()

  useEffect(() => {
    if (user && profile?.role === 'tourist') {
      startLocationTracking()
      fetchUnsafeZones()
    }
    
    return () => {
      stopLocationTracking()
    }
  }, [user, profile])

  const fetchUnsafeZones = async () => {
    try {
      const { data, error } = await supabase
        .from('unsafe_zones')
        .select('*')

      if (error) throw error
      setUnsafeZones(data || [])
    } catch (error) {
      console.error('Error fetching unsafe zones:', error)
    }
  }

  const getCurrentPosition = (): Promise<{ lat: number; lng: number }> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported'))
        return
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          }
          resolve(location)
        },
        (error) => {
          reject(error)
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      )
    })
  }

  const saveLocationToDatabase = async (location: { lat: number; lng: number }) => {
    if (!user) return

    try {
      const { error } = await supabase
        .from('tourist_locations')
        .insert({
          tourist_id: user.id,
          location,
          timestamp: new Date().toISOString()
        })

      if (error) throw error
    } catch (error) {
      console.error('Error saving location:', error)
    }
  }

  const checkGeofenceViolation = async (location: { lat: number; lng: number }) => {
    for (const zone of unsafeZones) {
      const coordinates = zone.coordinates as { lat: number; lng: number }[]
      if (isPointInPolygon(location, coordinates)) {
        toast({
          title: "⚠️ Warning",
          description: `You have entered ${zone.name}. This area has ${zone.risk_level} risk level.`,
          variant: "destructive"
        })
        
        await createGeoFenceViolation({
          ...location,
          address: zone.name
        })
        break
      }
    }
  }

  const isPointInPolygon = (point: { lat: number; lng: number }, polygon: { lat: number; lng: number }[]) => {
    const x = point.lat
    const y = point.lng
    let inside = false

    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const xi = polygon[i].lat
      const yi = polygon[i].lng
      const xj = polygon[j].lat
      const yj = polygon[j].lng

      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) {
        inside = !inside
      }
    }

    return inside
  }

  const startLocationTracking = async () => {
    if (isTracking) return

    try {
      const location = await getCurrentPosition()
      setCurrentLocation(location)
      setIsTracking(true)

      // Save initial location
      await saveLocationToDatabase(location)
      await checkGeofenceViolation(location)

      // Start watching position
      const watchId = navigator.geolocation.watchPosition(
        async (position) => {
          const newLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          }
          
          setCurrentLocation(newLocation)
          await saveLocationToDatabase(newLocation)
          await checkGeofenceViolation(newLocation)
        },
        (error) => {
          console.error('Location error:', error)
          toast({
            title: "Location Error",
            description: "Unable to track your location. Please check your settings.",
            variant: "destructive"
          })
        },
        {
          enableHighAccuracy: true,
          timeout: 30000,
          maximumAge: 60000
        }
      )

      // Store watch ID for cleanup
      ;(window as any).locationWatchId = watchId
    } catch (error) {
      console.error('Error starting location tracking:', error)
      toast({
        title: "Location Error",
        description: "Unable to access your location. Please enable location services.",
        variant: "destructive"
      })
    }
  }

  const stopLocationTracking = () => {
    if ((window as any).locationWatchId) {
      navigator.geolocation.clearWatch((window as any).locationWatchId)
      ;(window as any).locationWatchId = null
    }
    setIsTracking(false)
  }

  const getLocationHistory = async () => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('tourist_locations')
        .select('*')
        .eq('tourist_id', user.id)
        .order('timestamp', { ascending: false })
        .limit(100)

      if (error) throw error
      setLocationHistory(data || [])
    } catch (error) {
      console.error('Error fetching location history:', error)
    }
  }

  const reverseGeocode = async (lat: number, lng: number): Promise<string> => {
    try {
      // Using a free geocoding service (you can replace with Google Maps API if you have a key)
      const response = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`
      )
      const data = await response.json()
      return data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`
    } catch (error) {
      return `${lat.toFixed(4)}, ${lng.toFixed(4)}`
    }
  }

  return {
    currentLocation,
    unsafeZones,
    isTracking,
    locationHistory,
    startLocationTracking,
    stopLocationTracking,
    getCurrentPosition,
    getLocationHistory,
    reverseGeocode,
    checkGeofenceViolation
  }
}