import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { AlertTriangle, MapPin } from 'lucide-react'
import { useIncidents } from '@/hooks/useIncidents'
import { useLocation } from '@/hooks/useLocation'

export const ReportIncidentDialog = () => {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium')
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const { reportIncident } = useIncidents()
  const { currentLocation, reverseGeocode } = useLocation()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentLocation || !title.trim() || !description.trim()) return

    setIsSubmitting(true)
    try {
      const address = await reverseGeocode(currentLocation.lat, currentLocation.lng)
      await reportIncident(title, description, {
        ...currentLocation,
        address
      }, priority)
      
      // Reset form
      setTitle('')
      setDescription('')
      setPriority('medium')
      setOpen(false)
    } catch (error) {
      console.error('Error reporting incident:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <div className="transition-smooth hover:shadow-primary cursor-pointer">
          <div className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 rounded-lg bg-primary/10">
                <AlertTriangle className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Report Incident</h3>
                <p className="text-sm text-muted-foreground">
                  Report safety concerns or incidents
                </p>
              </div>
            </div>
          </div>
        </div>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5 text-primary" />
            <span>Report Incident</span>
          </DialogTitle>
          <DialogDescription>
            Report a safety concern or incident. Your location will be automatically included.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title">Incident Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Brief description of the incident"
              required
            />
          </div>
          
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide detailed information about the incident"
              rows={3}
              required
            />
          </div>
          
          <div>
            <Label htmlFor="priority">Priority Level</Label>
            <Select value={priority} onValueChange={(value: 'low' | 'medium' | 'high') => setPriority(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low - General concern</SelectItem>
                <SelectItem value="medium">Medium - Safety issue</SelectItem>
                <SelectItem value="high">High - Urgent attention needed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {currentLocation && (
            <div className="flex items-center space-x-2 text-sm text-muted-foreground bg-muted p-2 rounded">
              <MapPin className="h-4 w-4" />
              <span>Location: {currentLocation.lat.toFixed(4)}, {currentLocation.lng.toFixed(4)}</span>
            </div>
          )}
          
          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || !currentLocation}>
              {isSubmitting ? 'Reporting...' : 'Report Incident'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}