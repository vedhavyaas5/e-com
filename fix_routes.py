import sys

file_path = r"c:\studies\e-com\backend\main-api\app\routes\products.py"
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

marker_start = '@router.get("/{product_id}", response_model=ProductResponse)'
marker_end = '@router.get("/category/{category}/count")'

start_idx = content.find(marker_start)
end_idx = content.find(marker_end)

if start_idx != -1 and end_idx != -1:
    block_to_move = content[start_idx:end_idx]
    new_content = content[:start_idx] + content[end_idx:] + "\n\n" + block_to_move
    with open(file_path, "w", encoding="utf-8") as f:
        f.write(new_content)
    print("Fixed!")
else:
    print("Markers not found!")
