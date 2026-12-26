"""Ouvre Popote sur ce PC, sans Internet. Sert le dossier dist/ sur 127.0.0.1 seulement."""
import functools
import http.server
import socket
import sys
import webbrowser
from pathlib import Path

PORT, SITE = 8028, Path(__file__).parent / "dist"
ADRESSE = f"http://127.0.0.1:{PORT}/"


class Serveur(http.server.SimpleHTTPRequestHandler):
    # explicite : Windows annonce parfois les .js comme du texte, et le navigateur les refuse
    extensions_map = {".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml",
                      ".woff2": "font/woff2", ".ttf": "font/ttf", ".png": "image/png", ".webmanifest": "application/manifest+json", ".txt": "text/plain; charset=utf-8", "": "application/octet-stream"}

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def log_message(self, *_):
        pass


class Ecoute(http.server.ThreadingHTTPServer):
    request_queue_size = 64  # par défaut 5 : trop peu quand la page charge tous ses fichiers d'un coup
    allow_reuse_address = False
    daemon_threads = True


def main():
    if not (SITE / "index.html").exists():
        sys.exit("Le dossier dist manque. Lance d'abord : npm install, puis npm run build")
    ouvrir = "--sans-navigateur" not in sys.argv
    with socket.socket() as s:
        s.settimeout(0.5)
        deja = s.connect_ex(("127.0.0.1", PORT)) == 0
    if deja:  # déjà lancé : on ouvre seulement la page
        if ouvrir:
            webbrowser.open(ADRESSE)
        return
    serveur = Ecoute(("127.0.0.1", PORT), functools.partial(Serveur, directory=str(SITE)))
    print(f"Popote est ouvert : {ADRESSE}\nLaisse cette fenêtre ouverte. Ferme-la pour arrêter.", flush=True)
    if ouvrir:
        webbrowser.open(ADRESSE)
    try:
        serveur.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
