"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function HomePage() {
  const router = useRouter()

  useEffect(() => {
    // Redirect to teams app on load
    router.push("/teams")
  }, [router])

  return (
    <div className="flex h-screen w-full items-center justify-center bg-[#F4F5F7]">
      <div className="text-center">
        <div className="mb-4">
          <div className="rounded bg-[#2684FF] p-3 inline-block">
            <svg width="32" height="32" viewBox="0 0 24 24" role="presentation" className="text-white">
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
        </div>
        <h1 className="text-2xl font-bold text-slate-800 mb-2">Atlassian Teams</h1>
        <p className="text-slate-600">Redirecting to Teams app...</p>
      </div>
    </div>
  )
}
