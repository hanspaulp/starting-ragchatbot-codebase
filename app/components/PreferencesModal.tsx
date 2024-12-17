'use client'

import { useState } from 'react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Slider } from '@/components/ui/slider'
import { MultiSelect } from '@/components/ui/multi-select'
import { Button } from '@/components/ui/button'
import type { PreferenceSettings } from '../../types'

export function PreferencesModal({ 
  isOpen, 
  onClose, 
  preferences, 
  onSave,
  availableInterests 
}: {
  isOpen: boolean
  onClose: () => void
  preferences: PreferenceSettings
  onSave: (prefs: PreferenceSettings) => void
  availableInterests: string[]
}) {
  const [localPrefs, setLocalPrefs] = useState(preferences)

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <div className="space-y-6">
          <h2 className="text-2xl font-bold">Match Preferences</h2>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Age Range</label>
              <div className="flex items-center space-x-4">
                <input
                  type="number"
                  value={localPrefs.ageRange.min}
                  onChange={(e) => setLocalPrefs({
                    ...localPrefs,
                    ageRange: { ...localPrefs.ageRange, min: parseInt(e.target.value) }
                  })}
                  className="w-20"
                />
                <span>to</span>
                <input
                  type="number"
                  value={localPrefs.ageRange.max}
                  onChange={(e) => setLocalPrefs({
                    ...localPrefs,
                    ageRange: { ...localPrefs.ageRange, max: parseInt(e.target.value) }
                  })}
                  className="w-20"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Maximum Distance (km)</label>
              <Slider
                value={[localPrefs.maxDistance]}
                onValueChange={([value]) => setLocalPrefs({
                  ...localPrefs,
                  maxDistance: value
                })}
                min={1}
                max={500}
              />
            </div>

            <div>
              <label className="text-sm font-medium">Interested In</label>
              <MultiSelect
                options={['he/him', 'she/her', 'they/them']}
                selected={localPrefs.lookingFor}
                onChange={(values) => setLocalPrefs({
                  ...localPrefs,
                  lookingFor: values
                })}
              />
            </div>

            <div>
              <label className="text-sm font-medium">Preferred Activities</label>
              <MultiSelect
                options={availableInterests}
                selected={localPrefs.interests}
                onChange={(values) => setLocalPrefs({
                  ...localPrefs,
                  interests: values
                })}
              />
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={() => {
              onSave(localPrefs)
              onClose()
            }}>Save Preferences</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
} 