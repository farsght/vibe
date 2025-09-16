import type { UIMessageStreamWriter, UIMessage } from 'ai'
import type { DataPart } from '@/ai/messages/data-parts'
import { getContents, type File } from '@/ai/tools/generate-files/get-contents'
import { getModelOptions } from '@/ai/gateway'
import { tool } from 'ai'
import description from './generate-local-files.md'
import { mkdir, writeFile } from 'fs/promises'
import path from 'path'
import z from 'zod/v3'

interface Params {
  modelId: string
  writer: UIMessageStreamWriter<UIMessage<never, DataPart>>
}

export const generateLocalFiles = ({ writer, modelId }: Params) =>
  tool({
    description,
    inputSchema: z.object({
      projectName: z.string().min(1),
      paths: z.array(z.string()).min(1),
    }),
    execute: async ({ projectName, paths }, { toolCallId, messages }) => {
      const projectRoot = path.join(process.cwd(), 'projects', projectName)

      writer.write({
        id: toolCallId,
        type: 'data-generating-files',
        data: { paths: [], status: 'generating' },
      })

      // Reuse content generation but write locally
      const iterator = getContents({ messages, modelId, paths })
      const written: string[] = []

      for await (const chunk of iterator) {
        if (chunk.files.length > 0) {
          // ensure directories and write
          for (const file of chunk.files) {
            const dest = path.join(projectRoot, file.path)
            const dir = path.dirname(dest)
            await mkdir(dir, { recursive: true })
            await writeFile(dest, file.content, { encoding: 'utf8' })
            written.push(path.join('projects', projectName, file.path))
          }

          writer.write({
            id: toolCallId,
            type: 'data-generating-files',
            data: { paths: written.slice(), status: 'uploaded' },
          })
        } else {
          writer.write({
            id: toolCallId,
            type: 'data-generating-files',
            data: { paths: chunk.paths, status: 'generating' },
          })
        }
      }

      writer.write({
        id: toolCallId,
        type: 'data-generating-files',
        data: { paths: written, status: 'done' },
      })

      return `Generated ${written.length} files under projects/${projectName}`
    },
  })


