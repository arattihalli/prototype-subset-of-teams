"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Settings, Users, Palette, Shield, Bell, Trash2, Edit, X, Check } from "lucide-react"
import { cn } from "@/lib/utils"

interface TeamType {
  id: string
  name: string
  description: string
  color: string
  icon: string
  isDefault: boolean
  createdAt: string
  teamCount: number
}

const defaultTeamTypes: TeamType[] = [
  {
    id: "department",
    name: "Department",
    description: "Large organizational units that group related functions and teams together",
    color: "bg-blue-500",
    icon: "🏢",
    isDefault: true,
    createdAt: "2024-01-01",
    teamCount: 3,
  },
  {
    id: "pillar",
    name: "Pillar",
    description: "Cross-functional teams focused on specific product areas or technical domains",
    color: "bg-green-500",
    icon: "🏛️",
    isDefault: true,
    createdAt: "2024-01-01",
    teamCount: 3,
  },
  {
    id: "feature",
    name: "Feature",
    description: "Small, focused teams working on specific features or components",
    color: "bg-purple-500",
    icon: "⚡",
    isDefault: true,
    createdAt: "2024-01-01",
    teamCount: 8,
  },
  {
    id: "guild",
    name: "Guild",
    description: "Communities of practice that share knowledge and best practices across teams",
    color: "bg-orange-500",
    icon: "🎯",
    isDefault: true,
    createdAt: "2024-01-01",
    teamCount: 1,
  },
  {
    id: "collective",
    name: "Collective",
    description: "Temporary or project-based groups that come together for specific initiatives",
    color: "bg-pink-500",
    icon: "🤝",
    isDefault: true,
    createdAt: "2024-01-01",
    teamCount: 1,
  },
]

const colorOptions = [
  { name: "Blue", value: "bg-blue-500", preview: "bg-blue-100 border-blue-200" },
  { name: "Green", value: "bg-green-500", preview: "bg-green-100 border-green-200" },
  { name: "Purple", value: "bg-purple-500", preview: "bg-purple-100 border-purple-200" },
  { name: "Orange", value: "bg-orange-500", preview: "bg-orange-100 border-orange-200" },
  { name: "Pink", value: "bg-pink-500", preview: "bg-pink-100 border-pink-200" },
  { name: "Red", value: "bg-red-500", preview: "bg-red-100 border-red-200" },
  { name: "Yellow", value: "bg-yellow-500", preview: "bg-yellow-100 border-yellow-200" },
  { name: "Indigo", value: "bg-indigo-500", preview: "bg-indigo-100 border-indigo-200" },
  { name: "Teal", value: "bg-teal-500", preview: "bg-teal-100 border-teal-200" },
  { name: "Slate", value: "bg-slate-500", preview: "bg-slate-100 border-slate-200" },
]

const iconOptions = [
  "🏢",
  "🏛️",
  "⚡",
  "🎯",
  "🤝",
  "🚀",
  "💡",
  "🔧",
  "📊",
  "🎨",
  "🛡️",
  "⭐",
  "🔥",
  "💎",
  "🌟",
  "🎪",
  "🎭",
  "🎨",
  "🎵",
  "🎲",
]

interface TeamsSettingsModalProps {
  isOpen: boolean
  onClose: () => void
}

export function TeamsSettingsModal({ isOpen, onClose }: TeamsSettingsModalProps) {
  const [teamTypes, setTeamTypes] = useState<TeamType[]>(defaultTeamTypes)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingType, setEditingType] = useState<TeamType | null>(null)
  const [activeTab, setActiveTab] = useState("team-types")

  const [newTeamType, setNewTeamType] = useState({
    name: "",
    description: "",
    color: "bg-blue-500",
    icon: "🏢",
  })

  const handleCreateTeamType = () => {
    if (!newTeamType.name.trim()) return

    const teamType: TeamType = {
      id: newTeamType.name.toLowerCase().replace(/\s+/g, "-"),
      name: newTeamType.name,
      description: newTeamType.description,
      color: newTeamType.color,
      icon: newTeamType.icon,
      isDefault: false,
      createdAt: new Date().toISOString().split("T")[0],
      teamCount: 0,
    }

    setTeamTypes([...teamTypes, teamType])
    setNewTeamType({ name: "", description: "", color: "bg-blue-500", icon: "🏢" })
    setShowCreateForm(false)
  }

  const handleEditTeamType = (teamType: TeamType) => {
    setEditingType(teamType)
    setNewTeamType({
      name: teamType.name,
      description: teamType.description,
      color: teamType.color,
      icon: teamType.icon,
    })
    setShowCreateForm(true)
  }

  const handleUpdateTeamType = () => {
    if (!editingType || !newTeamType.name.trim()) return

    setTeamTypes(teamTypes.map((type) => (type.id === editingType.id ? { ...type, ...newTeamType } : type)))

    setEditingType(null)
    setNewTeamType({ name: "", description: "", color: "bg-blue-500", icon: "🏢" })
    setShowCreateForm(false)
  }

  const handleDeleteTeamType = (id: string) => {
    setTeamTypes(teamTypes.filter((type) => type.id !== id))
  }

  const handleCancelForm = () => {
    setShowCreateForm(false)
    setEditingType(null)
    setNewTeamType({ name: "", description: "", color: "bg-blue-500", icon: "🏢" })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Teams Settings
          </DialogTitle>
          <DialogDescription>Manage your team types, permissions, and organizational settings.</DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="team-types" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Team Types
            </TabsTrigger>
            <TabsTrigger value="appearance" className="flex items-center gap-2">
              <Palette className="h-4 w-4" />
              Appearance
            </TabsTrigger>
            <TabsTrigger value="permissions" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Permissions
            </TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Notifications
            </TabsTrigger>
          </TabsList>

          <div className="mt-6 overflow-y-auto max-h-[60vh]">
            <TabsContent value="team-types" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">Team Types</h3>
                  <p className="text-sm text-slate-600">Define the different types of teams in your organization</p>
                </div>
                <Button onClick={() => setShowCreateForm(true)} disabled={showCreateForm}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Team Type
                </Button>
              </div>

              {showCreateForm && (
                <Card className="border-2 border-dashed border-blue-200 bg-blue-50">
                  <CardHeader>
                    <CardTitle className="text-lg">{editingType ? "Edit Team Type" : "Create New Team Type"}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input
                          id="name"
                          placeholder="e.g., Squad, Tribe, Chapter"
                          value={newTeamType.name}
                          onChange={(e) => setNewTeamType({ ...newTeamType, name: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Icon</Label>
                        <div className="flex flex-wrap gap-2">
                          {iconOptions.map((icon) => (
                            <button
                              key={icon}
                              type="button"
                              onClick={() => setNewTeamType({ ...newTeamType, icon })}
                              className={cn(
                                "w-10 h-10 rounded-md border-2 flex items-center justify-center text-lg hover:bg-slate-50",
                                newTeamType.icon === icon ? "border-blue-500 bg-blue-50" : "border-slate-200",
                              )}
                            >
                              {icon}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        placeholder="Describe the purpose and characteristics of this team type..."
                        value={newTeamType.description}
                        onChange={(e) => setNewTeamType({ ...newTeamType, description: e.target.value })}
                        rows={3}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Color</Label>
                      <div className="flex flex-wrap gap-2">
                        {colorOptions.map((color) => (
                          <button
                            key={color.value}
                            type="button"
                            onClick={() => setNewTeamType({ ...newTeamType, color: color.value })}
                            className={cn(
                              "w-12 h-12 rounded-md border-2 flex items-center justify-center",
                              color.preview,
                              newTeamType.color === color.value ? "border-slate-400" : "border-slate-200",
                            )}
                          >
                            <div className={cn("w-6 h-6 rounded-full", color.value)} />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-4">
                      <Button onClick={editingType ? handleUpdateTeamType : handleCreateTeamType}>
                        <Check className="mr-2 h-4 w-4" />
                        {editingType ? "Update" : "Create"} Team Type
                      </Button>
                      <Button variant="outline" onClick={handleCancelForm}>
                        <X className="mr-2 h-4 w-4" />
                        Cancel
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {teamTypes.map((teamType) => (
                  <Card key={teamType.id} className="relative group hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", teamType.color)}>
                            <span className="text-lg">{teamType.icon}</span>
                          </div>
                          <div>
                            <CardTitle className="text-base">{teamType.name}</CardTitle>
                            <div className="flex items-center gap-2 mt-1">
                              {teamType.isDefault && (
                                <Badge variant="secondary" className="text-xs">
                                  Default
                                </Badge>
                              )}
                              <span className="text-xs text-slate-500">{teamType.teamCount} teams</span>
                            </div>
                          </div>
                        </div>

                        {!teamType.isDefault && (
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleEditTeamType(teamType)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-red-600 hover:text-red-700"
                              onClick={() => handleDeleteTeamType(teamType.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-slate-600 leading-relaxed">{teamType.description}</p>
                      <div className="mt-3 text-xs text-slate-500">
                        Created {new Date(teamType.createdAt).toLocaleDateString()}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="appearance" className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold">Appearance Settings</h3>
                <p className="text-sm text-slate-600">Customize the look and feel of your Teams app</p>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Theme</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Dark Mode</Label>
                      <p className="text-sm text-slate-600">Switch to dark theme</p>
                    </div>
                    <Button variant="outline">Coming Soon</Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Compact View</Label>
                      <p className="text-sm text-slate-600">Show more teams in less space</p>
                    </div>
                    <Button variant="outline">Coming Soon</Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="permissions" className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold">Permission Settings</h3>
                <p className="text-sm text-slate-600">Control who can create and manage teams</p>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Team Creation</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Allow all users to create teams</Label>
                      <p className="text-sm text-slate-600">Anyone can create new teams</p>
                    </div>
                    <Button variant="outline">Configure</Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Require approval for new teams</Label>
                      <p className="text-sm text-slate-600">New teams need admin approval</p>
                    </div>
                    <Button variant="outline">Configure</Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notifications" className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold">Notification Settings</h3>
                <p className="text-sm text-slate-600">Manage how you receive updates about teams</p>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Email Notifications</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>New team member notifications</Label>
                      <p className="text-sm text-slate-600">Get notified when someone joins your teams</p>
                    </div>
                    <Button variant="outline">Configure</Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Team updates</Label>
                      <p className="text-sm text-slate-600">Receive updates about team changes</p>
                    </div>
                    <Button variant="outline">Configure</Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </Tabs>

        <div className="flex justify-end pt-4 border-t">
          <Button onClick={onClose}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
