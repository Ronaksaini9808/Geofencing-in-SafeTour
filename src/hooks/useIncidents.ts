import { useState, useEffect } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Tables } from '@/integrations/supabase/types'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/use-toast'

type Incident = Tables<'incidents'>
type Profile = Tables<'profiles'>

// Location type for the JSON field
export type Location = {
  lat: number
  lng: number
  address?: string
}

export const useIncidents = () => {
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loading, setLoading] = useState(true)
  const { user, profile } = useAuth()
  const { toast } = useToast()

  useEffect(() => {
    if (user) {
      fetchIncidents()
      subscribeToIncidents()
    }
  }, [user])

  const fetchIncidents = async () => {
    try {
      let query = supabase.from('incidents').select('*')
      
      // If tourist, only show their incidents
      if (profile?.role === 'tourist') {
        query = query.eq('tourist_id', user?.id)
      }
      
      const { data, error } = await query.order('created_at', { ascending: false })
      
      if (error) throw error
      setIncidents(data || [])
    } catch (error) {
      console.error('Error fetching incidents:', error)
      toast({
        title: "Error",
        description: "Failed to fetch incidents",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const subscribeToIncidents = () => {
    let channel = supabase.channel('incidents')
    
    if (profile?.role === 'tourist') {
      // Subscribe only to user's incidents
      channel = channel
        .on('postgres_changes', 
          { 
            event: '*', 
            schema: 'public', 
            table: 'incidents',
            filter: `tourist_id=eq.${user?.id}`
          }, 
          (payload) => {
            handleRealtimeChange(payload)
          }
        )
    } else {
      // Admin sees all incidents
      channel = channel
        .on('postgres_changes', 
          { 
            event: '*', 
            schema: 'public', 
            table: 'incidents' 
          }, 
          (payload) => {
            handleRealtimeChange(payload)
          }
        )
    }
    
    channel.subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }

  const handleRealtimeChange = (payload: any) => {
    switch (payload.eventType) {
      case 'INSERT':
        setIncidents(prev => [payload.new, ...prev])
        if (payload.new.type === 'sos') {
          toast({
            title: "🚨 Emergency Alert",
            description: `New SOS from ${payload.new.location?.address || 'Unknown location'}`,
            variant: "destructive"
          })
        }
        break
      case 'UPDATE':
        setIncidents(prev => 
          prev.map(incident => 
            incident.id === payload.new.id ? payload.new : incident
          )
        )
        break
      case 'DELETE':
        setIncidents(prev => 
          prev.filter(incident => incident.id !== payload.old.id)
        )
        break
    }
  }

  const createIncident = async (incidentData: Omit<Incident, 'id' | 'created_at' | 'updated_at' | 'tourist_id'>) => {
    if (!user) return null

    try {
      const { data, error } = await supabase
        .from('incidents')
        .insert({
          ...incidentData,
          tourist_id: user.id
        })
        .select()
        .single()

      if (error) throw error

      toast({
        title: "Success",
        description: "Incident reported successfully",
      })

      return data
    } catch (error: any) {
      toast({
        title: "Error", 
        description: error.message,
        variant: "destructive"
      })
      return null
    }
  }

  const updateIncident = async (id: string, updates: Partial<Incident>) => {
    try {
      const { data, error } = await supabase
        .from('incidents')
        .update({ 
          ...updates, 
          updated_at: new Date().toISOString(),
          ...(updates.status === 'resolved' && { resolved_at: new Date().toISOString(), resolved_by: user?.id })
        })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      toast({
        title: "Success",
        description: "Incident updated successfully",
      })

      return data
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      })
      return null
    }
  }

  const sendSOS = async (location: { lat: number; lng: number; address?: string }) => {
    return createIncident({
      type: 'sos',
      title: '🚨 Emergency SOS',
      description: 'Emergency assistance requested',
      location,
      status: 'active',
      priority: 'critical',
      resolved_at: null,
      resolved_by: null
    })
  }

  const reportIncident = async (
    title: string, 
    description: string, 
    location: { lat: number; lng: number; address?: string },
    priority: 'low' | 'medium' | 'high' = 'medium'
  ) => {
    return createIncident({
      type: 'report',
      title,
      description,
      location,
      status: 'active',
      priority,
      resolved_at: null,
      resolved_by: null
    })
  }

  const createGeoFenceViolation = async (location: { lat: number; lng: number; address?: string }) => {
    return createIncident({
      type: 'geo_fence_violation',
      title: '⚠️ Restricted Area Entry',
      description: 'Tourist entered a restricted or unsafe zone',
      location,
      status: 'active',
      priority: 'high',
      resolved_at: null,
      resolved_by: null
    })
  }

  return {
    incidents,
    loading,
    createIncident,
    updateIncident,
    sendSOS,
    reportIncident,
    createGeoFenceViolation,
    refetch: fetchIncidents
  }
}