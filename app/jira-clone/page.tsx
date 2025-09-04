"use client"

import React from "react"

import type { ReactElement } from "react"

import { useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowLeftRight,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeftRight,
  Clock,
  Cog,
  Columns,
  CreditCard,
  Folder,
  GanttChartSquare,
  Grid3X3,
  Heart,
  HelpCircle,
  Home,
  List,
  Lock,
  MoreHorizontal,
  Plus,
  Search,
  Send,
  Star,
  Target,
  User2,
  Users,
  X,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea, type TextareaProps } from "@/components/ui/textarea"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

import { Checkbox } from "@/components/ui/checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

import { issues, projects, roles, projectAccess as initialProjectAccess } from "./mock-data"
import { teams as initialTeams, teamTypes, users } from "@/lib/teams-data"
import { PopoverAnchor } from "@radix-ui/react-popover"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

type View = "board" | "issue" | "operations" | "project-settings" | "global-settings"
type OperationsSubView = "overview" | "alerts" | "on-call-schedules" | "reports" | "teams"

type ProjectAllowedTeamTypes = "all" | "specific" | "global" | "custom" | "specific_teams"
interface ProjectSettings {
  allowedTeamTypes: ProjectAllowedTeamTypes
  specificTeamTypes: string[]
  customQuery: string
  specificTeamIds: string[]
}

type GlobalAllowedTeamTypes = "all" | "specific" | "custom" | "specific_teams"
interface GlobalTeamSettings {
  allowedTeamTypes: GlobalAllowedTeamTypes
  specificTeamTypes: string[]
  customQuery: string
  specificTeamIds: string[]
}

type Project = (typeof projects)[0]

type ProjectAccess = (typeof initialProjectAccess)[0]

// Main component to render the entire Jira clone UI
export default function JiraClonePage(): ReactElement {
  const [currentView, setCurrentView] = useState<View>("board")
  const [operationsSubView, setOperationsSubView] = useState<OperationsSubView>("overview")
  const [currentProjectId, setCurrentProjectId] = useState<string>(projects[0].id)
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null)
  const [projectAccess, setProjectAccess] = useState(initialProjectAccess)
  const [teamsData, setTeamsData] = useState(initialTeams)

  const [projectSettings, setProjectSettings] = useState<Record<string, ProjectSettings>>(
    projects.reduce(
      (acc, project) => {
        acc[project.id] = {
          allowedTeamTypes: "global",
          specificTeamTypes: [],
          customQuery: "",
          specificTeamIds: [],
        }
        return acc
      },
      {} as Record<string, ProjectSettings>,
    ),
  )

  const [globalTeamSettings, setGlobalTeamSettings] = useState<GlobalTeamSettings>({
    allowedTeamTypes: "all",
    specificTeamTypes: [],
    customQuery: "",
    specificTeamIds: [],
  })

  const handleShowIssue = (issueId: string) => {
    setSelectedIssueId(issueId)
    setCurrentView("issue")
  }

  const handleShowBoard = () => {
    setCurrentView("board")
    setSelectedIssueId(null)
  }

  const handleShowOperations = (subView: OperationsSubView = "overview") => {
    setCurrentView("operations")
    setOperationsSubView(subView)
    setSelectedIssueId(null)
  }

  const handleShowProjectSettings = (projectId: string) => {
    setCurrentProjectId(projectId)
    setCurrentView("project-settings")
    setSelectedIssueId(null)
  }

  const handleShowGlobalSettings = () => {
    setCurrentView("global-settings")
    setSelectedIssueId(null)
  }

  const handleProjectSelect = (projectId: string) => {
    setCurrentProjectId(projectId)
    handleShowBoard()
  }

  const renderContent = (): ReactElement => {
    const currentProject = projects.find((p) => p.id === currentProjectId)!
    const currentProjectSettings = projectSettings[currentProjectId]
    const currentProjectAccess = projectAccess.filter((pa) => pa.projectId === currentProjectId)

    switch (currentView) {
      case "issue":
        return (
          <IssueView
            issueId={selectedIssueId!}
            project={currentProject}
            onBackToBoard={handleShowBoard}
            projectSettings={currentProjectSettings}
            globalTeamSettings={globalTeamSettings}
          />
        )
      case "operations":
        return <OperationsView activeView={operationsSubView} teams={teamsData} setTeams={setTeamsData} />
      case "project-settings":
        return (
          <ProjectSettingsView
            project={currentProject}
            settings={currentProjectSettings}
            setSettings={(newSettings) => {
              setProjectSettings((prev) => ({ ...prev, [currentProjectId]: newSettings }))
            }}
            accessList={currentProjectAccess}
            setAccessList={setProjectAccess}
            onBackToBoard={handleShowBoard}
          />
        )
      case "global-settings":
        return (
          <GlobalSettingsView
            settings={globalTeamSettings}
            setSettings={setGlobalTeamSettings}
            onBack={handleShowBoard}
          />
        )
      case "board":
      default:
        return <BoardView onIssueClick={handleShowIssue} project={currentProject} />
    }
  }

  return (
    <div className="flex h-screen w-full flex-col bg-[#F4F5F7] text-slate-800">
      {/* Header spans full width */}
      {currentView !== "global-settings" && <Header onShowGlobalSettings={handleShowGlobalSettings} />}

      {/* Content area with sidebar and main content */}
      <div className="flex flex-1 overflow-hidden">
        {currentView !== "global-settings" && (
          <Sidebar
            currentProjectId={currentProjectId}
            currentView={currentView}
            activeOperationsSubView={operationsSubView}
            onProjectSelect={handleProjectSelect}
            onShowOperations={handleShowOperations}
            onShowProjectSettings={handleShowProjectSettings}
          />
        )}
        <main className="flex flex-1 flex-col">
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">{renderContent()}</div>
        </main>
      </div>
    </div>
  )
}

// Sidebar component
function Sidebar({
  currentProjectId,
  currentView,
  activeOperationsSubView,
  onProjectSelect,
  onShowOperations,
  onShowProjectSettings,
}: {
  currentProjectId: string
  currentView: View
  activeOperationsSubView: OperationsSubView
  onProjectSelect: (projectId: string) => void
  onShowOperations: (subView: OperationsSubView) => void
  onShowProjectSettings: (projectId: string) => void
}): ReactElement {
  return (
    <aside className="flex w-64 flex-col border-r border-slate-200 bg-[#F4F5F7] text-sm">
      <nav className="flex-1 space-y-4 overflow-y-auto px-2 py-4">
        <div>
          <h3 className="px-2 text-xs font-semibold text-slate-500">For you</h3>
          <ul className="mt-1 space-y-1">
            <SidebarItem icon={Home} text="Recent" />
            <SidebarItem icon={Star} text="Starred" />
          </ul>
        </div>
        <div>
          <h3 className="px-2 text-xs font-semibold text-slate-500">Apps</h3>
          <ul className="mt-1 space-y-1">
            <SidebarItem icon={GanttChartSquare} text="Plans" />
          </ul>
        </div>
        <div>
          <div className="flex items-center justify-between">
            <h3 className="px-2 text-xs font-semibold text-slate-500">Projects</h3>
            <Button variant="ghost" size="icon" className="h-6 w-6">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <ul className="mt-1 space-y-1">
            {projects.map((project) => (
              <SidebarItem
                key={project.id}
                icon={Folder}
                text={project.name}
                active={currentView !== "operations" && currentProjectId === project.id}
                onClick={() => onProjectSelect(project.id)}
                onShowSettings={() => onShowProjectSettings(project.id)}
              />
            ))}
            <SidebarItem icon={ChevronsLeftRight} text="View all projects" />
          </ul>
        </div>
        <div>
          <h3 className="px-2 text-xs font-semibold text-slate-500">Operations</h3>
          <ul className="mt-1 space-y-1">
            <SidebarItem
              icon={List}
              text="Overview"
              active={currentView === "operations" && activeOperationsSubView === "overview"}
              onClick={() => onShowOperations("overview")}
            />
            <SidebarItem
              icon={Bell}
              text="Alerts"
              active={currentView === "operations" && activeOperationsSubView === "alerts"}
              onClick={() => onShowOperations("alerts")}
            />
            <SidebarItem
              icon={Clock}
              text="On-call schedules"
              active={currentView === "operations" && activeOperationsSubView === "on-call-schedules"}
              onClick={() => onShowOperations("on-call-schedules")}
            />
            <SidebarItem
              icon={GanttChartSquare}
              text="Reports"
              active={currentView === "operations" && activeOperationsSubView === "reports"}
              onClick={() => onShowOperations("reports")}
            />
            <SidebarItem
              icon={Users}
              text="Teams"
              active={currentView === "operations" && activeOperationsSubView === "teams"}
              onClick={() => (window.location.href = "/teams")}
            />
          </ul>
        </div>
        <div className="border-t border-slate-200 pt-4">
          <h3 className="px-2 text-xs font-semibold text-slate-500">Confluence</h3>
          <ul className="mt-1 space-y-1">
            <SidebarItem icon={Target} text="Assets" badge="TRY" />
            <SidebarItem icon={Heart} text="Goals" badge="TRY" />
          </ul>
        </div>
      </nav>
      <div className="border-t border-slate-200 p-2">
        <SidebarItem icon={Send} text="Give feedback on the n..." />
      </div>
    </aside>
  )
}

function SidebarItem({
  icon: Icon,
  text,
  active = false,
  badge,
  onClick,
  onShowSettings,
}: {
  icon: React.ElementType
  text: string
  active?: boolean
  badge?: string
  onClick?: () => void
  onShowSettings?: () => void
}): ReactElement {
  const content = (
    <div className="flex flex-1 items-center gap-3">
      <Icon className="h-5 w-5 flex-shrink-0" />
      <span className="truncate">{text}</span>
      {badge && (
        <Badge variant="secondary" className="ml-auto bg-slate-300 text-slate-600">
          {badge}
        </Badge>
      )}
    </div>
  )

  const className = `flex w-full items-center rounded-md px-2 py-1.5 text-left ${
    active ? "bg-blue-100 text-blue-700" : "hover:bg-slate-200"
  }`

  const mainElement = onClick ? (
    <button className="flex min-w-0 flex-1 items-center" onClick={onClick}>
      {content}
    </button>
  ) : (
    <Link href="#" className="flex min-w-0 flex-1 items-center">
      {content}
    </Link>
  )

  return (
    <li className={className}>
      {mainElement}
      {onShowSettings && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-6 w-6">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onShowSettings}>Project settings</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </li>
  )
}

// Header component
function Header({ onShowGlobalSettings }: { onShowGlobalSettings: () => void }): ReactElement {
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
            <DropdownMenuItem onClick={() => (window.location.href = "/teams")}>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-slate-600" />
                <span>Teams</span>
              </div>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="rounded bg-[#2684FF] p-1">
          <svg width="24" height="24" viewBox="0 0 24 24" role="presentation" className="text-white">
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

        <h1 className="text-xl font-bold">Jira</h1>

        <div className="flex items-center">
          <Search className="mr-2 h-5 w-5 text-slate-500" />
          <Input
            placeholder="Search"
            className="border-none bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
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
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={onShowGlobalSettings}>
                <Cog className="h-5 w-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Settings</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Avatar className="h-8 w-8">
                <AvatarImage src="/placeholder.svg?height=32&width=32" alt="Rovo Chat" />
                <AvatarFallback>RC</AvatarFallback>
              </Avatar>
              <Badge
                variant="destructive"
                className="absolute -right-1 -top-1 h-4 min-w-[16px] justify-center p-0.5 text-xs"
              >
                1
              </Badge>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Rovo Chat</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Profile</DropdownMenuItem>
            <DropdownMenuItem>Settings</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Log out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Avatar className="h-8 w-8">
          <AvatarImage src="/placeholder.svg?height=32&width=32" alt="User" />
          <AvatarFallback>U</AvatarFallback>
        </Avatar>
      </div>
    </header>
  )
}

// Board View Component
function BoardView({
  onIssueClick,
  project,
}: { onIssueClick: (issueId: string) => void; project: Project }): ReactElement {
  const statuses = ["To Do", "In Progress", "In Review", "Done"]
  const projectIssues = issues.filter((issue) => issue.projectId === project.id)

  const issuesByStatus = statuses.reduce(
    (acc, status) => {
      acc[status] = projectIssues.filter((issue) => issue.status === status)
      return acc
    },
    {} as Record<string, typeof issues>,
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">Projects / {project.name}</p>
          <h1 className="text-2xl font-bold">Board</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon">
            <MoreHorizontal className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <Star className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <ArrowLeftRight className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="ghost" className="bg-white">
            <List className="mr-2 h-4 w-4" /> Summary
          </Button>
          <Button variant="secondary" className="bg-blue-100 text-blue-700">
            <Columns className="mr-2 h-4 w-4" /> Board
          </Button>
          <Button variant="ghost" className="bg-white">
            <List className="mr-2 h-4 w-4" /> List
          </Button>
          <Button variant="ghost" className="bg-white">
            <GanttChartSquare className="mr-2 h-4 w-4" /> Timeline
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" className="bg-white">
            Group by: Status
          </Button>
          <Button variant="ghost" size="icon" className="bg-white">
            <Columns className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Input placeholder="Search board" className="max-w-xs bg-white" />
        <Button variant="ghost" className="bg-white">
          Filter <ChevronDown className="ml-2 h-4 w-4" />
        </Button>
        <Avatar className="h-8 w-8">
          <AvatarImage src="/placeholder.svg?height=32&width=32" alt="User" />
          <AvatarFallback>U</AvatarFallback>
        </Avatar>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statuses.map((status) => (
          <div key={status} className="rounded-lg bg-slate-100 p-2">
            <div className="mb-2 flex items-center justify-between px-2 text-xs font-semibold text-slate-500">
              <span>
                {status.toUpperCase()} {issuesByStatus[status]?.length || 0}
              </span>
              <Plus className="h-4 w-4" />
            </div>
            <div className="space-y-2">
              {issuesByStatus[status]?.map((issue) => {
                const assignee = users.find((u) => u.id === issue.assigneeId)
                return (
                  <Card
                    key={issue.id}
                    className="cursor-pointer bg-white hover:bg-slate-50"
                    onClick={() => onIssueClick(issue.id)}
                  >
                    <CardContent className="p-3">
                      <p className="text-sm">{issue.title}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-xs text-slate-500">{issue.id}</span>
                        {assignee ? (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger>
                                <Avatar className="h-6 w-6">
                                  <AvatarImage src={assignee.avatar || "/placeholder.svg"} alt={assignee.name} />
                                  <AvatarFallback>{assignee.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>{assignee.name}</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        ) : (
                          <User2 className="h-5 w-5 text-slate-400" />
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
              <Button variant="ghost" className="w-full justify-start">
                <Plus className="mr-2 h-4 w-4" /> Create
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Mention Textarea Component
function MentionTextarea(props: TextareaProps): ReactElement {
  const [value, setValue] = React.useState("")
  const [popoverOpen, setPopoverOpen] = React.useState(false)
  const [mentionQuery, setMentionQuery] = React.useState("")
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value
    setValue(text)

    const cursorPos = e.target.selectionStart
    const textBeforeCursor = text.substring(0, cursorPos)
    const atMatch = textBeforeCursor.match(/@([\w\s]*)$/)

    if (atMatch) {
      setPopoverOpen(true)
      setMentionQuery(atMatch[1])
    } else {
      setPopoverOpen(false)
    }

    if (props.onChange) {
      props.onChange(e)
    }
  }

  const handleSelectMention = (teamName: string) => {
    if (!textareaRef.current) return

    const text = textareaRef.current.value
    const cursorPos = textareaRef.current.selectionStart
    const textBeforeCursor = text.substring(0, cursorPos)

    const atMatch = textBeforeCursor.match(/@([\w\s]*)$/)
    if (!atMatch) return

    const startIndex = atMatch.index || 0
    const mention = `@[${teamName}] `

    const newValue = text.substring(0, startIndex) + mention + text.substring(cursorPos)

    setValue(newValue)
    setPopoverOpen(false)

    setTimeout(() => {
      if (textareaRef.current) {
        const newCursorPos = startIndex + mention.length
        textareaRef.current.focus()
        textareaRef.current.setSelectionRange(newCursorPos, newCursorPos)
      }
    }, 0)
  }

  const filteredTeams = initialTeams.filter((team) => team.name.toLowerCase().includes(mentionQuery.toLowerCase()))

  return (
    <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
      <PopoverAnchor asChild>
        <Textarea ref={textareaRef} {...props} value={value} onChange={handleChange} />
      </PopoverAnchor>
      <PopoverContent className="w-[300px] p-0" onOpenAutoFocus={(e) => e.preventDefault()}>
        <Command>
          <CommandInput placeholder="Mention a team..." value={mentionQuery} onValueChange={setMentionQuery} />
          <CommandList>
            <CommandEmpty>No teams found.</CommandEmpty>
            <CommandGroup>
              {filteredTeams.map((team) => (
                <CommandItem key={team.id} value={team.name} onSelect={() => handleSelectMention(team.name)}>
                  {team.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

// Evaluates a single condition (e.g., 'level = 1' or 'tags in ("backend")')
function evaluateCondition(condition: string, team: (typeof initialTeams)[0]): boolean {
  condition = condition.trim()

  // Match: key = "value" (string)
  let match = condition.match(/^(\w+)\s*=\s*"([^"]+)"$/i)
  if (match) {
    const [, key, value] = match
    const teamValue = (team as any)[key]
    return teamValue?.toString().toLowerCase() === value.toLowerCase()
  }

  // Match: key = value (number)
  match = condition.match(/^(\w+)\s*=\s*(\d+(\.\d+)?)$/i)
  if (match) {
    const [, key, value] = match
    return (team as any)[key] === Number.parseFloat(value)
  }

  // Match: key > value (number)
  match = condition.match(/^(\w+)\s*>\s*(\d+(\.\d+)?)$/i)
  if (match) {
    const [, key, value] = match
    return (team as any)[key] > Number.parseFloat(value)
  }

  // Match: key < value (number)
  match = condition.match(/^(\w+)\s*<\s*(\d+(\.\d+)?)$/i)
  if (match) {
    const [, key, value] = match
    return (team as any)[key] < Number.parseFloat(value)
  }

  // Match: tags in ("tag1", "tag2")
  match = condition.match(/^tags\s+in\s*$$([^)]+)$$/i)
  if (match) {
    const tagsInQuery = match[1].split(",").map((t) => t.trim().replace(/"/g, ""))
    const teamTags = team.tags || []
    return tagsInQuery.some((t) => teamTags.includes(t))
  }

  // If no pattern matches, the condition is invalid.
  console.warn(`Invalid query condition: ${condition}`)
  return false
}

// Main query parser that handles AND/OR logic
function filterTeamsByQuery(query: string, allTeams: typeof initialTeams): typeof initialTeams {
  if (!query.trim()) {
    return allTeams
  }

  const orGroups = query.split(/ OR /i)

  return allTeams.filter((team) => {
    // Team must match at least one of the OR groups
    return orGroups.some((orGroup) => {
      const andConditions = orGroup.split(/ AND /i)
      // Team must match all of the AND conditions within this group
      return andConditions.every((condition) => evaluateCondition(condition, team))
    })
  })
}

// Issue View Component
function IssueView({
  issueId,
  project,
  onBackToBoard,
  projectSettings,
  globalTeamSettings,
}: {
  issueId: string
  project: Project
  onBackToBoard: () => void
  projectSettings: ProjectSettings
  globalTeamSettings: GlobalTeamSettings
}): ReactElement {
  const issue = issues.find((i) => i.id === issueId)
  const [selectedTeamId, setSelectedTeamId] = useState(issue?.teamId)

  if (!issue) return <div>Issue not found</div>

  const reporter = users.find((u) => u.id === "user-3")
  const assignee = users.find((u) => u.id === issue.assigneeId)
  const selectedTeam = initialTeams.find((t) => t.id === selectedTeamId)

  let availableTeams = initialTeams
  let effectiveSettings: ProjectSettings | GlobalTeamSettings = globalTeamSettings
  if (projectSettings.allowedTeamTypes !== "global") {
    effectiveSettings = projectSettings
  }

  if (effectiveSettings.allowedTeamTypes === "specific" && effectiveSettings.specificTeamTypes.length > 0) {
    availableTeams = initialTeams.filter((team) => effectiveSettings.specificTeamTypes.includes(team.type))
  } else if (effectiveSettings.allowedTeamTypes === "custom" && effectiveSettings.customQuery) {
    availableTeams = filterTeamsByQuery(effectiveSettings.customQuery, initialTeams)
  } else if (effectiveSettings.allowedTeamTypes === "specific_teams" && effectiveSettings.specificTeamIds.length > 0) {
    availableTeams = initialTeams.filter((team) => effectiveSettings.specificTeamIds.includes(team.id))
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-sm text-slate-500">
          <button onClick={onBackToBoard} className="hover:underline">
            Projects
          </button>{" "}
          /{" "}
          <button onClick={onBackToBoard} className="hover:underline">
            {project.name}
          </button>{" "}
          / {issue.id}
        </p>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="col-span-1 lg:col-span-2">
          <h1 className="text-2xl font-bold">{issue.title}</h1>
          <p className="mt-2 text-slate-600">
            This story involves creating the complete user authentication experience, including the sign-up form, login
            page, and session management.
          </p>

          <div className="mt-6">
            <h2 className="font-semibold">Child work items</h2>
            <div className="mt-2 rounded-lg border border-slate-200">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-slate-500">
                    <th className="p-2 font-medium">Work</th>
                    <th className="p-2 font-medium">Priority</th>
                    <th className="p-2 font-medium">Assignee</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-200">
                    <td className="p-2">SP-2 agents 1</td>
                    <td className="p-2">Medium</td>
                    <td className="p-2">Unassigned</td>
                  </tr>
                  <tr>
                    <td className="p-2">SP-3 agents 2</td>
                    <td className="p-2">Medium</td>
                    <td className="p-2">Unassigned</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6">
            <h2 className="font-semibold">Activity</h2>
            <div className="mt-2">
              <div className="flex gap-3">
                <Avatar>
                  <AvatarImage src="/placeholder.svg?height=32&width=32" />
                  <AvatarFallback>U</AvatarFallback>
                </Avatar>
                <div className="w-full">
                  <MentionTextarea placeholder="Add a comment..." className="bg-white" />
                  <p className="mt-1 text-xs text-slate-500">Pro tip: press M to comment or @ to mention a team</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-span-1 space-y-4">
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-full justify-between bg-white">
                  {issue.status} <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>To Do</DropdownMenuItem>
                <DropdownMenuItem>In Progress</DropdownMenuItem>
                <DropdownMenuItem>In Review</DropdownMenuItem>
                <DropdownMenuItem>Done</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="outline" className="bg-white">
              Improve work item
            </Button>
          </div>

          <Card className="bg-white">
            <CardHeader className="border-b p-3">
              <h3 className="font-semibold">Details</h3>
            </CardHeader>
            <CardContent className="p-3 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <span className="text-slate-500">Assignee</span>
                <div className="flex items-center gap-2">
                  {assignee ? (
                    <>
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={assignee.avatar || "/placeholder.svg"} />
                        <AvatarFallback>{assignee.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <span>{assignee.name}</span>
                    </>
                  ) : (
                    <span className="text-blue-600">Assign to me</span>
                  )}
                </div>

                <span className="text-slate-500">Reporter</span>
                <div className="flex items-center gap-2">
                  {reporter && (
                    <>
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={reporter.avatar || "/placeholder.svg"} />
                        <AvatarFallback>{reporter.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <span>{reporter.name}</span>
                    </>
                  )}
                </div>

                <span className="text-slate-500">Priority</span>
                <span>{issue.priority}</span>

                <span className="text-slate-500">Labels</span>
                <span>None</span>

                <span className="text-slate-500">Due date</span>
                <span>None</span>

                <span className="text-slate-500">Time tracking</span>
                <span>No time logged</span>

                <span className="text-slate-500">Start date</span>
                <span>None</span>

                <span className="text-slate-500">Category</span>
                <span>None</span>

                <span className="text-slate-500">Team</span>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-auto justify-start p-0 font-normal">
                      <div className="flex items-center gap-2">
                        {selectedTeam ? (
                          <>
                            <span>{selectedTeam.name}</span>
                            {selectedTeam.verified && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                          </>
                        ) : (
                          <span>None</span>
                        )}
                      </div>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    {availableTeams.map((team) => (
                      <DropdownMenuItem key={team.id} onSelect={() => setSelectedTeamId(team.id)}>
                        <div className="flex items-center gap-2">
                          <span>{team.name}</span>
                          {team.verified && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                        </div>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardHeader className="border-b p-3">
              <h3 className="font-semibold">Automation</h3>
            </CardHeader>
            <CardContent className="p-3 text-sm">
              <p className="text-slate-500">Refresh to see recent runs.</p>
            </CardContent>
          </Card>

          <div className="text-center text-xs text-slate-500">
            <p>Created February 12, 2025 at 6:16 AM</p>
            <p>Updated July 7, 2025 at 10:04 AM</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// Operations View Component
function OperationsView({
  activeView,
  teams,
  setTeams,
}: {
  activeView: OperationsSubView
  teams: typeof initialTeams
  setTeams: React.Dispatch<React.SetStateAction<typeof initialTeams>>
}): ReactElement {
  switch (activeView) {
    case "overview":
      return <OperationsOverview teams={teams} setTeams={setTeams} />
    case "on-call-schedules":
      return <OnCallSchedulesView />
    case "alerts":
    case "reports":
    case "teams":
    default:
      return (
        <div className="flex h-full items-center justify-center rounded-lg border-2 border-dashed border-slate-200 bg-white">
          <p className="text-slate-500">
            {activeView.charAt(0).toUpperCase() + activeView.slice(1)} view would be here.
          </p>
        </div>
      )
  }
}

function OperationsOverview({
  teams,
  setTeams,
}: {
  teams: typeof initialTeams
  setTeams: React.Dispatch<React.SetStateAction<typeof initialTeams>>
}): ReactElement {
  const currentUserId = "user-1" // Assuming this is the current user
  const myResponseTeams = teams.filter((t) => t.isOpsTeam && t.members.includes(currentUserId))
  const MAX_AVATARS = 4

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-sm text-slate-500">Operations</p>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Overview</h1>
          <Button variant="outline" className="bg-white">
            Enable operations
          </Button>
        </div>
      </div>

      <Tabs defaultValue="my-teams">
        <TabsList>
          <TabsTrigger value="my-teams">My response teams</TabsTrigger>
          <TabsTrigger value="all-teams">All response teams</TabsTrigger>
        </TabsList>
        <TabsContent value="my-teams" className="mt-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {myResponseTeams.length > 0 ? (
              myResponseTeams.map((team) => {
                const teamMembers = team.members.map((id) => users.find((u) => u.id === id)).filter(Boolean)
                const visibleMembers = teamMembers.slice(0, MAX_AVATARS)
                const hiddenMembersCount = teamMembers.length - MAX_AVATARS

                return (
                  <Card key={team.id} className="bg-slate-100">
                    <CardContent className="space-y-3 p-4">
                      <div className="flex items-center justify-between">
                        <div className="rounded-md bg-blue-100 p-2">
                          <Users className="h-6 w-6 text-blue-600" />
                        </div>
                        <div className="flex -space-x-2">
                          {visibleMembers.map((member) => (
                            <Avatar key={member!.id} className="h-8 w-8 border-2 border-slate-100">
                              <AvatarImage src={member!.avatar || "/placeholder.svg"} alt={member!.name} />
                              <AvatarFallback>{member!.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                            </Avatar>
                          ))}
                          {hiddenMembersCount > 0 && (
                            <Avatar className="h-8 w-8 border-2 border-slate-100">
                              <AvatarFallback className="bg-slate-200 text-xs text-slate-600">
                                +{hiddenMembersCount}
                              </AvatarFallback>
                            </Avatar>
                          )}
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-semibold">{team.name}</h3>
                          {team.verified && <CheckCircle2 className="h-4 w-4 text-blue-500" />}
                        </div>
                        <p className="text-sm text-slate-500">{team.members.length} members</p>
                      </div>
                      <p className="truncate text-sm text-slate-600">{team.description}</p>
                    </CardContent>
                  </Card>
                )
              })
            ) : (
              <div className="col-span-full flex h-48 items-center justify-center rounded-lg border-2 border-dashed border-slate-200 bg-white">
                <p className="text-slate-500">You are not a member of any response teams.</p>
              </div>
            )}
          </div>
        </TabsContent>
        <TabsContent value="all-teams" className="mt-4">
          <AllResponseTeamsManager teams={teams} setTeams={setTeams} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

function AddResponseTeamDialog({
  children,
  teams,
  setTeams,
}: {
  children: React.ReactNode
  teams: typeof initialTeams
  setTeams: React.Dispatch<React.SetStateAction<typeof initialTeams>>
}) {
  const [open, setOpen] = useState(false)
  const [selectedTeamIds, setSelectedTeamIds] = useState<string[]>([])

  const availableTeams = teams.filter((t) => !t.isOpsTeam)

  const handleSelectAll = (checked: boolean) => {
    setSelectedTeamIds(checked ? availableTeams.map((t) => t.id) : [])
  }

  const handleSelectRow = (teamId: string, checked: boolean) => {
    setSelectedTeamIds((prev) => (checked ? [...prev, teamId] : prev.filter((id) => id !== teamId)))
  }

  const handleAddTeams = () => {
    setTeams((currentTeams) =>
      currentTeams.map((team) => (selectedTeamIds.includes(team.id) ? { ...team, isOpsTeam: true } : team)),
    )
    setSelectedTeamIds([])
    setOpen(false)
  }

  const isAllSelected = selectedTeamIds.length > 0 && selectedTeamIds.length === availableTeams.length

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Add Response Teams</DialogTitle>
          <DialogDescription>Select teams to designate them as response teams.</DialogDescription>
        </DialogHeader>
        <div className="max-h-[60vh] overflow-y-auto pr-4">
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">
                    <Checkbox
                      checked={isAllSelected}
                      onCheckedChange={handleSelectAll}
                      aria-label="Select all"
                      className="translate-y-[2px]"
                    />
                  </TableHead>
                  <TableHead>Team</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Members</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {availableTeams.map((team) => (
                  <TableRow key={team.id} data-state={selectedTeamIds.includes(team.id) && "selected"}>
                    <TableCell>
                      <Checkbox
                        checked={selectedTeamIds.includes(team.id)}
                        onCheckedChange={(checked) => handleSelectRow(team.id, !!checked)}
                        aria-label={`Select ${team.name}`}
                        className="translate-y-[2px]"
                      />
                    </TableCell>
                    <TableCell className="font-medium">{team.name}</TableCell>
                    <TableCell>{team.type}</TableCell>
                    <TableCell>{team.members.length}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleAddTeams} disabled={selectedTeamIds.length === 0}>
            Add {selectedTeamIds.length > 0 ? selectedTeamIds.length : ""} team
            {selectedTeamIds.length > 1 ? "s" : ""}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// Add the new AllResponseTeamsManager component before OnCallSchedulesView
function AllResponseTeamsManager({
  teams,
  setTeams,
}: {
  teams: typeof initialTeams
  setTeams: React.Dispatch<React.SetStateAction<typeof initialTeams>>
}) {
  const [selectedTeamIds, setSelectedTeamIds] = useState<string[]>([])
  const responseTeams = teams.filter((t) => t.isOpsTeam)

  const handleRemoveFromResponse = () => {
    setTeams((currentTeams) =>
      currentTeams.map((team) => (selectedTeamIds.includes(team.id) ? { ...team, isOpsTeam: false } : team)),
    )
    setSelectedTeamIds([])
  }

  const handleSelectAll = (checked: boolean) => {
    setSelectedTeamIds(checked ? responseTeams.map((t) => t.id) : [])
  }

  const handleSelectRow = (teamId: string, checked: boolean) => {
    setSelectedTeamIds((prev) => (checked ? [...prev, teamId] : prev.filter((id) => id !== teamId)))
  }

  const isAllSelected = responseTeams.length > 0 && selectedTeamIds.length === responseTeams.length

  return (
    <Card className="bg-white">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">Manage Response Teams</h3>
            <p className="text-sm text-slate-500">Add or remove teams from operations response.</p>
          </div>
          <div className="flex gap-2">
            <AddResponseTeamDialog teams={teams} setTeams={setTeams}>
              <Button>Add response team</Button>
            </AddResponseTeamDialog>
            <Button variant="destructive" onClick={handleRemoveFromResponse} disabled={selectedTeamIds.length === 0}>
              Remove from response
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">
                  <Checkbox
                    checked={isAllSelected}
                    onCheckedChange={handleSelectAll}
                    aria-label="Select all"
                    className="translate-y-[2px]"
                  />
                </TableHead>
                <TableHead>Team</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Members</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {responseTeams.length > 0 ? (
                responseTeams.map((team) => (
                  <TableRow key={team.id} data-state={selectedTeamIds.includes(team.id) && "selected"}>
                    <TableCell>
                      <Checkbox
                        checked={selectedTeamIds.includes(team.id)}
                        onCheckedChange={(checked) => handleSelectRow(team.id, !!checked)}
                        aria-label={`Select ${team.name}`}
                        className="translate-y-[2px]"
                      />
                    </TableCell>
                    <TableCell className="font-medium">{team.name}</TableCell>
                    <TableCell>{team.type}</TableCell>
                    <TableCell>{team.members.length}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    No response teams found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}

// OnCallSchedulesView Component
function OnCallSchedulesView(): ReactElement {
  const scheduleDays = Array.from({ length: 14 }, (_, i) => {
    const date = new Date(2025, 6, 21 + i)
    return {
      day: ["S", "M", "T", "W", "T", "F", "S"][date.getDay()],
      date: date.getDate(),
    }
  })

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-sm text-slate-500">Operations / On-call schedules</p>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">IT team</h1>
          <Button variant="outline" className="bg-white">
            Show team alerts
          </Button>
        </div>
      </div>

      <Card className="bg-white">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="font-semibold">On-call</span>
              <Badge variant="secondary">In Search Teams...</Badge>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-semibold">Member roles</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Escalation policies</h2>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon">
              <Plus className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-5 w-5" />
            </Button>
          </div>
        </div>
        <Card className="bg-white">
          <CardContent className="p-4">
            <p className="font-semibold">IT team_escalation</p>
            <div className="mt-2 space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-slate-500" />
                <span>
                  On call users in <strong>IT team_schedule</strong>, if not acknowledged
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-slate-500" />
                <span>
                  Next user in <strong>IT team_schedule</strong>, if not acknowledged
                </span>
              </div>
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-slate-500" />
                <span>
                  All members of <strong>IT team</strong>, if not acknowledged
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Schedules</h2>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon">
              <Plus className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-5 w-5" />
            </Button>
          </div>
        </div>
        <Card className="bg-white">
          <CardHeader className="flex-row items-center justify-between border-b p-3">
            <div>
              <p className="font-semibold">IT team_schedule</p>
              <p className="text-xs text-slate-500">America/Los Angeles (UTC -07:00)</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                Add override
              </Button>
              <Button variant="outline" size="sm">
                Take on-call
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <Button variant="outline" size="icon" className="h-8 w-8 bg-transparent">
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" className="h-8 bg-transparent">
                  July 21 - August 3
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8 bg-transparent">
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="h-8 bg-transparent">
                  2 weeks <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" className="h-8 bg-transparent">
                  Timeline view <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <p className="mb-1 text-sm font-medium">Final</p>
                <div className="grid grid-cols-14 text-center text-xs">
                  {scheduleDays.map((day, i) => (
                    <div key={i} className="border-b border-slate-200 py-1">
                      <p className="text-slate-500">{day.day}</p>
                      <p>{day.date}</p>
                    </div>
                  ))}
                  <div className="col-span-14 grid grid-cols-14">
                    <div className="col-start-3 col-end-11 flex items-center justify-center rounded bg-purple-200 py-1">
                      <Avatar className="mr-2 h-5 w-5">
                        <AvatarImage src="/placeholder.svg?height=20&width=20" />
                        <AvatarFallback>AR</AvatarFallback>
                      </Avatar>
                      <span className="text-purple-800">Ashwini Rathihalli</span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <p className="mb-1 text-sm font-medium">Base</p>
                <div className="grid grid-cols-14 text-center text-xs">
                  {scheduleDays.map((day, i) => (
                    <div key={i} className="border-b border-slate-200 py-1">
                      <p className="text-slate-500">{day.day}</p>
                      <p>{day.date}</p>
                    </div>
                  ))}
                  <div className="col-span-14 grid grid-cols-14">
                    <div className="col-start-3 col-end-11 flex items-center justify-center rounded bg-purple-200 py-1">
                      <Avatar className="mr-2 h-5 w-5">
                        <AvatarImage src="/placeholder.svg?height=20&width=20" />
                        <AvatarFallback>AR</AvatarFallback>
                      </Avatar>
                      <span className="text-purple-800">Ashwini Rathihalli</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-4 flex justify-center">
              <Button variant="link" className="text-blue-600">
                Show fewer layers
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// Pill Input Component for Team Types
function TeamTypePillInput({
  selectedTypes,
  onTypeAdd,
  onTypeRemove,
}: {
  selectedTypes: string[]
  onTypeAdd: (type: string) => void
  onTypeRemove: (type: string) => void
}): ReactElement {
  const [open, setOpen] = useState(false)
  const availableTypes = teamTypes.filter((type) => !selectedTypes.includes(type))

  return (
    <div className="space-y-2">
      <p className="font-semibold">Allowed team types</p>
      <div className="flex min-h-10 w-full flex-wrap items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm">
        {selectedTypes.map((type) => (
          <Badge key={type} variant="secondary" className="gap-1 pr-1">
            {type}
            <button
              onClick={() => onTypeRemove(type)}
              className="rounded-full p-0.5 text-background ring-offset-background transition-colors hover:bg-background/30 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="sm" className="h-auto p-1 text-sm" disabled={availableTypes.length === 0}>
              <Plus className="mr-1 h-4 w-4" />
              Add type
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[200px] p-0" align="start">
            <Command>
              <CommandInput placeholder="Filter types..." />
              <CommandList>
                <CommandEmpty>No results found.</CommandEmpty>
                <CommandGroup>
                  {availableTypes.map((type) => (
                    <CommandItem
                      key={type}
                      value={type}
                      onSelect={(currentValue) => {
                        onTypeAdd(currentValue)
                        setOpen(false)
                      }}
                    >
                      <Check className={cn("mr-2 h-4 w-4", "opacity-0")} />
                      {type}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}

function TeamPillInput({
  selectedTeamIds,
  onTeamAdd,
  onTeamRemove,
}: {
  selectedTeamIds: string[]
  onTeamAdd: (teamId: string) => void
  onTeamRemove: (teamId: string) => void
}): ReactElement {
  const [open, setOpen] = useState(false)
  const availableTeams = initialTeams.filter((team) => !selectedTeamIds.includes(team.id))
  const selectedTeams = selectedTeamIds.map((id) => initialTeams.find((t) => t.id === id)).filter(Boolean)

  return (
    <div className="space-y-2">
      <p className="font-semibold">Allowed teams</p>
      <div className="flex min-h-10 w-full flex-wrap items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm">
        {selectedTeams.map((team) => (
          <Badge key={team!.id} variant="secondary" className="gap-1 pr-1">
            {team!.name}
            <button
              onClick={() => onTeamRemove(team!.id)}
              className="rounded-full p-0.5 text-background ring-offset-background transition-colors hover:bg-background/30 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="sm" className="h-auto p-1 text-sm" disabled={availableTeams.length === 0}>
              <Plus className="mr-1 h-4 w-4" />
              Add team
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[200px] p-0" align="start">
            <Command>
              <CommandInput placeholder="Filter teams..." />
              <CommandList>
                <CommandEmpty>No results found.</CommandEmpty>
                <CommandGroup>
                  {availableTeams.map((team) => (
                    <CommandItem
                      key={team.id}
                      value={team.name}
                      onSelect={() => {
                        onTeamAdd(team.id)
                        setOpen(false)
                      }}
                    >
                      <Check className={cn("mr-2 h-4 w-4", "opacity-0")} />
                      {team.name}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}

function TeamCustomQueryInput({
  query,
  onQueryChange,
}: {
  query: string
  onQueryChange: (query: string) => void
}): ReactElement {
  return (
    <div className="space-y-2">
      <Label htmlFor="custom-query" className="font-semibold">
        Custom query
      </Label>
      <Input
        id="custom-query"
        placeholder='e.g., location = "Sydney" AND level > 2'
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        className="bg-white font-mono text-sm"
      />
      <p className="text-xs text-slate-500">
        Use a JQL-like syntax to filter teams. Supported fields: `level` (number), `location` (string), `tags` (array of
        strings).
      </p>
    </div>
  )
}

// Project Settings View Component
function ProjectSettingsView({
  project,
  settings,
  setSettings,
  accessList,
  setAccessList,
  onBackToBoard,
}: {
  project: Project
  settings: ProjectSettings
  setSettings: (settings: ProjectSettings) => void
  accessList: ProjectAccess[]
  setAccessList: React.Dispatch<React.SetStateAction<ProjectAccess[]>>
  onBackToBoard: () => void
}): ReactElement {
  const handleAllowedTypesChange = (value: string) => {
    setSettings({ ...settings, allowedTeamTypes: value as ProjectAllowedTeamTypes })
  }

  const handleTypeAdd = (type: string) => {
    setSettings({
      ...settings,
      specificTeamTypes: [...settings.specificTeamTypes, type],
    })
  }

  const handleTypeRemove = (type: string) => {
    setSettings({
      ...settings,
      specificTeamTypes: settings.specificTeamTypes.filter((t) => t !== type),
    })
  }

  const handleTeamAdd = (teamId: string) => {
    setSettings({
      ...settings,
      specificTeamIds: [...settings.specificTeamIds, teamId],
    })
  }

  const handleTeamRemove = (teamId: string) => {
    setSettings({
      ...settings,
      specificTeamIds: settings.specificTeamIds.filter((id) => id !== teamId),
    })
  }

  const handleQueryChange = (query: string) => {
    setSettings({ ...settings, customQuery: query })
  }

  const handleAddPerson = (accessorId: string, type: "user" | "team", roleId: string) => {
    const newAccessEntry: ProjectAccess = {
      id: `pa-${Date.now()}`,
      projectId: project.id,
      accessorId,
      type,
      roleId,
    }
    setAccessList((prev) => [...prev, newAccessEntry])
  }

  const handleRemovePerson = (id: string) => {
    setAccessList((prev) => prev.filter((pa) => pa.id !== id))
  }

  const handleRoleChange = (id: string, newRoleId: string) => {
    setAccessList((prev) => prev.map((pa) => (pa.id === id ? { ...pa, roleId: newRoleId } : pa)))
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-sm text-slate-500">
          <button onClick={onBackToBoard} className="hover:underline">
            Projects
          </button>{" "}
          / {project.name}
        </p>
        <h1 className="text-2xl font-bold">Project settings</h1>
      </div>
      <Tabs defaultValue="teams" className="w-full">
        <TabsList>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="teams">Teams</TabsTrigger>
          <TabsTrigger value="access">Access</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>
        <TabsContent value="teams" className="mt-4">
          <Card className="bg-white">
            <CardHeader>
              <h3 className="text-lg font-semibold">Team Field Settings</h3>
              <p className="text-sm text-slate-500">Control which teams can be assigned to issues in this project.</p>
            </CardHeader>
            <CardContent className="space-y-6">
              <RadioGroup value={settings.allowedTeamTypes} onValueChange={handleAllowedTypesChange}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="global" id="global" />
                  <Label htmlFor="global">Use global setting</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="all" id="all" />
                  <Label htmlFor="all">Allow all teams</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="specific" id="specific" />
                  <Label htmlFor="specific">Allow only specific team types</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="specific_teams" id="specific_teams" />
                  <Label htmlFor="specific_teams">Allow only specific teams</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="custom" id="custom" />
                  <Label htmlFor="custom">Allow teams based on query</Label>
                </div>
              </RadioGroup>

              {settings.allowedTeamTypes === "specific" && (
                <div className="ml-6 border-l-2 pl-6">
                  <TeamTypePillInput
                    selectedTypes={settings.specificTeamTypes}
                    onTypeAdd={handleTypeAdd}
                    onTypeRemove={handleTypeRemove}
                  />
                </div>
              )}
              {settings.allowedTeamTypes === "specific_teams" && (
                <div className="ml-6 border-l-2 pl-6">
                  <TeamPillInput
                    selectedTeamIds={settings.specificTeamIds}
                    onTeamAdd={handleTeamAdd}
                    onTeamRemove={handleTeamRemove}
                  />
                </div>
              )}
              {settings.allowedTeamTypes === "custom" && (
                <div className="ml-6 border-l-2 pl-6">
                  <TeamCustomQueryInput query={settings.customQuery} onQueryChange={handleQueryChange} />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="access" className="mt-4">
          <Card className="bg-white">
            <CardHeader className="flex-row items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">Project access</h3>
                <p className="text-sm text-slate-500">Manage who can view and edit your project.</p>
              </div>
              <AddPeoplePopover onAdd={handleAddPerson} currentAccessIds={accessList.map((a) => a.accessorId)} />
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {accessList.map((access) => {
                  const accessor =
                    access.type === "user"
                      ? users.find((u) => u.id === access.accessorId)
                      : initialTeams.find((t) => t.id === access.accessorId)
                  if (!accessor) return null

                  return (
                    <div key={access.id} className="flex items-center justify-between rounded-md p-2 hover:bg-slate-50">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage
                            src={
                              access.type === "user"
                                ? (accessor as (typeof users)[0]).avatar
                                : "/placeholder.svg?height=32&width=32&query=team+icon"
                            }
                          />
                          <AvatarFallback>
                            {access.type === "user" ? accessor.name.slice(0, 2).toUpperCase() : "T"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{accessor.name}</p>
                          {access.type === "team" && <p className="text-xs text-slate-500">Team</p>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <RoleSelector
                          selectedRoleId={access.roleId}
                          onRoleChange={(newRoleId) => handleRoleChange(access.id, newRoleId)}
                        />
                        <Button variant="ghost" size="sm" onClick={() => handleRemovePerson(access.id)}>
                          Remove
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function AddPeoplePopover({
  onAdd,
  currentAccessIds,
}: {
  onAdd: (accessorId: string, type: "user" | "team", roleId: string) => void
  currentAccessIds: string[]
}) {
  const [open, setOpen] = useState(false)
  const [selectedAccessor, setSelectedAccessor] = useState<{ id: string; type: "user" | "team" } | null>(null)
  const [selectedRoleId, setSelectedRoleId] = useState(roles[1].id) // Default to "Member"

  const availablePeople = [
    ...users.map((u) => ({ ...u, type: "user" as const })),
    ...initialTeams.map((t) => ({ ...t, type: "team" as const })),
  ].filter((p) => !currentAccessIds.includes(p.id))

  const handleAddClick = () => {
    if (selectedAccessor) {
      onAdd(selectedAccessor.id, selectedAccessor.type, selectedRoleId)
      setSelectedAccessor(null)
      setOpen(false)
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button>Add people</Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="space-y-4">
          <h4 className="font-medium leading-none">Add people to project</h4>
          <div className="space-y-2">
            <Label>Person or team</Label>
            <Command>
              <CommandInput placeholder="Search users or teams..." />
              <CommandList>
                <CommandEmpty>No results found.</CommandEmpty>
                <CommandGroup>
                  {availablePeople.map((person) => (
                    <CommandItem
                      key={person.id}
                      value={person.name}
                      onSelect={() => setSelectedAccessor({ id: person.id, type: person.type })}
                    >
                      <Check
                        className={cn("mr-2 h-4 w-4", selectedAccessor?.id === person.id ? "opacity-100" : "opacity-0")}
                      />
                      {person.name}
                      <span className="ml-auto text-xs text-slate-500">{person.type}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </div>
          <div className="space-y-2">
            <Label>Role</Label>
            <RoleSelector selectedRoleId={selectedRoleId} onRoleChange={setSelectedRoleId} />
          </div>
          <Button onClick={handleAddClick} disabled={!selectedAccessor} className="w-full">
            Add
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

function RoleSelector({
  selectedRoleId,
  onRoleChange,
}: {
  selectedRoleId: string
  onRoleChange: (roleId: string) => void
}) {
  const selectedRole = roles.find((r) => r.id === selectedRoleId)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="w-[150px] justify-between bg-white">
          {selectedRole?.name || "Select role"} <ChevronDown className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-[150px]">
        {roles.map((role) => (
          <DropdownMenuItem key={role.id} onSelect={() => onRoleChange(role.id)}>
            {role.name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

// Global Settings View Component
function GlobalSettingsView({
  settings,
  setSettings,
  onBack,
}: {
  settings: GlobalTeamSettings
  setSettings: React.Dispatch<React.SetStateAction<GlobalTeamSettings>>
  onBack: () => void
}): ReactElement {
  const [activeTab, setActiveTab] = useState("Teams")

  const handleAllowedTypesChange = (value: string) => {
    setSettings((prev) => ({ ...prev, allowedTeamTypes: value as GlobalAllowedTeamTypes }))
  }

  const handleTypeAdd = (type: string) => {
    setSettings((prev) => ({
      ...prev,
      specificTeamTypes: [...prev.specificTeamTypes, type],
    }))
  }

  const handleTypeRemove = (type: string) => {
    setSettings((prev) => ({
      ...prev,
      specificTeamTypes: prev.specificTeamTypes.filter((t) => t !== type),
    }))
  }

  const handleTeamAdd = (teamId: string) => {
    setSettings((prev) => ({
      ...prev,
      specificTeamIds: [...prev.specificTeamIds, teamId],
    }))
  }

  const handleTeamRemove = (teamId: string) => {
    setSettings((prev) => ({
      ...prev,
      specificTeamIds: prev.specificTeamIds.filter((id) => id !== teamId),
    }))
  }

  const handleQueryChange = (query: string) => {
    setSettings((prev) => ({ ...prev, customQuery: query }))
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={onBack} className="h-8 w-8">
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold">Jira Administration</h1>
      </div>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
        <aside className="col-span-1">
          <nav className="flex flex-col space-y-2">
            <h3 className="px-3 text-xs font-semibold uppercase text-slate-500">Settings</h3>
            <GlobalSettingsSidebarItem
              icon={Folder}
              text="Products"
              active={activeTab === "Products"}
              onClick={() => setActiveTab("Products")}
            />
            <GlobalSettingsSidebarItem
              icon={CreditCard}
              text="Billing"
              active={activeTab === "Billing"}
              onClick={() => setActiveTab("Billing")}
            />
            <GlobalSettingsSidebarItem
              icon={Users}
              text="User management"
              active={activeTab === "User management"}
              onClick={() => setActiveTab("User management")}
            />
            <GlobalSettingsSidebarItem
              icon={Users}
              text="Teams"
              active={activeTab === "Teams"}
              onClick={() => setActiveTab("Teams")}
            />
            <GlobalSettingsSidebarItem
              icon={Lock}
              text="Security"
              active={activeTab === "Security"}
              onClick={() => setActiveTab("Security")}
            />
          </nav>
        </aside>
        <main className="col-span-1 md:col-span-3">
          {activeTab === "Teams" && (
            <Card className="bg-white">
              <CardHeader>
                <h3 className="text-lg font-semibold">Global Team Settings</h3>
                <p className="text-sm text-slate-500">
                  This setting applies to all projects unless a project has its own override.
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                <RadioGroup value={settings.allowedTeamTypes} onValueChange={handleAllowedTypesChange}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="all" id="global-all" />
                    <Label htmlFor="global-all">Allow all teams</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="specific" id="global-specific" />
                    <Label htmlFor="global-specific">Allow only specific team types</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="specific_teams" id="global-specific_teams" />
                    <Label htmlFor="global-specific_teams">Allow only specific teams</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="custom" id="global-custom" />
                    <Label htmlFor="global-custom">Allow teams based on query</Label>
                  </div>
                </RadioGroup>

                {settings.allowedTeamTypes === "specific" && (
                  <div className="ml-6 border-l-2 pl-6">
                    <TeamTypePillInput
                      selectedTypes={settings.specificTeamTypes}
                      onTypeAdd={handleTypeAdd}
                      onTypeRemove={handleTypeRemove}
                    />
                  </div>
                )}
                {settings.allowedTeamTypes === "specific_teams" && (
                  <div className="ml-6 border-l-2 pl-6">
                    <TeamPillInput
                      selectedTeamIds={settings.specificTeamIds}
                      onTeamAdd={handleTeamAdd}
                      onTeamRemove={handleTeamRemove}
                    />
                  </div>
                )}
                {settings.allowedTeamTypes === "custom" && (
                  <div className="ml-6 border-l-2 pl-6">
                    <TeamCustomQueryInput query={settings.customQuery} onQueryChange={handleQueryChange} />
                  </div>
                )}
              </CardContent>
            </Card>
          )}
          {activeTab !== "Teams" && (
            <div className="flex h-64 items-center justify-center rounded-lg border-2 border-dashed border-slate-200 bg-white">
              <p className="text-slate-500">{activeTab} settings would be here.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

function GlobalSettingsSidebarItem({
  icon: Icon,
  text,
  active,
  onClick,
}: {
  icon: React.ElementType
  text: string
  active: boolean
  onClick: () => void
}): ReactElement {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-medium ${
        active ? "bg-blue-100 text-blue-700" : "text-slate-700 hover:bg-slate-100"
      }`}
    >
      <Icon className="h-5 w-5" />
      <span>{text}</span>
    </button>
  )
}
