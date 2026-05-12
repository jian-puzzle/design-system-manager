import fs from 'node:fs/promises'
import { paths } from './paths.js'

interface Config {
  figmaPat?: string
}

async function read(): Promise<Config> {
  try {
    const raw = await fs.readFile(paths.configFile, 'utf8')
    return JSON.parse(raw) as Config
  } catch {
    return {}
  }
}

async function write(cfg: Config) {
  await fs.writeFile(paths.configFile, JSON.stringify(cfg, null, 2), 'utf8')
  // Best-effort lockdown of permissions
  try {
    await fs.chmod(paths.configFile, 0o600)
  } catch {}
}

export const config = {
  read,
  write,
}
