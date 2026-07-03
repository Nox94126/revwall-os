"use client"

import { useState, useMemo, useRef } from "react"
import { useFiles } from "@/lib/storage-hooks"
import { Plus, FolderOpen, File, Trash2, Download, Upload, Search, Image, FileText, Archive } from "lucide-react"
import type { FileAsset } from "@/lib/local-storage"

const FOLDERS = ["General", "Documents", "Images", "Trading", "Finance", "Study", "Backups"]

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function getFileIcon(type: string) {
  if (type.startsWith("image/")) return Image
  if (type.includes("pdf") || type.includes("text")) return FileText
  if (type.includes("zip") || type.includes("json")) return Archive
  return File
}

export default function FilesPage() {
  const { files, upload, remove } = useFiles()
  const [folder, setFolder] = useState("ALL")
  const [search, setSearch] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const filtered = useMemo(() => {
    let f = files
    if (folder !== "ALL") f = f.filter(x => (x.folder || "General") === folder)
    if (search) f = f.filter(x => x.name.toLowerCase().includes(search.toLowerCase()))
    return f.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [files, folder, search])

  const totalSize = files.reduce((s, f) => s + f.size, 0)

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files
    if (!selected) return
    Array.from(selected).forEach(file => {
      const reader = new FileReader()
      reader.onload = (ev) => {
        upload({
          name: file.name,
          type: file.type || "application/octet-stream",
          size: file.size,
          data: ev.target?.result as string,
          folder: folder === "ALL" ? "General" : folder,
          tags: [],
        })
      }
      reader.readAsDataURL(file)
    })
    e.target.value = ""
  }

  const handleDownload = (file: FileAsset) => {
    if (!file.data) return
    const a = document.createElement("a")
    a.href = file.data
    a.download = file.name
    a.click()
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold uppercase tracking-wide">File Manager</h1>
          <p className="text-xs text-text-muted mt-0.5">{files.length} files · {formatSize(totalSize)} stored locally</p>
        </div>
        <div className="flex gap-2">
          <input ref={fileInputRef} type="file" multiple className="hidden" onChange={handleUpload} />
          <button onClick={() => fileInputRef.current?.click()} className="btn-gold px-4 py-2 text-sm flex items-center gap-2">
            <Upload className="h-4 w-4" /> Upload Files
          </button>
        </div>
      </div>

      <div className="glass-card rounded-xl p-4 border border-blue/20 bg-blue/5">
        <div className="flex items-start gap-3">
          <FolderOpen className="h-5 w-5 text-blue shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-text-main">Browser Storage</p>
            <p className="text-xs text-text-muted mt-1">
              Files are stored in localStorage as base64. Keep uploads under ~5MB for best performance on shared hosting.
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-muted" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search files..."
            className="input-premium w-full pl-9 text-sm" />
        </div>
        <div className="flex gap-1 flex-wrap">
          {["ALL", ...FOLDERS].map(f => (
            <button key={f} onClick={() => setFolder(f)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${folder === f ? "bg-gold/20 border-gold/40 text-gold" : "border-border text-text-muted hover:text-text-main"}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-16 text-center">
          <FolderOpen className="h-16 w-16 text-text-muted/20 mx-auto mb-4" />
          <h3 className="text-lg font-display text-text-muted">No files yet</h3>
          <p className="text-sm text-text-dim mt-1">Upload documents, screenshots, and backups</p>
          <button onClick={() => fileInputRef.current?.click()} className="btn-gold px-6 py-2.5 text-sm mt-5">Upload First File</button>
        </div>
      ) : (
        <div className="glass-card rounded-2xl overflow-hidden">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Folder</th>
                <th>Size</th>
                <th>Date</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(file => {
                const Icon = getFileIcon(file.type)
                return (
                  <tr key={file.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-text-muted shrink-0" />
                        <span className="truncate max-w-[200px]">{file.name}</span>
                      </div>
                    </td>
                    <td><span className="text-xs text-text-muted">{file.folder || "General"}</span></td>
                    <td><span className="font-mono text-xs">{formatSize(file.size)}</span></td>
                    <td><span className="text-xs text-text-muted">{new Date(file.createdAt).toLocaleDateString()}</span></td>
                    <td>
                      <div className="flex items-center justify-end gap-1">
                        {file.data && (
                          <button onClick={() => handleDownload(file)} className="p-1.5 text-text-muted hover:text-green rounded-lg hover:bg-green/10 transition-colors">
                            <Download className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button onClick={() => remove(file.id)} className="p-1.5 text-text-muted hover:text-red rounded-lg hover:bg-red/10 transition-colors">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
