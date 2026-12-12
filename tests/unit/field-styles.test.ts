import { readFileSync } from "node:fs"
import { describe, expect, test } from "vitest"

// Devuelve el contenido de cada bloque `@layer components { ... }` de la hoja global.
function layerComponentsBlocks(css: string): string[] {
  const blocks: string[] = []
  let from = 0
  for (;;) {
    const start = css.indexOf("@layer components", from)
    if (start === -1) return blocks
    const open = css.indexOf("{", start)
    let depth = 0
    let end = open
    for (; end < css.length; end++) {
      if (css[end] === "{") depth++
      else if (css[end] === "}" && --depth === 0) break
    }
    blocks.push(css.slice(open + 1, end))
    from = end + 1
  }
}

describe("estilos de campos (.input y .select)", () => {
  const css = readFileSync("app/globals.css", "utf8")
  const outsideLayers = layerComponentsBlocks(css).reduce((rest, block) => rest.replace(block, ""), css)

  // Fuera de una capa, `width:100%` le gana a utilidades como `sm:w-44` y el
  // selector de tipo de documento aplasta la caja del número en la búsqueda.
  test("viven en @layer components para que las utilidades de ancho puedan ajustarlos", () => {
    expect(layerComponentsBlocks(css).join("\n")).toMatch(/\.input,\s*\.select\s*\{[^}]*width:\s*100%/)
    expect(outsideLayers).not.toMatch(/\.select\s*[,{]/)
    expect(outsideLayers).not.toMatch(/\.input\s*[,{]/)
  })
})
