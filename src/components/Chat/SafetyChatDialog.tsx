import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { MessageCircle } from 'lucide-react'
import { EmergencyChat } from './EmergencyChat'

export const SafetyChatDialog = () => {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <div className="transition-smooth hover:shadow-primary cursor-pointer">
          <div className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 rounded-lg bg-primary/10">
                <MessageCircle className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Safety Chat</h3>
                <p className="text-sm text-muted-foreground">
                  Chat with emergency support
                </p>
              </div>
            </div>
          </div>
        </div>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] h-[600px] p-0">
        <DialogHeader className="p-6 pb-4">
          <DialogTitle className="flex items-center space-x-2">
            <MessageCircle className="h-5 w-5 text-primary" />
            <span>Emergency Safety Chat</span>
          </DialogTitle>
          <DialogDescription>
            Connect with emergency support agents for immediate assistance
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 px-6 pb-6">
          <EmergencyChat />
        </div>
      </DialogContent>
    </Dialog>
  )
}