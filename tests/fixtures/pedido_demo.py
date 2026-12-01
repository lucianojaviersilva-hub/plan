import os
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4, landscape
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase import pdfmetrics
pdfmetrics.registerFont(TTFont('DV','/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'))
pdfmetrics.registerFont(TTFont('DVB','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'))
c=canvas.Canvas(os.path.join(os.path.dirname(os.path.abspath(__file__)),'pedido_demo.pdf'),pagesize=landscape(A4));W,H=landscape(A4)
c.setFont('Helvetica',8);c.drawString(40,H-40,'PolyBoard 6.05h');c.drawString(40,H-50,'Cliente 1 - OC 1648');c.drawString(40,H-60,'Página 2/8')
c.setFont('Helvetica-Bold',14);c.drawCentredString(W/2,H-50,'Cliente 1 - OC 1648')
c.setFont('Helvetica-Bold',11);c.drawString(40,H-110,'Lista de Muebles')
c.setFont('Helvetica-Bold',8);y=H-128
for x,t in [(40,'Nombre'),(190,'Altura'),(240,'Anchura'),(300,'Profundidad'),(370,'Cantidad')]:c.drawString(x,y,t)
rows=[('Estante con mensula',50,700,300,2),('Estante con mensula[1]',50,970,189,2),('M1',750,1890,1203,1),('M2',750,503,400,1),('M3',1046,1890,300,1),('M4',740,500,450,1),('M5',750,1890,1203,1),('M6',750,500,400,1),('M7',740,500,450,1),('M8',1055,1276,300,1),('M9',1055,425,167,1),('Revest percha 3,6cm',751,1888,40,1),('Revest percha 3,6cm B',751,1699,40,1),('Zocalo grande melamina',60,501,340,1),('Zocalo grande melamina[1]',60,498,340,1)]
c.setFont('Helvetica',8);y-=16
for r in rows:
    c.drawString(40,y,r[0]);c.drawRightString(225,y,'%.2f'%r[1]);c.drawRightString(285,y,'%.2f'%r[2]);c.drawRightString(345,y,'%.2f'%r[3]);c.drawRightString(395,y,str(r[4]));y-=11
c.setFont('Helvetica-Bold',8);c.drawString(40,y,'Total')
# cuadro procesos
bx,by=560,H-100;c.rect(bx,by-210,240,210)
c.setFont('Helvetica-Bold',9);c.drawString(bx+8,by-16,'PROCESOS DEL PEDIDO')
c.setFont('Helvetica-Bold',7);c.drawString(bx+8,by-34,'GALPÓN 1');c.drawString(bx+150,by-34,'GALPÓN 2')
g1=[('Corte',1),('Enchapados',0),('Filos',1),('Madera maciza',0),('CNC1',1),('CNC2',0),('Regruesos y perchas',0),('Lijado',0),('Pintura',1),('Otros galpón 1',0)]
g2=[('Armado',1),('CC',1),('Otros galpón 2',0)]
for col,lst in [(bx+8,g1),(bx+150,g2)]:
    yy=by-50
    for n,on in lst:
        c.setFont('DVB' if on else 'DV',9);c.drawString(col,yy,('☑ ' if on else '☐ ')+n);yy-=15
c.showPage()
c.setFont('Helvetica-Bold',11);c.drawString(40,H-60,'Lista de Corte (Dimensiones Netas) Grafito Faplac 18, 18.50')
c.save()
