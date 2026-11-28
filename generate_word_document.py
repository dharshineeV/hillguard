import os
import re
import zipfile
import html

def escape(text):
    return html.escape(text, quote=True).replace("'", "&apos;")

def create_docx(md_path, docx_path):
    with open(md_path, 'r', encoding='utf-8') as f:
        md_text = f.read()

    # Content Types
    content_types = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>"""

    # Package Rels
    package_rels = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>"""

    # Document Rels
    document_rels = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>"""

    # Styles
    styles = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/>
        <w:sz w:val="22"/>
        <w:color w:val="1E293B"/>
        <w:lang w:val="en-US"/>
      </w:rPr>
    </w:rDefault>
    <w:pPrDefault>
      <w:pPr>
        <w:spacing w:line="276" w:lineRule="auto" w:after="160"/>
      </w:pPr>
    </w:pPrDefault>
  </w:docDefaults>

  <w:style w:type="paragraph" w:styleId="Normal" w:default="1">
    <w:name w:val="Normal"/>
  </w:style>

  <w:style w:type="paragraph" w:styleId="Title">
    <w:name w:val="Title"/>
    <w:pPr>
      <w:spacing w:before="240" w:after="120"/>
      <w:jc w:val="center"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
      <w:b/>
      <w:sz w:val="52"/>
      <w:color w:val="0F172A"/>
    </w:rPr>
  </w:style>

  <w:style w:type="paragraph" w:styleId="Subtitle">
    <w:name w:val="Subtitle"/>
    <w:pPr>
      <w:spacing w:before="0" w:after="240"/>
      <w:jc w:val="center"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
      <w:sz w:val="26"/>
      <w:color w:val="2563EB"/>
    </w:rPr>
  </w:style>

  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/>
    <w:pPr>
      <w:spacing w:before="360" w:after="140"/>
      <w:pBdr>
        <w:bottom w:val="single" w:sz="12" w:space="4" w:color="2563EB"/>
      </w:pBdr>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
      <w:b/>
      <w:sz w:val="34"/>
      <w:color w:val="0F172A"/>
    </w:rPr>
  </w:style>

  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="heading 2"/>
    <w:pPr>
      <w:spacing w:before="260" w:after="100"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
      <w:b/>
      <w:sz w:val="28"/>
      <w:color w:val="1E40AF"/>
    </w:rPr>
  </w:style>

  <w:style w:type="paragraph" w:styleId="Heading3">
    <w:name w:val="heading 3"/>
    <w:pPr>
      <w:spacing w:before="180" w:after="80"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
      <w:b/>
      <w:sz w:val="24"/>
      <w:color w:val="334155"/>
    </w:rPr>
  </w:style>
</w:styles>"""

    # Build document body elements
    doc_elements = []

    def p_xml(text_runs, style="Normal", jc="left", pbdr=False, indent=0, bg=None):
        runs_xml = ""
        for r in text_runs:
            t = escape(r.get("text", ""))
            b = "<w:b/>" if r.get("bold") else ""
            i = "<w:i/>" if r.get("italic") else ""
            color = f'<w:color w:val="{r.get("color")}"/>' if r.get("color") else ""
            sz = f'<w:sz w:val="{r.get("size")}"/>' if r.get("size") else ""
            font = f'<w:rFonts w:ascii="{r.get("font")}" w:hAnsi="{r.get("font")}"/>' if r.get("font") else ""
            runs_xml += f"""<w:r><w:rPr>{font}{b}{i}{color}{sz}</w:rPr><w:t xml:space="preserve">{t}</w:t></w:r>"""

        p_pr = f'<w:pStyle w:val="{style}"/>'
        if jc != "left":
            p_pr += f'<w:jc w:val="{jc}"/>'
        if indent > 0:
            p_pr += f'<w:ind w:left="{indent}"/>'
        if bg:
            p_pr += f'<w:shd w:val="clear" w:color="auto" w:fill="{bg}"/>'
        if pbdr:
            p_pr += '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="4" w:color="CBD5E1"/></w:pBdr>'

        return f"<w:p><w:pPr>{p_pr}</w:pPr>{runs_xml}</w:p>"

    def parse_inline(text):
        # Parses **bold**, *italic*, `code`, and plain text
        runs = []
        tokens = re.split(r'(\*\*.*?\*\*|\*.*?\*|`.*?`)', text)
        for tok in tokens:
            if not tok:
                continue
            if tok.startswith('**') and tok.endswith('**') and len(tok) >= 4:
                runs.append({"text": tok[2:-2], "bold": True})
            elif tok.startswith('*') and tok.endswith('*') and len(tok) >= 2:
                runs.append({"text": tok[1:-1], "italic": True})
            elif tok.startswith('`') and tok.endswith('`') and len(tok) >= 2:
                runs.append({"text": tok[1:-1], "font": "Consolas", "color": "0F766E", "bold": True})
            else:
                runs.append({"text": tok})
        return runs

    lines = md_text.splitlines()
    in_code_block = False
    code_lines = []
    in_table = False
    table_rows = []

    def flush_table():
        nonlocal table_rows, in_table, doc_elements
        if not table_rows:
            return
        
        # Build XML table
        num_cols = max(len(r) for r in table_rows)
        col_width = int(9000 / num_cols)
        
        tbl_xml = f"""<w:tbl>
  <w:tblPr>
    <w:tblW w:w="9000" w:type="dxa"/>
    <w:jc w:val="center"/>
    <w:tblBorders>
      <w:top w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
      <w:left w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
      <w:bottom w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
      <w:right w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
      <w:insideH w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>
      <w:insideV w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>
    </w:tblBorders>
  </w:tblPr>
  <w:tblGrid>
    {''.join(f'<w:gridCol w:w="{col_width}"/>' for _ in range(num_cols))}
  </w:tblGrid>"""
        
        for r_idx, row in enumerate(table_rows):
            is_header = (r_idx == 0)
            tr_xml = "<w:tr>"
            for c_idx in range(num_cols):
                val = row[c_idx] if c_idx < len(row) else ""
                val = val.strip()
                cell_bg = "0F172A" if is_header else ("F8FAFC" if r_idx % 2 == 1 else "FFFFFF")
                cell_color = "FFFFFF" if is_header else "1E293B"
                bold = is_header
                
                runs = parse_inline(val)
                for r in runs:
                    if is_header:
                        r["color"] = "FFFFFF"
                        r["bold"] = True
                    r["size"] = "19"

                runs_xml = ""
                for r in runs:
                    t = escape(r.get("text", ""))
                    b = "<w:b/>" if r.get("bold") else ""
                    i = "<w:i/>" if r.get("italic") else ""
                    color = f'<w:color w:val="{r.get("color")}"/>' if r.get("color") else ""
                    sz = f'<w:sz w:val="{r.get("size", "19")}"/>'
                    font = f'<w:rFonts w:ascii="{r.get("font", "Calibri")}" w:hAnsi="{r.get("font", "Calibri")}"/>'
                    runs_xml += f"""<w:r><w:rPr>{font}{b}{i}{color}{sz}</w:rPr><w:t xml:space="preserve">{t}</w:t></w:r>"""

                tr_xml += f"""<w:tc>
  <w:tcPr>
    <w:tcW w:w="{col_width}" w:type="dxa"/>
    <w:shd w:val="clear" w:color="auto" w:fill="{cell_bg}"/>
    <w:tcMar>
      <w:top w:w="120" w:type="dxa"/>
      <w:left w:w="160" w:type="dxa"/>
      <w:bottom w:w="120" w:type="dxa"/>
      <w:right w:w="160" w:type="dxa"/>
    </w:tcMar>
  </w:tcPr>
  <w:p><w:pPr><w:spacing w:line="240" w:lineRule="auto" w:after="0"/></w:pPr>{runs_xml}</w:p>
</w:tc>"""
            tr_xml += "</w:tr>"
            tbl_xml += tr_xml
            
        tbl_xml += "</w:tbl>"
        doc_elements.append(tbl_xml)
        table_rows = []
        in_table = False

    def flush_code():
        nonlocal code_lines, in_code_block, doc_elements
        if not code_lines:
            return
        for c in code_lines:
            doc_elements.append(p_xml([{"text": c, "font": "Consolas", "size": "18", "color": "0F172A"}], bg="F1F5F9", indent=240))
        code_lines = []
        in_code_block = False

    i = 0
    while i < len(lines):
        line = lines[i]
        stripped = line.strip()

        # Code block handler
        if stripped.startswith("```"):
            if in_code_block:
                flush_code()
            else:
                if in_table: flush_table()
                in_code_block = True
                code_lines = []
            i += 1
            continue

        if in_code_block:
            code_lines.append(line)
            i += 1
            continue

        # Table handler
        if stripped.startswith("|") and stripped.endswith("|"):
            # Check if divider line like |---|---|
            if re.match(r'^\|[\s\-:|]+\|$', stripped):
                i += 1
                continue
            cells = [c.strip() for c in stripped.strip("|").split("|")]
            table_rows.append(cells)
            in_table = True
            i += 1
            continue
        else:
            if in_table:
                flush_table()

        # Empty lines
        if not stripped:
            i += 1
            continue

        # Headings
        if stripped.startswith("# "):
            title_text = stripped[2:].strip()
            doc_elements.append(p_xml([{"text": title_text, "bold": True, "size": "44", "color": "0F172A"}], style="Title", jc="center"))
            i += 1
            continue

        if stripped.startswith("## "):
            h1_text = stripped[3:].strip()
            doc_elements.append(p_xml([{"text": h1_text, "bold": True, "size": "32", "color": "1E3A8A"}], style="Heading1", pbdr=True))
            i += 1
            continue

        if stripped.startswith("### "):
            h2_text = stripped[4:].strip()
            doc_elements.append(p_xml([{"text": h2_text, "bold": True, "size": "26", "color": "2563EB"}], style="Heading2"))
            i += 1
            continue

        if stripped.startswith("#### "):
            h3_text = stripped[5:].strip()
            doc_elements.append(p_xml([{"text": h3_text, "bold": True, "size": "22", "color": "475569"}], style="Heading3"))
            i += 1
            continue

        # Horizontal Rule
        if stripped == "---":
            # Decorative horizontal line
            doc_elements.append("""<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="8" w:space="10" w:color="E2E8F0"/></w:pBdr><w:spacing w:after="160"/></w:pPr></w:p>""")
            i += 1
            continue

        # Bullet list
        if stripped.startswith("- ") or stripped.startswith("* "):
            bullet_text = stripped[2:].strip()
            runs = parse_inline(bullet_text)
            bullet_run = [{"text": "▪  ", "color": "2563EB", "bold": True}] + runs
            doc_elements.append(p_xml(bullet_run, indent=360))
            i += 1
            continue

        # Numbered list
        m = re.match(r'^(\d+)\.\s+(.*)$', stripped)
        if m:
            num = m.group(1)
            num_text = m.group(2)
            runs = parse_inline(num_text)
            prefix_run = [{"text": f"{num}.  ", "color": "1E40AF", "bold": True}] + runs
            doc_elements.append(p_xml(prefix_run, indent=360))
            i += 1
            continue

        # Blockquote / Note
        if stripped.startswith("> "):
            quote_text = stripped[2:].strip()
            runs = parse_inline(quote_text)
            doc_elements.append(p_xml(runs, indent=400, bg="EFF6FF"))
            i += 1
            continue

        # Standard Paragraph
        runs = parse_inline(stripped)
        doc_elements.append(p_xml(runs))
        i += 1

    if in_code_block:
        flush_code()
    if in_table:
        flush_table()

    # Document body
    body_xml = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    {''.join(doc_elements)}
    <w:sectPr>
      <w:pgSz w:w="12240" w:h="15840"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>"""

    # Create ZIP / DOCX
    with zipfile.ZipFile(docx_path, 'w', zipfile.ZIP_DEFLATED) as docx:
        docx.writestr('[Content_Types].xml', content_types)
        docx.writestr('_rels/.rels', package_rels)
        docx.writestr('word/_rels/document.xml.rels', document_rels)
        docx.writestr('word/styles.xml', styles)
        docx.writestr('word/document.xml', body_xml)

    print(f"Successfully generated: {docx_path}")

if __name__ == '__main__':
    src = r"c:\Users\dhana\Downloads\hillguard\PROJECT_DOCUMENTATION.md"
    dst = r"c:\Users\dhana\Downloads\hillguard\HILLGUARD_PROJECT_DOCUMENTATION.docx"
    create_docx(src, dst)
