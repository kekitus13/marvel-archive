const meta=[["marvelmhp102","9788413342610",176,"https://static.arnoia.com/imagenes_big/9788413/978841334261.JPG"],["marvelmhnuvenp101","9788413349756",160,"https://www.universal-comics.com/imagenes/poridentidad?alto=&ancho=&identidad=b1d7a56d-b72a-493f-a995-a29e5b02758a"],["marvelmhnuvenp102","",120,"https://fichas.universomarvel.com/esp/portadas/marvelmhnuvenp102.jpg"],["marvelmhp126","9788413349367",216,"https://cdn.grupoelcorteingles.es/SGFM/dctm/MEDIA03/202203/21/00106580232699____1__1200x1200.jpg"],["marvelmhp101","9788413342603",208,"https://resources.sanborns.com.mx/imagenes-sanborns-ii/1200/9786076367544.jpg"],["marvelmhnuvenp109","9788411501200",216,"https://tiendapanini.com.ar/media/catalog/product/s/e/secret_invasion_cov_copy.jpg"],["marvelmhp137","9788411011884",160,"https://www.panini.es/media/catalog/product/s/m/smust037_0_1.jpg"],["bmp101","9788411501064",160,"https://cdn.grupoelcorteingles.es/SGFM/dctm/MEDIA03/202211/17/00106580259411____1__640x640.jpg"],["bmp102","9788411501071",160,"https://crashcomics.es/42285-large_default/biblioteca-marvel-el-increible-hulk-01.jpg"],["bmp103","9788411501583",160,"https://www.omegacenter.es/98016-thickbox_default/biblioteca-marvel-el-poderoso-thor-01.jpg"],["bmp104","9788411501590",160,"https://www.milcomics.com/1301718-thickbox_default/biblioteca-marvel-el-asombroso-spiderman-01-1962-63.jpg"],["bmp105","9788411501606",160,"https://cdn.grupoelcorteingles.es/SGFM/dctm/MEDIA03/202212/20/00106580263306____1__1200x1200.jpg"],["bmp106","9788411502085",160,"https://atomcomics.net/51637-large_default/biblioteca-marvel-el-invencible-iron-man-1-1963-tales-of-suspense-39-47-usa.jpg"],["marvelmhp183","9788411507011",168,"https://www.alitacomics.com/148721-thickbox_default/marvel-must-have-spiderman-azul.jpg"],["marvelmhp133","9788411010849",192,"https://www.milcomics.com/1332375-thickbox_default/marvel-must-have-daredevil-born-again-nueva-edicion.jpg"],["marvelmhp132","9788411010382",232,"https://dam.elcorteingles.es/producto/www-001006580234976-00.jpg"],[null,"",null,"https://static.fnac-static.com/multimedia/Images/ES/NR/73/92/75/7705203/1507-1.jpg"],["marvelmhp111","9788413346083",272,"https://resources.claroshop.com/imagenes-sanborns-ii/1200/9786075788821.jpg"],["marvelmhp164","9788411500609",312,"https://atomcomics.net/52152-large_default/marvel-must-have-secret-wars.jpg"],["marvelmhp191","9788410512092",112,"https://imaginaire.com/docs/9791039125406.JPG"]]
const titles=[
['Los Vengadores: Desunidos',2004,'Brian M. Bendis · David Finch','Avengers 500-503, Avengers Finale',20],
['Los Nuevos Vengadores 1: Fuga',2005,'Brian M. Bendis · David Finch','New Avengers 1-6',18],
['Los Nuevos Vengadores 2: El Vigía',2005,'Brian M. Bendis · Steve McNiven','New Avengers 7-10'],
['Dinastía de M',2005,'Brian M. Bendis · Olivier Coipel','House of M 1-8'],
['Civil War',2006,'Mark Millar · Steve McNiven','Civil War 1-7',18],
['Invasión Secreta',2008,'Brian M. Bendis · Leinil Francis Yu','Secret Invasion 1-8'],
['Asedio',2010,'Brian M. Bendis · Olivier Coipel','Siege 1-4'],
['Los 4 Fantásticos 1',1961,'Stan Lee · Jack Kirby','Fantastic Four 1-5',12],
['El Increíble Hulk 1',1962,'Stan Lee · Jack Kirby','Incredible Hulk 1-6',12],
['El Poderoso Thor 1',1962,'Stan Lee · Jack Kirby','Journey into Mystery 83-92',12],
['El Asombroso Spiderman 1',1962,'Stan Lee · Steve Ditko','Amazing Fantasy 15, Amazing Spider-Man 1-4, Strange Tales Annual 2, Strange Tales 97',12],
['Los 4 Fantásticos 2',1962,'Stan Lee · Jack Kirby','Fantastic Four 6-11',12],
['El Invencible Iron Man 1',1963,'Stan Lee · Don Heck · Jack Kirby','Tales of Suspense 39-47',12],
['Spiderman: Azul',2002,'Jeph Loeb · Tim Sale','Spider-Man Blue 1-6'],
['Daredevil: Born Again',1986,'Frank Miller · David Mazzucchelli','Daredevil 227-233'],
['Marvels',1994,'Kurt Busiek · Alex Ross','Marvels 1-4'],
null,
['El Guantelete del Infinito',1991,'Jim Starlin · George Pérez · Ron Lim','Infinity Gauntlet 1-6'],
['Secret Wars',2015,'Jonathan Hickman · Esad Ribić','Secret Wars (2015) 1-9'],
['Los 4 Fantásticos: 1234',2001,'Grant Morrison · Jae Lee','Fantastic Four 1234 1-4']]
const initial=[0,1,7,4,10,3,2,8,9,11,12,5,6,13,14,15,17,18,19].map(id=>{
let [title,year,author,issues,price]=titles[id], [code,isbn,pages,img]=meta[id],classic=code.startsWith('b')
return {id,title,year,author,issues,price,code,isbn,pages,img:[4,5,17,19].includes(id)?'':img,series:classic?'Biblioteca Marvel':'Marvel Must-Have',format:classic?'Tapa blanda':'Tapa dura',wish:false,state:'Pendiente',publisher:'Panini',own:false}
})
