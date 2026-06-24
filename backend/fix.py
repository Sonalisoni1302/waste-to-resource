with open("middleware/validation.js", "r", encoding="utf-8") as f:
    content = f.read()

content = content.replace(
    ".optional()\n    .isMobilePhone()",
    ".optional({ checkFalsy: true })\n    .isMobilePhone()"
)

with open("middleware/validation.js", "w", encoding="utf-8") as f:
    f.write(content)

print("Done!")