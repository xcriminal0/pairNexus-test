import { MediaDeleteButton } from '@/components/MediaDeleteButton'
import { MediaThumbnail } from '@/components/MediaThumbnail'
import { MediaUploader } from '@/components/MediaUploader'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Media } from '@/lib/api-client'
import { getAuthCookie, requireUser, withApiAuth } from '@/lib/auth'

export default async function MediaPage() {
  await requireUser()
  const cookie = getAuthCookie() ?? ''
  const { mediaAssets } = await withApiAuth(Media.list(cookie))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Media</h2>
      </div>
      <MediaUploader cookie={cookie} />
      {mediaAssets.length === 0 ? (
        <p className="text-center py-12 text-muted-foreground">No media assets yet. Upload your first file above.</p>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">Preview</TableHead>
                <TableHead>publicId</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Dimensions</TableHead>
                <TableHead className="w-[80px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mediaAssets.map((a) => (
                <TableRow key={a._id}>
                  <TableCell>
                    <MediaThumbnail asset={a} cookie={cookie} />
                  </TableCell>
                  <TableCell className="font-mono text-sm">{a.publicId}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{a.mimeType}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{a.width}×{a.height}</TableCell>
                  <TableCell><MediaDeleteButton id={a._id} cookie={cookie} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
