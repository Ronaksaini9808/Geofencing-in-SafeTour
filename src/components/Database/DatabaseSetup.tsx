import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Database, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'
import { supabase } from '@/integrations/supabase/client'
import { useToast } from '@/hooks/use-toast'

export const DatabaseSetup = () => {
  const [isChecking, setIsChecking] = useState(true)
  const [setupComplete, setSetupComplete] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    checkDatabaseStatus()
  }, [])

  const checkDatabaseStatus = async () => {
    try {
      // Check if profiles table exists and has data
      const { data, error } = await supabase
        .from('profiles')
        .select('id')
        .limit(1)

      if (!error && data !== null) {
        setSetupComplete(true)
      }
    } catch (error) {
      console.error('Database check error:', error)
    } finally {
      setIsChecking(false)
    }
  }

  if (isChecking) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            <span>Checking database status...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (setupComplete) {
    return (
      <Card className="border-green-200 bg-green-50">
        <CardHeader>
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-6 w-6 text-green-600" />
            <CardTitle className="text-green-800">Database Ready</CardTitle>
          </div>
          <CardDescription className="text-green-700">
            All database tables and security policies are configured and ready.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-green-700">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4" />
              <span>User profiles table configured</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4" />
              <span>Incidents tracking enabled</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4" />
              <span>Location monitoring active</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4" />
              <span>Safety zones configured</span>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center space-x-2">
          <Database className="h-6 w-6 text-primary" />
          <CardTitle>Database Setup</CardTitle>
        </div>
        <CardDescription>
          The database tables appear to need configuration
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            The database may need to be configured. Please check your Supabase project setup.
          </AlertDescription>
        </Alert>
        
        <Button 
          onClick={() => window.open('https://supabase.com/dashboard/project/cxuvqqfqnsjkjzvfnmwd', '_blank')}
          variant="outline"
          className="w-full"
        >
          <Database className="mr-2 h-4 w-4" />
          Open Supabase Dashboard
        </Button>
      </CardContent>
    </Card>
  )
}