import type { JSONContent } from "@tiptap/core"

function renderInline(nodes?: JSONContent[]): string {
  if (!nodes) return ""
  return nodes
    .map((node) => {
      if (node.type === "hardBreak") return "  \n"
      if (node.type === "text") {
        let text = node.text ?? ""
        for (const mark of node.marks ?? []) {
          if (mark.type === "code") text = `\`${text}\``
          else if (mark.type === "bold") text = `**${text}**`
          else if (mark.type === "italic") text = `*${text}*`
          else if (mark.type === "strike") text = `~~${text}~~`
          else if (mark.type === "highlight") text = `==${text}==`
          else if (mark.type === "link" && mark.attrs?.href) {
            text = `[${text}](${String(mark.attrs.href)})`
          }
        }
        return text
      }
      return renderInline(node.content)
    })
    .join("")
}

function renderTable(node: JSONContent): string {
  const rows = node.content ?? []
  if (!rows.length) return ""

  const matrix = rows.map((row) =>
    (row.content ?? []).map((cell) =>
      (cell.content ?? [])
        .map((child) => renderInline(child.content))
        .join(" ")
        .replace(/\|/g, "\\|")
        .trim()
    )
  )

  const colCount = Math.max(...matrix.map((r) => r.length), 1)
  const padRow = (r: string[]) =>
    `| ${Array.from({ length: colCount }, (_, i) => r[i] ?? "").join(" | ")} |`

  const header = padRow(matrix[0] ?? [])
  const divider = `| ${Array.from({ length: colCount }, () => "---").join(" | ")} |`
  const body = matrix.slice(1).map(padRow)

  return [header, divider, ...body].join("\n")
}

function renderNode(node: JSONContent, indent = ""): string {
  switch (node.type) {
    case "doc":
      return (node.content ?? [])
        .map((child) => renderNode(child))
        .filter(Boolean)
        .join("\n\n")

    case "heading": {
      const level = Math.min(Math.max(Number(node.attrs?.level) || 1, 1), 6)
      return `${"#".repeat(level)} ${renderInline(node.content)}`
    }

    case "paragraph":
      return `${indent}${renderInline(node.content)}`

    case "bulletList":
      return (node.content ?? [])
        .map((item) => {
          const lines = (item.content ?? []).map((child, idx) =>
            idx === 0
              ? `${indent}- ${renderNode(child).trimStart()}`
              : renderNode(child, `${indent}  `)
          )
          return lines.join("\n")
        })
        .join("\n")

    case "orderedList":
      return (node.content ?? [])
        .map((item, index) => {
          const lines = (item.content ?? []).map((child, idx) =>
            idx === 0
              ? `${indent}${index + 1}. ${renderNode(child).trimStart()}`
              : renderNode(child, `${indent}   `)
          )
          return lines.join("\n")
        })
        .join("\n")

    case "taskList":
      return (node.content ?? [])
        .map((item) => {
          const mark = item.attrs?.checked ? "x" : " "
          const text = (item.content ?? [])
            .map((child) => renderNode(child).trim())
            .join(" ")
          return `${indent}- [${mark}] ${text}`
        })
        .join("\n")

    case "blockquote":
      return (node.content ?? [])
        .map((child) =>
          renderNode(child)
            .split("\n")
            .map((line) => `> ${line}`)
            .join("\n")
        )
        .join("\n>\n")

    case "callout": {
      const tone = String(node.attrs?.tone || "info").toUpperCase()
      const inner = (node.content ?? [])
        .map((child) => renderNode(child))
        .join("\n")
      return `> [!${tone}]\n${inner
        .split("\n")
        .map((line) => `> ${line}`)
        .join("\n")}`
    }

    case "codeBlock": {
      const lang = String(node.attrs?.language || "")
      const code = (node.content ?? []).map((n) => n.text ?? "").join("")
      return `\`\`\`${lang}\n${code}\n\`\`\``
    }

    case "horizontalRule":
      return "---"

    case "table":
      return renderTable(node)

    case "details": {
      const summary = node.content?.find((c) => c.type === "detailsSummary")
      const content = node.content?.find((c) => c.type === "detailsContent")
      const summaryText = renderInline(summary?.content) || "Details"
      const bodyText = (content?.content ?? [])
        .map((child) => renderNode(child))
        .join("\n\n")
      return `<details>\n<summary>${summaryText}</summary>\n\n${bodyText}\n\n</details>`
    }

    case "image": {
      const alt = String(node.attrs?.alt || "image")
      const src = String(node.attrs?.src || "")
      return src ? `![${alt}](${src})` : ""
    }

    default:
      return (node.content ?? [])
        .map((child) => renderNode(child, indent))
        .join("\n")
  }
}

export function documentToMarkdown(title: string, content: JSONContent): string {
  const body = renderNode(content).trim()
  const safeTitle = title.trim() || "Untitled"
  return body ? `# ${safeTitle}\n\n${body}\n` : `# ${safeTitle}\n`
}
