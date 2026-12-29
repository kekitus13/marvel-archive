# Sincronización privada (opcional)
Marvel Archive funciona completamente de forma local sin conectar ninguna cuenta. La sincronización no se activa con la actualización ni guarda datos en el repositorio público.
1. Crea un proyecto propio en [Supabase](https://supabase.com/).
2. En SQL Editor ejecuta el contenido de [supabase.sql](./supabase.sql). La tabla usa Row Level Security: cada usuario autenticado solo accede a su propia fila.
3. En Authentication / Users crea tu usuario con correo y contraseña. Usa la misma cuenta en todos tus dispositivos; los dos perfiles de cine se mantienen dentro de ella. No habilites registro público si no lo necesitas.
4. Abre Marvel Archive / Explorar / Ajustes / Sincronización privada e introduce URL del proyecto, clave **pública publishable o anon** y las credenciales de tu usuario. No introduzcas service_role ni claves secretas.
5. Conecta primero el dispositivo con tu progreso principal. Después conecta los otros. Si ambos tienen datos distintos, la app no combina ni reemplaza automáticamente: pide escoger una copia, haciendo primero una copia local. Exporta además la copia del otro dispositivo si deseas conservarla.
6. La app sincroniza mientras está abierta, tras cambios y al volver al primer plano. No garantiza sincronización en segundo plano de iOS. Los tokens de sesión se guardan en el almacenamiento local de tu dispositivo (no se guarda la contraseña), y no se incluyen en las copias JSON. Usa dispositivos de confianza.
7. Si la nube contiene una versión distinta y tú no has cambiado tu copia desde la última sincronización, se descarga. Si cambian las dos, la sincronización se detiene hasta tu decisión. Las revisiones impiden sobrescrituras simultáneas. Siempre puedes desconectar y seguir con tus copias JSON.
No se ha configurado una instancia real en la versión publicada: debes crearla antes de usar esta función. La sincronización está limitada a 8 MB por copia.
