'use client'

import { useEffect, useState } from 'react'
import { AppLayout, PageHeader, EmptyState, DataCard } from '@/components/shared'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Video, Plus, Play, Music, Mic, BookOpen, Calendar } from 'lucide-react'
import { formatDate } from '@/lib/helpers'

interface Media {
  id: string
  title: string
  description: string | null
  type: string
  fileUrl: string
  speaker: string | null
  serviceDate: string | null
  createdAt: string
}

export default function MediaPage() {
  const [media, setMedia] = useState<Media[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'SERMON',
    fileUrl: '',
    speaker: '',
    serviceDate: '',
  })

  useEffect(() => {
    fetchMedia()
  }, [])

  const fetchMedia = async () => {
    try {
      const response = await fetch('/api/media')
      const data = await response.json()
      if (data.success) {
        setMedia(data.media)
      }
    } catch (error) {
      console.error('Failed to fetch media:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const response = await fetch('/api/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      
      const data = await response.json()
      if (data.success) {
        setIsDialogOpen(false)
        setFormData({
          title: '',
          description: '',
          type: 'SERMON',
          fileUrl: '',
          speaker: '',
          serviceDate: '',
        })
        fetchMedia()
      }
    } catch (error) {
      console.error('Failed to create media:', error)
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'SERMON': return Mic
      case 'WORSHIP': return Music
      case 'TEACHING': return BookOpen
      default: return Video
    }
  }

  const sermons = media.filter(m => m.type === 'SERMON')
  const worship = media.filter(m => m.type === 'WORSHIP')
  const teachings = media.filter(m => m.type === 'TEACHING')

  return (
    <AppLayout>
      <PageHeader title="Media" description="Manage sermons, worship, and teaching resources">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Media
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Media</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value) => setFormData({ ...formData, type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SERMON">Sermon</SelectItem>
                      <SelectItem value="WORSHIP">Worship</SelectItem>
                      <SelectItem value="TEACHING">Teaching</SelectItem>
                      <SelectItem value="TESTIMONY">Testimony</SelectItem>
                      <SelectItem value="OTHER">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="speaker">Speaker</Label>
                  <Input
                    id="speaker"
                    value={formData.speaker}
                    onChange={(e) => setFormData({ ...formData, speaker: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="fileUrl">File URL *</Label>
                <Input
                  id="fileUrl"
                  type="url"
                  value={formData.fileUrl}
                  onChange={(e) => setFormData({ ...formData, fileUrl: e.target.value })}
                  placeholder="https://..."
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="serviceDate">Service Date</Label>
                <Input
                  id="serviceDate"
                  type="date"
                  value={formData.serviceDate}
                  onChange={(e) => setFormData({ ...formData, serviceDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                />
              </div>
              <Button type="submit" className="w-full">
                Add Media
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {/* Summary */}
      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <DataCard title="Sermons" value={sermons.length} icon={Mic} />
        <DataCard title="Worship" value={worship.length} icon={Music} />
        <DataCard title="Teachings" value={teachings.length} icon={BookOpen} />
      </div>

      {/* Media List */}
      <Card>
        <CardHeader>
          <CardTitle>All Media</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : media.length === 0 ? (
            <EmptyState
              icon={Video}
              title="No media found"
              description="Add your first sermon or teaching resource"
              action={
                <Button onClick={() => setIsDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Media
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {media.map((item) => {
                const TypeIcon = getTypeIcon(item.type)
                return (
                  <div
                    key={item.id}
                    className="flex flex-col p-4 rounded-lg border hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <div className="rounded-lg bg-primary/10 p-2">
                        <TypeIcon className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{item.title}</p>
                        <Badge variant="secondary" className="mt-1">
                          {item.type}
                        </Badge>
                      </div>
                    </div>
                    {item.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                        {item.description}
                      </p>
                    )}
                    <div className="flex items-center justify-between mt-auto pt-3 border-t text-sm text-muted-foreground">
                      <span>{item.speaker || 'Unknown'}</span>
                      {item.serviceDate && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(item.serviceDate, 'MMM d')}
                        </span>
                      )}
                    </div>
                    <Button variant="outline" size="sm" className="mt-3" asChild>
                      <a href={item.fileUrl} target="_blank" rel="noopener noreferrer">
                        <Play className="h-4 w-4 mr-2" />
                        Play
                      </a>
                    </Button>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </AppLayout>
  )
}
