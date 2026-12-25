# Hilfsskript zum Vertonen oder Zeichnen. Pfade (/home/claude/...) vor Gebrauch anpassen.
import cairosvg
def svg(r,k):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="{r}" fill="#2145b8"/><g transform="translate(256 256) scale({k}) translate(-256 -256)"><path d="M256 150c-40-30-100-36-150-26v250c50-10 110-4 150 26 40-30 100-36 150-26V124c-50-10-110-4-150 26z" fill="#fff"/><path d="M256 150v250" stroke="#2145b8" stroke-width="12"/><path d="M142 196c28-3 56 0 80 9M142 300c28-3 56 0 80 9" stroke="#b9c6ea" stroke-width="16" stroke-linecap="round" fill="none"/><path d="M144 250c28-3 52 0 74 8" stroke="#ffd92e" stroke-width="30" stroke-linecap="round" fill="none"/><path d="M300 262l32 32 56-74" stroke="#19764a" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g></svg>'''
for n,s,k in[('192',192,1.12),('512',512,1.12),('180',180,1.12),('maskable',512,.9)]:
    cairosvg.svg2png(svg(0,k).encode(),write_to=f'/home/claude/lernapp/icons/{n}.png',output_width=s,output_height=s)
