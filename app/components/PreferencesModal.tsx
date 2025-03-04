'use client'

import { useState } from 'react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Slider } from '@/components/ui/slider'
import { MultiSelect } from '@/components/ui/multi-select'
import { Button } from '@/components/ui/button'
import type { PreferenceSettings } from '../../types'

export function PreferencesModal({ 
  isOpen, 
  onCloseAction, 
  preferences,
  selectedInterests = [], 
  onSaveAction,
  onInterestsChangeAction,
  availableInterests 
}: {
  isOpen: boolean
  onCloseAction: () => void
  preferences: PreferenceSettings
  selectedInterests?: string[]
  onSaveAction: (prefs: PreferenceSettings) => void
  onInterestsChangeAction?: (interests: string[]) => void
  availableInterests: string[]
}) {
  const [localPrefs, setLocalPrefs] = useState(preferences)
  const [localInterests, setLocalInterests] = useState(selectedInterests)

  return (
    <Dialog open={isOpen} onOpenChange={onCloseAction}>
      <DialogContent>
        <div className="space-y-6">
          <h2 className="text-2xl font-bold">Match Preferences</h2>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Age Range</label>
              <div className="flex items-center space-x-4">
                <input
                  type="number"
                  value={localPrefs.min_age}
                  onChange={(e) => setLocalPrefs({
                    ...localPrefs,
                    min_age: parseInt(e.target.value)
                  })}
                  className="w-20"
                />
                <span>to</span>
                <input
                  type="number"
                  value={localPrefs.max_age}
                  onChange={(e) => setLocalPrefs({
                    ...localPrefs,
                    max_age: parseInt(e.target.value)
                  })}
                  className="w-20"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Maximum Distance (km)</label>
              <Slider
                value={[localPrefs.max_distance]}
                onValueChange={([value]) => setLocalPrefs({
                  ...localPrefs,
                  max_distance: value
                })}
                min={1}
                max={500}
              />
            </div>

            <div>
              <label className="text-sm font-medium">Interested In</label>
              <MultiSelect
                options={['he/him', 'she/her', 'they/them']}
                selected={localPrefs.preferred_pronouns}
                onChange={(values) => setLocalPrefs({
                  ...localPrefs,
                  preferred_pronouns: values
                })}
              />
            </div>

            <div>
              <label className="text-sm font-medium">Preferred Activities</label>
              <MultiSelect
                options={availableInterests}
                selected={localInterests}
                onChange={(values) => {
                  setLocalInterests(values)
                  onInterestsChangeAction?.(values)
                }}
              />
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <Button variant="outline" onClick={onCloseAction}>Cancel</Button>
            <Button onClick={() => {
              onSaveAction(localPrefs)
              onCloseAction()
            }}>Save Preferences</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
} 