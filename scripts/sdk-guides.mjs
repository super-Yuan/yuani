import { cpSync, copyFileSync } from 'node:fs'
export function copySdkGuides(stage) {
  cpSync('docs',stage+'/docs',{recursive:true})
  for (const name of ['README.md','LICENSE']) copyFileSync(name,stage+'/'+name)
}
