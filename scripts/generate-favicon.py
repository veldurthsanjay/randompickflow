from PIL import Image, ImageDraw

def generate_favicon():
    S = 12
    W, H = 64 * S, 64 * S
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # 1. Background rounded rectangle
    draw.rounded_rectangle([0, 0, W, H], radius=16 * S, fill=(15, 23, 42, 255))

    cx, cy = 32 * S, 32 * S
    R = 22 * S
    bbox = [cx - R, cy - R, cx + R, cy + R]

    # 2. Four quadrant slices
    # Top-Right: #7C3AED (124, 58, 237)
    draw.pieslice(bbox, start=270, end=360, fill=(124, 58, 237, 255))
    # Bottom-Right: #6366F1 (99, 102, 241)
    draw.pieslice(bbox, start=0, end=90, fill=(99, 102, 241, 255))
    # Bottom-Left: #10B981 (16, 185, 129)
    draw.pieslice(bbox, start=90, end=180, fill=(16, 185, 129, 255))
    # Top-Left: #F59E0B (245, 158, 11)
    draw.pieslice(bbox, start=180, end=270, fill=(245, 158, 11, 255))

    # 3. Outer rim stroke: #334155 (51, 65, 85)
    draw.ellipse(bbox, outline=(51, 65, 85, 255), width=int(2 * S))

    # 4. Central Hub: radius 8*S, fill #0F172A, stroke #F8FAFC, width 2.5*S
    hub_r = 8 * S
    hub_bbox = [cx - hub_r, cy - hub_r, cx + hub_r, cy + hub_r]
    draw.ellipse(hub_bbox, fill=(15, 23, 42, 255), outline=(248, 250, 252, 255), width=int(2.5 * S))

    # 5. Central pip: radius 2.5*S, fill #F8FAFC
    pip_r = int(2.5 * S)
    pip_bbox = [cx - pip_r, cy - pip_r, cx + pip_r, cy + pip_r]
    draw.ellipse(pip_bbox, fill=(248, 250, 252, 255))

    # 6. Pointer triangle: apex at (32*S, 3*S), base at (37*S, 13*S) and (27*S, 13*S)
    pointer_pts = [
        (32 * S, 3 * S),
        (37 * S, 13 * S),
        (27 * S, 13 * S)
    ]
    draw.polygon(pointer_pts, fill=(248, 250, 252, 255))

    # Resize to 96x96 square PNG with Lanczos antialiasing
    favicon_96 = img.resize((96, 96), Image.Resampling.LANCZOS)
    favicon_96.save("public/favicon.png", format="PNG", optimize=True)
    print(f"Generated public/favicon.png: size={favicon_96.size}, mode={favicon_96.mode}")

    # Generate 192x192 and 512x512 PWA icons
    for sz in (192, 512):
        icon = img.resize((sz, sz), Image.Resampling.LANCZOS)
        out_path = f"public/icon-{sz}.png"
        icon.save(out_path, format="PNG", optimize=True)
        print(f"Generated {out_path}: size={icon.size}, mode={icon.mode}")

    # Generate 180x180 Apple touch icon on opaque #0F172A background
    apple_bg = Image.new("RGBA", (W, H), (15, 23, 42, 255))
    apple_bg.alpha_composite(img)
    apple_180 = apple_bg.convert("RGB").resize((180, 180), Image.Resampling.LANCZOS)
    apple_180.save("public/apple-touch-icon.png", format="PNG", optimize=True)
    print(f"Generated public/apple-touch-icon.png: size={apple_180.size}, mode={apple_180.mode}")

if __name__ == "__main__":
    generate_favicon()
