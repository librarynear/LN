from pathlib import Path

p = Path('app/libraries/page.tsx')
text = p.read_text(encoding='utf-8')
marker = '\n  );\n}\n\n                    <div'
idx = text.find(marker)
if idx == -1:
    print('marker not found')
else:
    keep = text[: idx + len('\n  );\n}')]
    p.write_text(keep, encoding='utf-8')
    print('trimmed', len(keep))
