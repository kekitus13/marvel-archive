# Marvel Archive

Biblioteca personal no oficial de cine, series y cómics Marvel. Basada en la versión 3 recuperada: 287 fichas audiovisuales, 104 cómics y 403 relaciones.

- Catálogo y fichas con relaciones bidireccionales.
- Dos perfiles de cine y series, con progreso independiente; colección de cómics editable. Los datos se guardan en el navegador (localStorage), no se sincronizan automáticamente entre dispositivos. Usa las copias JSON para trasladarlos.
- Compatible con la pantalla de inicio de iPhone: abre la web en Safari y usa Compartir → Añadir a pantalla de inicio. Tras la primera carga y una vez instalado el service worker, el catálogo y su arte pueden consultarse sin conexión.
- Las nueve fichas de futuros proyectos no tienen un cartel confirmado; no se han inventado.
- Consulta `fuentes.json` para la procedencia de las imágenes. Los nombres, marcas y carteles/portadas pertenecen a sus titulares; proyecto de aficionados sin afiliación con Marvel. Las portadas USA son referencias y pueden diferir de una edición española.

Para desarrollo local: `python3 -m http.server 8000` desde la raíz y abre `http://localhost:8000/`.
