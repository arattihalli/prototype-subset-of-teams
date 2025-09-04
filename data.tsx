export const teams = [
  {
    id: "team-vitafleet",
    name: "VitaFleet Web Dev Team",
    description: "Builds and maintains the VitaFleet web platform and payment systems.",
    detailedDescription:
      "Based in vibrant Sydney, Australia, the VitaFleet Web Dev team focuses on enhancing VitaFleet's online services. They've advanced by migrating the payment gateway to Stripe, ensuring seamless, secure transactions. Their dedication to excellence fuels ongoing innovation.",
    verified: true,
    type: "Marketing",
    parentId: "dept-marketing",
    members: ["member-1", "member-2", "member-3", "member-4", "member-5", "member-6"],
    level: 2,
    location: "Sydney",
    tags: ["web-development", "payment-systems", "vitafleet"],
    isOpsTeam: false,
    agents: 3,
    iconColor: "bg-yellow-500",
    emoji: "🚗",
    childTeams: ["team-software-dev"],
  },
]

// Add detailed team members data
export const teamMembers = [
  {
    id: "member-1",
    name: "Brooke Hartwell",
    title: "Engineering Manager",
    location: "Sydney",
    avatar: "/placeholder.svg?height=80&width=80",
    teamId: "team-vitafleet",
  },
  {
    id: "member-2",
    name: "Priya Hansra",
    title: "Marketing Manager",
    location: "Seattle",
    avatar: "/placeholder.svg?height=80&width=80",
    teamId: "team-vitafleet",
  },
  {
    id: "member-3",
    name: "Eli Young",
    title: "Sales Lead",
    location: "Melbourne",
    avatar: "/placeholder.svg?height=80&width=80",
    teamId: "team-vitafleet",
  },
  {
    id: "member-4",
    name: "Veronica Rodriguez",
    title: "Principal Developer",
    location: "Wollongong",
    avatar: "/placeholder.svg?height=80&width=80",
    teamId: "team-vitafleet",
  },
  {
    id: "member-5",
    name: "Stefanie Auer",
    title: "Principal Developer",
    location: "Santa Monica",
    avatar: "/placeholder.svg?height=80&width=80",
    teamId: "team-vitafleet",
  },
  {
    id: "member-6",
    name: "Alexandra Constantinopoulos-Richardson",
    title: "Product Manager",
    location: "Location not available",
    avatar: "/placeholder.svg?height=80&width=80",
    teamId: "team-vitafleet",
  },
]

// Add team agents data
export const teamAgents = [
  {
    id: "agent-1",
    name: "Decision Director",
    provider: "by Atlassian",
    color: "bg-green-500",
    teamId: "team-vitafleet",
    icon: "🤖",
  },
  {
    id: "agent-2",
    name: "Release notes",
    provider: "by Atlassian",
    color: "bg-orange-500",
    teamId: "team-vitafleet",
    icon: "📝",
  },
  {
    id: "agent-3",
    name: "Feature Flag",
    provider: "by Atlassian",
    color: "bg-blue-500",
    teamId: "team-vitafleet",
    icon: "🚩",
  },
]

// Add team links data
export const teamLinks = [
  {
    id: "link-1",
    name: "VitaFleet Deployment & Scheduling",
    type: "Confluence space",
    icon: "📋",
    teamId: "team-vitafleet",
    color: "bg-blue-100",
  },
  {
    id: "link-2",
    name: "VitaFleet Web Dev",
    type: "Jira board",
    icon: "🔧",
    teamId: "team-vitafleet",
    color: "bg-blue-100",
  },
  {
    id: "link-3",
    name: "Brand Guidelines & Messaging Framework",
    type: "Notion Doc",
    icon: "📝",
    teamId: "team-vitafleet",
    color: "bg-gray-100",
  },
  {
    id: "link-4",
    name: "Engineering",
    type: "Confluence Space",
    icon: "⚙️",
    teamId: "team-vitafleet",
    color: "bg-blue-100",
  },
  {
    id: "link-5",
    name: "Engineering",
    type: "Loom Space",
    icon: "🎥",
    teamId: "team-vitafleet",
    color: "bg-purple-100",
  },
  {
    id: "link-6",
    name: "Team roster",
    type: "Google Sheet",
    icon: "📊",
    teamId: "team-vitafleet",
    color: "bg-green-100",
  },
  {
    id: "link-7",
    name: "vita-web-deb",
    type: "Slack Channel",
    icon: "💬",
    teamId: "team-vitafleet",
    color: "bg-purple-100",
  },
]
