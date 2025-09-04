"use client"
import { useState } from "react"
import type React from "react"

import { Bell, ChevronRight, Cog, ExternalLink, Grid3X3, HelpCircle, MessageSquare, Plus, Search, Users, User, CheckCircle2, LayoutGrid, List, MoreHorizontal, Columns, Goal, CheckCircle, Shield, ChevronDown } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

// Import the supervisory data at the top
import {
  teams,
  teamsData,
  departments,
  jobTitles,
  teamsPeople,
  teamMembers,
  teamAgents,
  teamLinks,
  supervisoryTeams,
  supervisoryTeamMembers,
  supervisoryTeamAgents,
  supervisoryTeamLinks,
  users,
} from "@/lib/teams-data"

// Import the TeamsSettingsModal component at the top:
import { TeamsSettingsModal } from "@/components/teams-settings-modal"

// Declare the missing components
function TeamListView({ onTeamClick }: { onTeamClick: (teamId: string) => void }) {
  return (
    <div className="space-y-4">
      {teams.map((team) => (
        <div
          key={team.id}
          className="flex items-center justify-between p-4 bg-white hover:bg-slate-50 cursor-pointer"
          onClick={() => onTeamClick(team.id)}
        >
          <div className="flex items-center gap-3">
            <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center", team.iconBg)}>
              <Users className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold">{team.name}</h3>
                {team.verified && <CheckCircle2 className="h-6 w-6 text-blue-500" />}
              </div>
              <p className="text-sm text-slate-600">{team.memberCount} members</p>
            </div>
          </div>
          <Button variant="ghost" size="icon">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      ))}
    </div>
  )
}

function TeamCardView({ onTeamClick }: { onTeamClick: (teamId: string) => void }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {teams.map((team) => (
        <Card
          key={team.id}
          className="bg-white cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => onTeamClick(team.id)}
        >
          <CardContent className="p-4 space-y-3">
            <div className="flex items-start justify-between">
              <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center", team.iconBg)}>
                <Users className="h-6 w-6 text-white" />
              </div>
              <div className="flex items-center">
                <div className="flex -space-x-2">
                  {team.members.map((member, index) => (
                    <Avatar key={member.id} className="h-6 w-6 border-2 border-white">
                      <AvatarImage src={member.avatar || "/placeholder.svg"} />
                      <AvatarFallback className="text-xs">{String.fromCharCode(65 + index)}</AvatarFallback>
                    </Avatar>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1">
                <h3 className="font-semibold">{team.name}</h3>
                {team.verified && <CheckCircle2 className="h-6 w-6 text-blue-500" />}
              </div>
              <p className="text-sm text-slate-600">{team.memberCount} members</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

// Update TeamHierarchyView to show the original cross-functional hierarchy
function TeamHierarchyView({ onTeamClick }: { onTeamClick: (teamId: string) => void }) {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(["root"]))
  const [viewMode, setViewMode] = useState<"tree" | "graph">("tree")

  // Create a virtual root team for all departments
  const rootTeam = {
    id: "root",
    name: "Organization",
    description: "Root organization containing all departments",
    verified: true,
    type: "Organization",
    parentId: null,
    members: [],
    isOpsTeam: false,
    iconColor: "bg-slate-600",
    emoji: "🏢",
  }

  // Build hierarchy structure using the original cross-functional teams
  const buildHierarchy = () => {
    const teamMap = new Map()

    // Add root team
    teamMap.set("root", { ...rootTeam, children: [] })

    // Add all teams to map
    teams.forEach((team) => {
      teamMap.set(team.id, { ...team, children: [] })
    })

    // Build parent-child relationships
    teams.forEach((team) => {
      if (team.type === "Department") {
        // Departments are children of root
        teamMap.get("root").children.push(teamMap.get(team.id))
      } else if (team.parentId && teamMap.has(team.parentId)) {
        // Other teams follow their parentId
        teamMap.get(team.parentId).children.push(teamMap.get(team.id))
      }
    })

    return teamMap.get("root")
  }

  const toggleNode = (nodeId: string) => {
    const newExpanded = new Set(expandedNodes)
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId)
    } else {
      newExpanded.add(nodeId)
    }
    setExpandedNodes(newExpanded)
  }

  const hierarchy = buildHierarchy()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Team Hierarchy - Cross Functional</h2>
          <p className="text-sm text-slate-600">
            Cross-functional teams organized by departments, pillars, and features
          </p>
        </div>
        <div className="flex items-center rounded-md border bg-white p-0.5">
          <Button
            size="sm"
            variant={viewMode === "tree" ? "secondary" : "ghost"}
            onClick={() => setViewMode("tree")}
            className="h-8"
          >
            <List className="mr-2 h-4 w-4" />
            Tree
          </Button>
          <Button
            size="sm"
            variant={viewMode === "graph" ? "secondary" : "ghost"}
            onClick={() => setViewMode("graph")}
            className="h-8"
          >
            <LayoutGrid className="mr-2 h-4 w-4" />
            Graph
          </Button>
        </div>
      </div>

      <Card className="bg-white">
        <CardContent className="p-6">
          {viewMode === "tree" ? (
            <div className="space-y-2">
              <TreeNode
                team={hierarchy}
                level={0}
                isExpanded={expandedNodes.has(hierarchy.id)}
                onToggle={toggleNode}
                onTeamClick={onTeamClick}
                expandedNodes={expandedNodes}
              />
            </div>
          ) : (
            <TreeGraphView hierarchy={hierarchy} onTeamClick={onTeamClick} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// Add the TreeNode component back
function TreeNode({
  team,
  level,
  isExpanded,
  onToggle,
  onTeamClick,
  expandedNodes,
}: {
  team: any
  level: number
  isExpanded: boolean
  onToggle: (nodeId: string) => void
  onTeamClick: (teamId: string) => void
  expandedNodes: Set<string>
}) {
  const hasChildren = team.children && team.children.length > 0
  const indentWidth = level * 24

  return (
    <div>
      <div
        className="flex items-center gap-2 py-2 px-2 rounded-md hover:bg-slate-50 cursor-pointer"
        style={{ paddingLeft: `${indentWidth + 8}px` }}
      >
        {hasChildren ? (
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 p-0"
            onClick={(e) => {
              e.stopPropagation()
              onToggle(team.id)
            }}
          >
            {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </Button>
        ) : (
          <div className="w-6" />
        )}

        <div className="flex items-center gap-3 flex-1" onClick={() => team.id !== "root" && onTeamClick(team.id)}>
          <div className={cn("h-8 w-8 rounded-md flex items-center justify-center", team.iconColor)}>
            {team.emoji ? <span className="text-lg">{team.emoji}</span> : <Users className="h-5 w-5 text-white" />}
          </div>

          <div className="flex items-center gap-2">
            <span className="font-medium">{team.name}</span>
            {team.verified && <CheckCircle2 className="h-4 w-4 text-blue-500" />}
            <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">{team.type}</span>
            {team.members.length > 0 && <span className="text-xs text-slate-500">{team.members.length} members</span>}
          </div>
        </div>
      </div>

      {hasChildren && isExpanded && (
        <div>
          {team.children.map((child: any) => (
            <TreeNode
              key={child.id}
              team={child}
              level={level + 1}
              isExpanded={expandedNodes.has(child.id)}
              onToggle={onToggle}
              onTeamClick={onTeamClick}
              expandedNodes={expandedNodes}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// Add the TreeGraphView component back
function TreeGraphView({ hierarchy, onTeamClick }: { hierarchy: any; onTeamClick: (teamId: string) => void }) {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(["root"]))

  const toggleNode = (nodeId: string, event: React.MouseEvent) => {
    event.stopPropagation()
    const newExpanded = new Set(expandedNodes)

    if (newExpanded.has(nodeId)) {
      // Remove this node and all its descendants
      const nodesToRemove = getAllDescendantIds(findNodeById(hierarchy, nodeId))
      nodesToRemove.forEach((id) => newExpanded.delete(id))
      newExpanded.delete(nodeId)
    } else {
      // Find the parent of the node being expanded
      const nodeToExpand = findNodeById(hierarchy, nodeId)
      const parentNode = findParentNode(hierarchy, nodeId)

      if (parentNode) {
        // Close all sibling nodes and their descendants
        parentNode.children.forEach((sibling: any) => {
          if (sibling.id !== nodeId) {
            // Remove sibling and all its descendants
            const siblingDescendants = getAllDescendantIds(sibling)
            siblingDescendants.forEach((id) => newExpanded.delete(id))
            newExpanded.delete(sibling.id)
          }
        })
      }

      // Add the new node
      newExpanded.add(nodeId)
    }

    setExpandedNodes(newExpanded)
  }

  // Helper function to find a node by ID in the hierarchy
  const findNodeById = (node: any, id: string): any => {
    if (node.id === id) return node
    if (!node.children) return null

    for (const child of node.children) {
      const found = findNodeById(child, id)
      if (found) return found
    }

    return null
  }

  // Helper function to get all descendant IDs of a node
  const getAllDescendantIds = (node: any): string[] => {
    if (!node || !node.children || node.children.length === 0) return []

    let descendants: string[] = []
    for (const child of node.children) {
      descendants.push(child.id)
      descendants = [...descendants, ...getAllDescendantIds(child)]
    }

    return descendants
  }

  const findParentNode = (node: any, targetId: string): any => {
    if (!node.children) return null

    // Check if any direct child matches the target
    for (const child of node.children) {
      if (child.id === targetId) {
        return node
      }
    }

    // Recursively search in children
    for (const child of node.children) {
      const found = findParentNode(child, targetId)
      if (found) return found
    }

    return null
  }

  const renderGraphNode = (team: any, level: number, isLast = false, parentX = 0) => {
    const nodeWidth = 280
    const nodeHeight = 80
    const levelHeight = 120
    const siblingSpacing = 320 // Increased spacing between siblings

    // Calculate position based on level and siblings
    const y = level * levelHeight
    const siblings = team.parent?.children || [team]
    const siblingIndex = siblings.indexOf(team)

    // Improved spacing calculation
    let x: number
    if (siblings.length === 1) {
      // Single child - center under parent
      x = parentX - nodeWidth / 2
    } else {
      // Multiple children - distribute evenly with more spacing
      const totalWidth = Math.max((siblings.length - 1) * siblingSpacing, siblingSpacing * 2)
      const startX = parentX - totalWidth / 2
      x = startX + siblingIndex * siblingSpacing
    }

    // Check if this node should be rendered (it's expanded or it's the root)
    const isExpanded = expandedNodes.has(team.id)
    const shouldRenderChildren = team.children && team.children.length > 0 && isExpanded

    return (
      <div key={team.id} className="relative">
        {/* Connecting lines */}
        {level > 0 && (
          <>
            {/* Vertical line from parent to horizontal connector */}
            <div
              className="absolute border-l-2 border-slate-300"
              style={{
                left: `${parentX}px`,
                top: `${y - levelHeight + nodeHeight}px`,
                height: `${levelHeight - nodeHeight - 20}px`,
              }}
            />
            {/* Horizontal line from parent to child */}
            <div
              className="absolute border-t-2 border-slate-300"
              style={{
                left: `${Math.min(parentX, x + nodeWidth / 2)}px`,
                top: `${y - 20}px`,
                width: `${Math.abs(parentX - (x + nodeWidth / 2))}px`,
              }}
            />
            {/* Vertical line down to child node */}
            <div
              className="absolute border-l-2 border-slate-300"
              style={{
                left: `${x + nodeWidth / 2}px`,
                top: `${y - 20}px`,
                height: `20px`,
              }}
            />
          </>
        )}

        {/* Team node */}
        <div
          className="absolute cursor-pointer"
          style={{
            left: `${x}px`,
            top: `${y}px`,
            width: `${nodeWidth}px`,
          }}
          onClick={(e) => {
            if (team.id !== "root") {
              onTeamClick(team.id)
            } else {
              toggleNode(team.id, e)
            }
          }}
        >
          <Card className="bg-white hover:shadow-md transition-shadow border-2 hover:border-blue-300">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={cn("h-12 w-12 rounded-lg flex items-center justify-center", team.iconColor)}>
                  {team.emoji ? (
                    <span className="text-xl">{team.emoji}</span>
                  ) : (
                    <Users className="h-6 w-6 text-white" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold truncate">{team.name}</h3>
                    {team.verified && <CheckCircle2 className="h-4 w-4 text-blue-500 flex-shrink-0" />}
                  </div>
                  <p className="text-sm text-slate-600 truncate">{team.type}</p>
                  {team.members.length > 0 && (
                    <div className="flex items-center gap-1 mt-1">
                      <span className="text-xs text-slate-500">{team.members.length}</span>
                      <div className="flex -space-x-1">
                        {team.members.slice(0, 3).map((memberId: string, index: number) => {
                          const member = users.find((u) => u.id === memberId)
                          if (!member) return null
                          return (
                            <Avatar key={member.id} className="h-4 w-4 border border-white">
                              <AvatarImage src={member.avatar || "/placeholder.svg"} alt={member.name} />
                              <AvatarFallback className="text-xs">{member.name[0]}</AvatarFallback>
                            </Avatar>
                          )
                        })}
                        {team.members.length > 3 && (
                          <div className="h-4 w-4 rounded-full bg-slate-200 border border-white flex items-center justify-center">
                            <span className="text-xs text-slate-600">+</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                {team.children && team.children.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 rounded-full"
                    onClick={(e) => toggleNode(team.id, e)}
                  >
                    {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Render children */}
        {shouldRenderChildren && (
          <>
            {team.children.map((child: any, index: number) => {
              child.parent = team // Add parent reference for positioning
              return renderGraphNode(child, level + 1, index === team.children.length - 1, x + nodeWidth / 2)
            })}
          </>
        )}
      </div>
    )
  }

  // Calculate total dimensions needed
  const maxDepth = getMaxDepth(hierarchy)
  const maxWidth = getMaxWidth(hierarchy) * 320
  const totalHeight = maxDepth * 120 + 100

  return (
    <div className="relative overflow-auto" style={{ minHeight: `${totalHeight}px`, minWidth: `${maxWidth}px` }}>
      <div className="relative" style={{ width: `${maxWidth}px`, height: `${totalHeight}px` }}>
        {renderGraphNode(hierarchy, 0, false, maxWidth / 2)}
      </div>
    </div>
  )
}

// Helper functions for calculating dimensions
function getMaxDepth(team: any): number {
  if (!team.children || team.children.length === 0) return 1
  return 1 + Math.max(...team.children.map((child: any) => getMaxDepth(child)))
}

function getMaxWidth(team: any): number {
  if (!team.children || team.children.length === 0) return 1

  // Calculate width needed for this level
  const currentLevelWidth = team.children.length

  // Calculate width needed for all child levels
  const childWidths = team.children.map((child: any) => getMaxWidth(child))
  const maxChildWidth = Math.max(...childWidths, 0)

  // Return the maximum width needed
  return Math.max(currentLevelWidth * 1.2, maxChildWidth) // Added 1.2 multiplier for extra spacing
}

// Update the TeamsHeader function to accept the showSettings props:
function TeamsHeader({ onShowSettings }: { onShowSettings: () => void }) {
  const [showSettings, setShowSettings] = useState(false)

  return (
    <header className="flex h-16 flex-shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4">
      <div className="flex items-center gap-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Grid3X3 className="h-5 w-5 text-slate-600" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuItem onClick={() => (window.location.href = "/jira-clone")}>
              <div className="flex items-center gap-2">
                <div className="rounded bg-[#2684FF] p-1">
                  <svg width="16" height="16" viewBox="0 0 24 24" role="presentation" className="text-white">
                    <g fill="currentColor" fillRule="evenodd">
                      <path d="M12.012 2.224a.748.748 0 01.736.747v7.996a.748.748 0 01-.736.747L4.016 11.7a.748.748 0 01-.736-.747V2.97a.748.748 0 01.736-.747l7.996.001z" />
                      <path
                        d="M12.012 12.72a.748.748 0 01.736.747v8.06a.748.748 0 01-.736.747H4.016a.748.748 0 01-.736-.747v-8.06a.748.748 0 01.736-.747h7.996z"
                        opacity=".5"
                      />
                      <path d="M20.788 12.72a.748.748 0 01.736.747v8.06a.748.748 0 01-.736.747h-8.06a.748.748 0 01-.736-.747v-8.06a.748.748 0 01.736-.747h8.06z" />
                    </g>
                  </svg>
                </div>
                <span>Jira</span>
              </div>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Users className="h-6 w-6 text-[#2684FF]" />

        <h1 className="text-xl font-bold">Teams</h1>

        <div className="flex items-center">
          <Search className="mr-2 h-5 w-5 text-slate-500" />
          <Input
            placeholder="Search"
            className="w-80 border-none bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button className="bg-[#2684FF] hover:bg-[#176fde]">
          <Plus className="mr-1 h-4 w-4" /> Create
        </Button>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <MessageSquare className="h-5 w-5" />
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#2684FF] text-xs text-white">
                  1
                </span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Rovo Chat</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon">
                <Bell className="h-5 w-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Notifications</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon">
                <HelpCircle className="h-5 w-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Help</p>
            </TooltipContent>
          </Tooltip>

          {/* Update the TeamsHeader component to use the onShowSettings prop: */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={onShowSettings}>
                <Cog className="h-5 w-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Settings</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <Avatar className="h-8 w-8">
          <AvatarImage src="/placeholder.svg?height=32&width=32" alt="User" />
          <AvatarFallback>U</AvatarFallback>
        </Avatar>
      </div>
    </header>
  )
}

function TeamsSidebar() {
  const [activeItem, setActiveItem] = useState("Teams")

  const sidebarItems = [
    { icon: User, text: "For you", id: "for-you" },
    { icon: Users, text: "Teams", id: "Teams" },
    { icon: User, text: "People", id: "People" },
    { icon: Goal, text: "Goals", id: "Goals", external: true },
    { icon: Shield, text: "Talent", id: "Talent", external: true },
    { icon: Cog, text: "Customise sidebar", id: "customise" },
  ]

  return (
    <aside className="flex w-64 flex-col border-r border-slate-200 bg-[#F4F5F7] text-sm">
      <nav className="flex-1 px-2 py-4">
        <ul className="space-y-1">
          {sidebarItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => setActiveItem(item.id)}
                className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left ${
                  activeItem === item.id ? "bg-blue-100 text-blue-700" : "hover:bg-slate-200"
                }`}
              >
                <item.icon className="h-5 w-5 flex-shrink-0" />
                <span className="truncate">{item.text}</span>
                {item.external && <ExternalLink className="ml-auto h-4 w-4" />}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}

// Update TeamsContent to accept onBrowseEveryone prop
function TeamsContent({ onBrowseAll, onBrowseEveryone }: { onBrowseAll: () => void; onBrowseEveryone: () => void }) {
  return (
    <div className="space-y-8">
      {/* People you work with */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">People you work with</h2>
          <Button variant="ghost" className="text-slate-600 hover:text-slate-800" onClick={onBrowseEveryone}>
            Browse everyone <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {teamsPeople.slice(0, 1).map((person) => (
            <Card key={person.id} className="bg-white hover:shadow-md transition-shadow">
              <CardContent className="p-6 text-center">
                <Avatar className="mx-auto mb-4 h-20 w-20">
                  <AvatarImage src={person.avatar || "/placeholder.svg"} alt={person.name} />
                  <AvatarFallback className="text-lg">
                    {person.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <h3 className="font-semibold">{person.name}</h3>
                <p className="text-sm text-slate-600">{person.title}</p>
                <p className="text-xs text-slate-500 mt-1">{person.location}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Your teams */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Your teams</h2>
          <Button onClick={onBrowseAll} variant="ghost" className="text-slate-600 hover:text-slate-800">
            Browse all teams <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {teamsData.map((team) => (
            <Card key={team.id} className="bg-white hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className={`rounded-lg p-2 ${team.color}`}>
                    <div className={`h-6 w-6 rounded ${team.iconBg} flex items-center justify-center`}>
                      <span className="text-white text-xs font-bold">{team.name.substring(0, 2).toUpperCase()}</span>
                    </div>
                  </div>
                  <div className="flex -space-x-1">
                    {team.members.map((member, index) => (
                      <Avatar key={member.id} className="h-6 w-6 border-2 border-white">
                        <AvatarImage src={member.avatar || "/placeholder.svg"} />
                        <AvatarFallback className="text-xs">{String.fromCharCode(65 + index)}</AvatarFallback>
                      </Avatar>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <h3 className="font-semibold">{team.name}</h3>
                  {team.verified && <CheckCircle2 className="h-4 w-4 text-blue-500" />}
                </div>
                <p className="text-sm text-slate-600">
                  {team.memberCount} member{team.memberCount !== 1 ? "s" : ""}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Departments */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Departments</h2>
          <Button variant="ghost" className="text-slate-600 hover:text-slate-800">
            Browse all <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {departments.map((dept) => (
            <Card key={dept.id} className="bg-white hover:shadow-md transition-shadow overflow-hidden">
              <div className={`h-32 ${dept.gradient} relative`}>
                <div className="absolute inset-0 flex items-center justify-center opacity-20">
                  <svg width="80" height="80" viewBox="0 0 100 100" className="text-white">
                    <rect x="20" y="30" width="15" height="40" fill="currentColor" opacity="0.6" />
                    <rect x="40" y="20" width="15" height="50" fill="currentColor" opacity="0.8" />
                    <rect x="60" y="35" width="15" height="35" fill="currentColor" opacity="0.7" />
                    <circle cx="25" cy="15" r="3" fill="currentColor" />
                    <circle cx="75" cy="25" r="2" fill="currentColor" />
                  </svg>
                </div>
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-sm">{dept.name}</h3>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Job titles */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Job titles</h2>
          <Button variant="ghost" className="text-slate-600 hover:text-slate-800">
            Browse all <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {jobTitles.slice(0, 4).map((title, index) => (
            <Card key={index} className="bg-white hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-slate-100 p-2">
                    <User className="h-5 w-5 text-slate-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">{title}</h3>
                    <p className="text-xs text-slate-500">{Math.floor(Math.random() * 20) + 5} people</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}

// Update the View type to include people views
type View = "dashboard" | "directory" | "team-detail" | "people-directory" | "user-profile"

// Add selectedUserId state in the main component
export default function TeamsPage() {
  const [view, setView] = useState<View>("dashboard")
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null)
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)
  const [showSettings, setShowSettings] = useState(false)

  const handleTeamClick = (teamId: string) => {
    setSelectedTeamId(teamId)
    setView("team-detail")
  }

  const handleUserClick = (userId: string) => {
    setSelectedUserId(userId)
    setView("user-profile")
  }

  const handleBackToDirectory = () => {
    setView("directory")
    setSelectedTeamId(null)
    setSelectedUserId(null)
  }

  const handleBackToDashboard = () => {
    setView("dashboard")
    setSelectedTeamId(null)
    setSelectedUserId(null)
  }

  const handleBrowseEveryone = () => {
    setView("people-directory")
    setSelectedTeamId(null)
    setSelectedUserId(null)
  }

  const handleBackToPeopleDirectory = () => {
    setView("people-directory")
    setSelectedUserId(null)
  }

  // Update the render logic to handle new views
  return (
    <div className="flex h-screen w-full flex-col bg-[#F4F5F7] text-slate-800">
      <TeamsHeader onShowSettings={() => setShowSettings(true)} />
      <div className="flex flex-1 overflow-hidden">
        <TeamsSidebar />
        <main className="flex flex-1 flex-col">
          <div className="flex-1 overflow-y-auto p-6">
            {view === "dashboard" ? (
              <TeamsContent onBrowseAll={() => setView("directory")} onBrowseEveryone={handleBrowseEveryone} />
            ) : view === "directory" ? (
              <TeamDirectory onTeamClick={handleTeamClick} />
            ) : view === "people-directory" ? (
              <PeopleDirectory onUserClick={handleUserClick} />
            ) : view === "user-profile" ? (
              <UserProfileView userId={selectedUserId!} onBack={handleBackToPeopleDirectory} />
            ) : (
              <TeamDetailView teamId={selectedTeamId!} onBack={handleBackToDirectory} />
            )}
          </div>
        </main>
      </div>
      {showSettings && <TeamsSettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />}
    </div>
  )
}

// Update TeamDirectory component
function TeamDirectory({ onTeamClick }: { onTeamClick: (teamId: string) => void }) {
  const [viewMode, setViewMode] = useState<"card" | "list">("list")

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Teams</h1>
        <Button>Create team</Button>
      </div>

      <Tabs defaultValue="all-teams">
        <TabsList>
          <TabsTrigger value="all-teams">All teams</TabsTrigger>
          <TabsTrigger value="your-teams">Your teams</TabsTrigger>
          <TabsTrigger value="supervisory-org">Supervisory org</TabsTrigger>
          <TabsTrigger value="hierarchy">Hierarchy - cross functional</TabsTrigger>
        </TabsList>
        <TabsContent value="all-teams" className="mt-4 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <Input placeholder="Search teams" className="pl-10 bg-white" />
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button variant="outline" className="bg-white">
                Filter by Project
              </Button>
              <Button variant="outline" className="bg-white">
                <Goal className="mr-2 h-4 w-4" />
                Goal
              </Button>
              <Button variant="outline" className="bg-white">
                <CheckCircle className="mr-2 h-4 w-4" />
                Verified
              </Button>
              <Button variant="outline" className="bg-white">
                <User className="mr-2 h-4 w-4" />
                Member
              </Button>
              <Button variant="outline" className="bg-white">
                <Shield className="mr-2 h-4 w-4" />
                Operations
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-md border bg-white p-0.5">
                <Button
                  size="icon"
                  variant={viewMode === "list" ? "secondary" : "ghost"}
                  onClick={() => setViewMode("list")}
                  className="h-7 w-7"
                >
                  <List className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant={viewMode === "card" ? "secondary" : "ghost"}
                  onClick={() => setViewMode("card")}
                  className="h-7 w-7"
                >
                  <LayoutGrid className="h-4 w-4" />
                </Button>
              </div>
              <Button variant="outline" className="bg-white">
                <Columns className="mr-2 h-4 w-4" />
                Columns
              </Button>
              <Button variant="ghost" size="icon">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <p className="text-sm text-slate-600">{teams.length} teams</p>
          {viewMode === "list" ? (
            <TeamListView onTeamClick={onTeamClick} />
          ) : (
            <TeamCardView onTeamClick={onTeamClick} />
          )}
          <div className="flex justify-center">
            <Button variant="outline" className="bg-white">
              Show more
            </Button>
          </div>
        </TabsContent>
        <TabsContent value="your-teams" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {teamsData.map((team) => (
              <Card
                key={team.id}
                className="bg-white cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => onTeamClick(team.id)}
              >
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center", team.iconBg)}>
                      <Users className="h-6 w-6 text-white" />
                    </div>
                    <div className="flex items-center">
                      <div className="flex -space-x-2">
                        {team.members.map((member, index) => (
                          <Avatar key={member.id} className="h-6 w-6 border-2 border-white">
                            <AvatarImage src={member.avatar || "/placeholder.svg"} />
                            <AvatarFallback className="text-xs">{String.fromCharCode(65 + index)}</AvatarFallback>
                          </Avatar>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      <h3 className="font-semibold">{team.name}</h3>
                      {team.verified && <CheckCircle2 className="h-6 w-6 text-blue-500" />}
                    </div>
                    <p className="text-sm text-slate-600">{team.memberCount} members</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="supervisory-org" className="mt-4">
          <SupervisoryOrgView onTeamClick={onTeamClick} />
        </TabsContent>
        <TabsContent value="hierarchy" className="mt-4">
          <TeamHierarchyView onTeamClick={onTeamClick} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

// Add the new SupervisoryOrgView component
function SupervisoryOrgView({ onTeamClick }: { onTeamClick: (teamId: string) => void }) {
  const [viewMode, setViewMode] = useState<"tree" | "graph">("tree")
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(["exec-team"]))

  // Build supervisory hierarchy
  const buildSupervisoryHierarchy = () => {
    const teamMap = new Map()

    // Add all supervisory teams to map
    supervisoryTeams.forEach((team) => {
      teamMap.set(team.id, { ...team, children: [] })
    })

    // Build parent-child relationships
    supervisoryTeams.forEach((team) => {
      if (team.parentId && teamMap.has(team.parentId)) {
        teamMap.get(team.parentId).children.push(teamMap.get(team.id))
      }
    })

    // Return the executive team as root
    return teamMap.get("exec-team")
  }

  const toggleNode = (nodeId: string) => {
    const newExpanded = new Set(expandedNodes)
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId)
    } else {
      newExpanded.add(nodeId)
    }
    setExpandedNodes(newExpanded)
  }

  const hierarchy = buildSupervisoryHierarchy()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Supervisory Organization</h2>
          <p className="text-sm text-slate-600">Traditional hierarchical reporting structure</p>
        </div>
        <div className="flex items-center rounded-md border bg-white p-0.5">
          <Button
            size="sm"
            variant={viewMode === "tree" ? "secondary" : "ghost"}
            onClick={() => setViewMode("tree")}
            className="h-8"
          >
            <List className="mr-2 h-4 w-4" />
            Tree
          </Button>
          <Button
            size="sm"
            variant={viewMode === "graph" ? "secondary" : "ghost"}
            onClick={() => setViewMode("graph")}
            className="h-8"
          >
            <LayoutGrid className="mr-2 h-4 w-4" />
            Graph
          </Button>
        </div>
      </div>

      <Card className="bg-white">
        <CardContent className="p-6">
          {viewMode === "tree" ? (
            <div className="space-y-2">
              <SupervisoryTreeNode
                team={hierarchy}
                level={0}
                isExpanded={expandedNodes.has(hierarchy.id)}
                onToggle={toggleNode}
                onTeamClick={onTeamClick}
                expandedNodes={expandedNodes}
              />
            </div>
          ) : (
            <SupervisoryGraphView hierarchy={hierarchy} onTeamClick={onTeamClick} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// Supervisory Tree Node Component
function SupervisoryTreeNode({
  team,
  level,
  isExpanded,
  onToggle,
  onTeamClick,
  expandedNodes,
}: {
  team: any
  level: number
  isExpanded: boolean
  onToggle: (nodeId: string) => void
  onTeamClick: (teamId: string) => void
  expandedNodes: Set<string>
}) {
  const hasChildren = team.children && team.children.length > 0
  const indentWidth = level * 24

  return (
    <div>
      <div
        className="flex items-center gap-2 py-2 px-2 rounded-md hover:bg-slate-50 cursor-pointer"
        style={{ paddingLeft: `${indentWidth + 8}px` }}
      >
        {hasChildren ? (
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 p-0"
            onClick={(e) => {
              e.stopPropagation()
              onToggle(team.id)
            }}
          >
            {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </Button>
        ) : (
          <div className="w-6" />
        )}

        <div className="flex items-center gap-3 flex-1" onClick={() => onTeamClick(team.id)}>
          <div className={cn("h-8 w-8 rounded-md flex items-center justify-center", team.iconColor)}>
            {team.emoji ? <span className="text-lg">{team.emoji}</span> : <Users className="h-5 w-5 text-white" />}
          </div>

          <div className="flex items-center gap-2">
            <span className="font-medium">{team.name}</span>
            {team.verified && <CheckCircle2 className="h-4 w-4 text-blue-500" />}
            <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">{team.type}</span>
            {team.members.length > 0 && <span className="text-xs text-slate-500">{team.members.length} members</span>}
          </div>
        </div>
      </div>

      {hasChildren && isExpanded && (
        <div>
          {team.children.map((child: any) => (
            <SupervisoryTreeNode
              key={child.id}
              team={child}
              level={level + 1}
              isExpanded={expandedNodes.has(child.id)}
              onToggle={onToggle}
              onTeamClick={onTeamClick}
              expandedNodes={expandedNodes}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// Update the SupervisoryGraphView component to match the cross-functional logic
function SupervisoryGraphView({ hierarchy, onTeamClick }: { hierarchy: any; onTeamClick: (teamId: string) => void }) {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(["exec-team"]))

  const toggleNode = (nodeId: string, event: React.MouseEvent) => {
    event.stopPropagation()
    const newExpanded = new Set(expandedNodes)

    if (newExpanded.has(nodeId)) {
      // Remove this node and all its descendants
      const nodesToRemove = getAllDescendantIds(findNodeById(hierarchy, nodeId))
      nodesToRemove.forEach((id) => newExpanded.delete(id))
      newExpanded.delete(nodeId)
    } else {
      // Find the parent of the node being expanded
      const nodeToExpand = findNodeById(hierarchy, nodeId)
      const parentNode = findParentNode(hierarchy, nodeId)

      if (parentNode) {
        // Close all sibling nodes and their descendants
        parentNode.children.forEach((sibling: any) => {
          if (sibling.id !== nodeId) {
            // Remove sibling and all its descendants
            const siblingDescendants = getAllDescendantIds(sibling)
            siblingDescendants.forEach((id) => newExpanded.delete(id))
            newExpanded.delete(sibling.id)
          }
        })
      }

      // Add the new node
      newExpanded.add(nodeId)
    }

    setExpandedNodes(newExpanded)
  }

  // Helper function to find a node by ID in the hierarchy
  const findNodeById = (node: any, id: string): any => {
    if (node.id === id) return node
    if (!node.children) return null

    for (const child of node.children) {
      const found = findNodeById(child, id)
      if (found) return found
    }

    return null
  }

  // Helper function to get all descendant IDs of a node
  const getAllDescendantIds = (node: any): string[] => {
    if (!node || !node.children || node.children.length === 0) return []

    let descendants: string[] = []
    for (const child of node.children) {
      descendants.push(child.id)
      descendants = [...descendants, ...getAllDescendantIds(child)]
    }

    return descendants
  }

  const findParentNode = (node: any, targetId: string): any => {
    if (!node.children) return null

    // Check if any direct child matches the target
    for (const child of node.children) {
      if (child.id === targetId) {
        return node
      }
    }

    // Recursively search in children
    for (const child of node.children) {
      const found = findParentNode(child, targetId)
      if (found) return found
    }

    return null
  }

  const renderOrgNode = (team: any, level: number, parentX = 0) => {
    const nodeWidth = 280
    const nodeHeight = 80
    const levelHeight = 120
    const siblingSpacing = 320 // Increased spacing between siblings

    // Calculate position based on level and siblings
    const y = level * levelHeight
    const siblings = team.parent?.children || [team]
    const siblingIndex = siblings.indexOf(team)

    // Improved spacing calculation
    let x: number
    if (siblings.length === 1) {
      // Single child - center under parent
      x = parentX - nodeWidth / 2
    } else {
      // Multiple children - distribute evenly with more spacing
      const totalWidth = Math.max((siblings.length - 1) * siblingSpacing, siblingSpacing * 2)
      const startX = parentX - totalWidth / 2
      x = startX + siblingIndex * siblingSpacing
    }

    // Check if this node should be rendered (it's expanded or it's the root)
    const isExpanded = expandedNodes.has(team.id)
    const shouldRenderChildren = team.children && team.children.length > 0 && isExpanded

    return (
      <div key={team.id} className="relative">
        {/* Connecting lines */}
        {level > 0 && (
          <>
            {/* Vertical line from parent to horizontal connector */}
            <div
              className="absolute border-l-2 border-slate-300"
              style={{
                left: `${parentX}px`,
                top: `${y - levelHeight + nodeHeight}px`,
                height: `${levelHeight - nodeHeight - 20}px`,
              }}
            />
            {/* Horizontal line from parent to child */}
            <div
              className="absolute border-t-2 border-slate-300"
              style={{
                left: `${Math.min(parentX, x + nodeWidth / 2)}px`,
                top: `${y - 20}px`,
                width: `${Math.abs(parentX - (x + nodeWidth / 2))}px`,
              }}
            />
            {/* Vertical line down to child node */}
            <div
              className="absolute border-l-2 border-slate-300"
              style={{
                left: `${x + nodeWidth / 2}px`,
                top: `${y - 20}px`,
                height: `20px`,
              }}
            />
          </>
        )}

        {/* Team node */}
        <div
          className="absolute cursor-pointer"
          style={{
            left: `${x}px`,
            top: `${y}px`,
            width: `${nodeWidth}px`,
          }}
          onClick={() => onTeamClick(team.id)}
        >
          <Card className="bg-white hover:shadow-md transition-shadow border-2 hover:border-blue-300">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={cn("h-12 w-12 rounded-lg flex items-center justify-center", team.iconColor)}>
                  {team.emoji ? (
                    <span className="text-xl">{team.emoji}</span>
                  ) : (
                    <Users className="h-6 w-6 text-white" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold truncate">{team.name}</h3>
                    {team.verified && <CheckCircle2 className="h-4 w-4 text-blue-500 flex-shrink-0" />}
                  </div>
                  <p className="text-sm text-slate-600 truncate">{team.type}</p>
                  {team.members.length > 0 && (
                    <div className="flex items-center gap-1 mt-1">
                      <span className="text-xs text-slate-500">{team.members.length}</span>
                      <div className="flex -space-x-1">
                        {team.members.slice(0, 3).map((memberId: string, index: number) => {
                          const member = supervisoryTeamMembers.find((u) => u.id === memberId)
                          if (!member) return null
                          return (
                            <Avatar key={member.id} className="h-4 w-4 border border-white">
                              <AvatarImage src={member.avatar || "/placeholder.svg"} alt={member.name} />
                              <AvatarFallback className="text-xs">{member.name[0]}</AvatarFallback>
                            </Avatar>
                          )
                        })}
                        {team.members.length > 3 && (
                          <div className="h-4 w-4 rounded-full bg-slate-200 border border-white flex items-center justify-center">
                            <span className="text-xs text-slate-600">+</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                {team.children && team.children.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 rounded-full"
                    onClick={(e) => toggleNode(team.id, e)}
                  >
                    {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Render children */}
        {shouldRenderChildren && (
          <>
            {team.children.map((child: any, index: number) => {
              child.parent = team // Add parent reference for positioning
              return renderOrgNode(child, level + 1, x + nodeWidth / 2)
            })}
          </>
        )}
      </div>
    )
  }

  // Calculate total dimensions needed
  const maxDepth = getSupervisoryMaxDepth(hierarchy)
  const maxWidth = getSupervisoryMaxWidth(hierarchy) * 320
  const totalHeight = maxDepth * 120 + 100

  return (
    <div className="relative overflow-auto" style={{ minHeight: `${totalHeight}px`, minWidth: `${maxWidth}px` }}>
      <div className="relative" style={{ width: `${maxWidth}px`, height: `${totalHeight}px` }}>
        {renderOrgNode(hierarchy, 0, maxWidth / 2)}
      </div>
    </div>
  )
}

// Helper functions for calculating supervisory org dimensions
function getSupervisoryMaxDepth(team: any): number {
  if (!team.children || team.children.length === 0) return 1
  return 1 + Math.max(...team.children.map((child: any) => getSupervisoryMaxDepth(child)))
}

function getSupervisoryMaxWidth(team: any): number {
  if (!team.children || team.children.length === 0) return 1

  // Calculate width needed for this level
  const currentLevelWidth = team.children.length

  // Calculate width needed for all child levels
  const childWidths = team.children.map((child: any) => getSupervisoryMaxWidth(child))
  const maxChildWidth = Math.max(...childWidths, 0)

  // Return the maximum width needed
  return Math.max(currentLevelWidth * 1.2, maxChildWidth) // Added 1.2 multiplier for extra spacing
}

// Update TeamDetailView to handle supervisory teams
// In the TeamDetailView component, update the data fetching logic:
function TeamDetailView({ teamId, onBack }: { teamId: string; onBack: () => void }) {
  // Try to find team in both regular teams and supervisory teams
  const team =
    teams.find((t) => t.id === teamId) ||
    supervisoryTeams.find((t) => t.id === teamId) ||
    teams.find((t) => t.id === "team-vitafleet")!

  const [activeTab, setActiveTab] = useState("About")

  // Use appropriate data source based on team type
  const isSupervisoryTeam = supervisoryTeams.some((t) => t.id === teamId)
  const teamMembersForTeam = isSupervisoryTeam
    ? supervisoryTeamMembers.filter((m) => m.teamId === team.id)
    : teamMembers.filter((m) => m.teamId === team.id)

  const teamAgentsForTeam = isSupervisoryTeam
    ? supervisoryTeamAgents.filter((a) => a.teamId === team.id)
    : teamAgents.filter((a) => a.teamId === team.id)

  const teamLinksForTeam = isSupervisoryTeam
    ? supervisoryTeamLinks.filter((l) => l.teamId === team.id)
    : teamLinks.filter((l) => l.teamId === team.id)

  const parentTeam = team.parentId
    ? isSupervisoryTeam
      ? supervisoryTeams.find((t) => t.id === team.parentId)
      : teams.find((t) => t.id === team.parentId)
    : null

  const childTeams = isSupervisoryTeam
    ? supervisoryTeams.filter((t) => t.parentId === team.id)
    : teams.filter((t) => t.parentId === team.id)

  // Rest of the component remains the same...
  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="text-sm text-slate-500">
        <button onClick={onBack} className="hover:underline">
          Teams
        </button>
        <span className="mx-2">/</span>
        <span>{isSupervisoryTeam ? "Supervisory org" : "Online Services"}</span>
        <span className="mx-2">/</span>
        <span>{team.name}</span>
      </div>

      {/* Hero Image */}
      <div className="relative h-48 rounded-lg overflow-hidden bg-gradient-to-r from-blue-500 to-purple-600">
        <img
          src="/placeholder.svg?height=200&width=800"
          alt="Team collaboration"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Team Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="text-2xl">{team.emoji || "👥"}</div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold">{team.name}</h1>
              {team.verified && <CheckCircle2 className="h-6 w-6 text-blue-500" />}
            </div>
          </div>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add people
        </Button>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b">
        <nav className="flex space-x-8">
          {["About", "Activity", "Goals", "Projects", "Kudos"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-slate-500 hover:text-slate-700"
              }`}
            >
              {tab}
              {(tab === "Goals" || tab === "Projects") && (
                <span className="ml-1 bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full text-xs">5</span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-4">
          {/* About Section */}
          {activeTab === "About" && (
            <Card className="bg-white">
              <CardContent className="p-6">{team.detailedDescription || team.description}</CardContent>
            </Card>
          )}

          {/* Members Section */}
          {activeTab === "About" && (
            <Card className="bg-white">
              <CardContent className="p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-semibold">Members ({teamMembersForTeam.length})</h2>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost">
                        <div className="flex items-center">
                          Filter
                          <ChevronDown className="ml-2 h-4 w-4" />
                        </div>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Online
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <User className="mr-2 h-4 w-4" />
                        Department
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {teamMembersForTeam.slice(0, 6).map((member) => (
                    <Card key={member.id} className="bg-white hover:shadow-md transition-shadow">
                      <CardContent className="p-4 text-center">
                        <Avatar className="mx-auto mb-4 h-16 w-16">
                          <AvatarImage src={member.avatar || "/placeholder.svg"} alt={member.name} />
                          <AvatarFallback className="text-lg">
                            {member.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <h3 className="font-semibold">{member.name}</h3>
                        <p className="text-sm text-slate-600">{member.title}</p>
                        <p className="text-xs text-slate-500 mt-1">{member.location}</p>
                      </CardContent>
                    </Card>
                  ))}

                  {teamMembersForTeam.length > 6 && (
                    <Button variant="outline">Show {teamMembersForTeam.length - 6} more</Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Agents Section */}
          {teamAgentsForTeam.length > 0 && (
            <Card className="bg-white">
              <CardContent className="p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-semibold">Agents ({teamAgentsForTeam.length})</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {teamAgentsForTeam.map((agent) => (
                    <Card key={agent.id} className="bg-white hover:shadow-md transition-shadow">
                      <CardContent className="p-4 flex items-center gap-3">
                        <div className="rounded-full bg-slate-100 p-2">{agent.icon}</div>
                        <div>
                          <h3 className="font-semibold">{agent.name}</h3>
                          <p className="text-sm text-slate-600">{agent.provider}</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-4">
          {/* Team Links */}
          <Card className="bg-white">
            <CardContent className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold">Team links ({teamLinksForTeam.length})</h2>
                <Button variant="ghost" size="icon">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-3">
                {teamLinksForTeam.slice(0, 5).map((link) => (
                  <Button key={link.id} variant="ghost" className="w-full justify-start">
                    <div className="flex items-center gap-3">
                      {link.icon}
                      <div>
                        <h3 className="font-medium">{link.name}</h3>
                        <p className="text-xs text-slate-500">{link.type}</p>
                      </div>
                    </div>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Details */}
          <Card className="bg-white">
            <CardContent className="p-6 space-y-4">
              <h2 className="text-lg font-semibold">Details</h2>

              <div className="space-y-2 text-sm text-slate-600">
                <div>
                  Parent team
                  {parentTeam ? (
                    <Button variant="ghost" className="w-full justify-start">
                      <div className="flex items-center gap-3">
                        {parentTeam.emoji ? (
                          <span>{parentTeam.emoji}</span>
                        ) : (
                          <span>{parentTeam.name.substring(0, 1).toUpperCase()}</span>
                        )}
                        {parentTeam.name}
                      </div>
                    </Button>
                  ) : (
                    <div>No parent team</div>
                  )}
                </div>

                <div>
                  Child teams
                  {childTeams.length > 0 ? (
                    <div className="space-y-1">
                      {childTeams.map((childTeam) => (
                        <Button key={childTeam.id} variant="ghost" className="w-full justify-start">
                          <div className="flex items-center gap-3">
                            {childTeam.emoji ? (
                              <span>{childTeam.emoji}</span>
                            ) : (
                              <span>{childTeam.name.substring(0, 1).toUpperCase()}</span>
                            )}
                            {childTeam.name}
                          </div>
                        </Button>
                      ))}
                    </div>
                  ) : (
                    <div>No child teams</div>
                  )}
                </div>

                <div>
                  Team type
                  <div>{team.type}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}

import { PeopleDirectory } from "@/components/people-directory"
import { UserProfileView } from "@/components/user-profile"
