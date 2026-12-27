import { cpSync, copyFileSync } from 'node:fs'
export function copySdkGuides(stage) {
  cpSync('docs',stage+'/docs',{recursive:true})
  copyFileSync('README.md',stage+'/README.md')
}
