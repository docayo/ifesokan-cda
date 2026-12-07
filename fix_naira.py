import os
import glob

# All files that might contain the Naira symbol
files_to_fix = [
    r"C:\ifesokan-vercel\app\components\search_tab.tsx",
    r"C:\ifesokan-vercel\app\components\chairman.tsx",
    r"C:\ifesokan-vercel\app\components\super_admin.tsx",
    r"C:\ifesokan-vercel\app\components\Dashboard.tsx",
    r"C:\ifesokan-vercel\app\components\Login.tsx",
    r"C:\ifesokan-vercel\app\olode\page.tsx",
    r"C:\ifesokan-vercel\app\ifesokan\page.tsx",
    r"C:\ifesokan-vercel\app\api\chairman\summary\route.ts"
]

for file_path in files_to_fix:
    if os.path.exists(file_path):
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            content = f.read()
        
        # Replace both the broken mojibake and the actual Naira symbol
        # with the safe HTML entity
        content = content.replace("â‚¦", "&#8358;")
        content = content.replace("₦", "&#8358;")
        
        # Save with UTF-8 BOM to force correct encoding everywhere
        with open(file_path, "w", encoding="utf-8-sig") as f:
            f.write(content)
        
        print(f"✅ Fixed: {os.path.basename(file_path)}")

print("\n🚀 All Naira symbols safely replaced with HTML entity!")