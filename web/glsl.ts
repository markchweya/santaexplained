// Splices a GLSL chunk from web/shaders/ into a standard three.js material: the chunk gets the
// world position in a varying and returns a tone that multiplies the surface colour.
export async function loadChunk(name: string): Promise<string> { return (await fetch(`shaders/${name}.glsl`)).text(); }
export function toned(m: any, src: string, varying: string, call: string, uniforms: Record<string, any> = {}, defines = ''): any {
  m.onBeforeCompile = (sh: any) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 ${varying};`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${varying} = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${defines}\n${src}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb *= ${call};`);
  };
  m.customProgramCacheKey = () => call + defines; return m;
}
