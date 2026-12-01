#!/usr/bin/env python3
"""Arma los dos archivos que se publican a partir de src/:
  index.html       -> la página (GitHub Pages la sirve tal cual)
  dist/Codigo.gs   -> el servidor, para pegar en Apps Script (Código.gs)
Uso: python3 build.py            (arma y verifica la sintaxis con node, si está instalado)
"""
import glob, os, re, shutil, subprocess, sys, tempfile
R = os.path.dirname(os.path.abspath(__file__))
def leer(p): return open(os.path.join(R, p), encoding='utf8').read()
def unir(patron): return '\n'.join(leer(os.path.relpath(f, R)) for f in sorted(glob.glob(os.path.join(R, patron))))

def pagina():
    js = unir('src/pagina/js/*.js')
    html = leer('src/pagina/plantilla.html').replace('{{ESTILOS}}', leer('src/pagina/estilos.css')).replace('{{SCRIPT}}', js)
    assert '{{' not in html.split('<script>')[0], 'quedó un marcador sin reemplazar'
    return html, js

def servidor(): return unir('src/servidor/*.gs')

def chequear(nombre, codigo):
    if not shutil.which('node'): print('  (sin node: no verifico sintaxis de', nombre + ')'); return
    with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf8') as f: f.write(codigo)
    r = subprocess.run(['node', '--check', f.name], capture_output=True, text=True); os.unlink(f.name)
    if r.returncode: print(r.stderr); sys.exit('Error de sintaxis en ' + nombre)

if __name__ == '__main__':
    html, js = pagina(); srv = servidor()
    chequear('la página', js); chequear('el servidor', srv)
    open(os.path.join(R, 'index.html'), 'w', encoding='utf8').write(html)
    os.makedirs(os.path.join(R, 'dist'), exist_ok=True)
    open(os.path.join(R, 'dist/Codigo.gs'), 'w', encoding='utf8').write(srv)
    print('index.html (%d caracteres) y dist/Codigo.gs (%d caracteres) listos' % (len(html), len(srv)))

def instalador():
    """dist/instalador.html: página con dos botones para copiar el servidor y la página (se publica como artifact)."""
    import json
    datos = json.dumps({'srv': leer('dist/Codigo.gs'), 'pag': leer('index.html')}, ensure_ascii=False).replace('</', '<\\/')
    open(os.path.join(R, 'dist/instalador.html'), 'w', encoding='utf8').write(leer('tools/instalador.plantilla.html').replace('{{DATOS}}', datos))

if __name__ == '__main__': instalador(); print('dist/instalador.html listo')
