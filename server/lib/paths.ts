import os from 'node:os'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const projectRoot = path.resolve(__dirname, '..', '..')
const designSystem = path.join(projectRoot, 'design-system')
const configDir = path.join(os.homedir(), '.design-system-manager')
const configFile = path.join(configDir, 'config.json')

if (!fs.existsSync(configDir)) fs.mkdirSync(configDir, { recursive: true })

export const paths = {
  projectRoot,
  designSystem,
  tokens: path.join(designSystem, 'tokens'),
  components: path.join(designSystem, 'components'),
  templates: path.join(designSystem, 'templates'),
  configDir,
  configFile,
}

for (const dir of [paths.tokens, paths.components, paths.templates]) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
}
