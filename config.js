const CONFIG = {
  // Nombres
  nombreElla: 'Leidy',
  nombreEl: 'Cristian',
  anio: '2027',

  // Contador de tiempo juntos. Escribe la fecha en que empezaron, por ejemplo '2023-05-14T18:00:00'.
  // Si queda vacío, el contador no se muestra.
  fechaJuntos: '',

  // Música: pon tu archivo en la carpeta del proyecto y escribe aquí la ruta, por ejemplo 'musica.mp3'.
  // Si queda vacío (o el archivo falla) suena una melodía suave generada por la página.
  musica: 'musica/cancion.mp3',
  musicaEmpieza: 'reloj',        // 'reloj' (primer toque) o 'carrusel'

  // Carrusel
  totalFotos: 58,                // fotos/foto1.jpg ... fotos/foto58.jpg
  rutaFoto: n => `fotos/foto${n}.jpg`,
  esperaCarrusel: 5000,          // milisegundos antes de aparecer
  tiempoPorFoto: 5500,           // milisegundos que dura cada foto

  // Pie de foto opcional: número de foto y texto. Ejemplo: { 1: 'Nuestro primer viaje, 14 de mayo' }
  pies: {},

  // Frases que aparecen al tocar una estrella fugaz
  frases: [
    'Un deseo para nosotros',
    'Que nunca nos falten los abrazos',
    'Contigo, todos los años',
    'Mi lugar favorito eres tú',
    'Que el 2027 nos encuentre juntos'
  ],

  // Textos
  textos: {
    tituloReloj: 'Ya casi es medianoche',
    subReloj: 'El último minuto del año es para ti',
    botonReloj: 'Llevar la aguja a las 12',
    guiaReloj: 'Arrastra la aguja hasta las 12',
    saludo: 'Feliz Año Nuevo, mi amor',
    subCielo: 'Toca el cielo para lanzar fuegos artificiales',
    abrirCarta: 'Abrir mi carta',
    verFuegos: 'Ver los fuegos otra vez',
    pedirDeseo: 'Pedir un deseo para 2027',
    despedida: 'Con todo mi cariño,'
  },

  // Párrafos de la carta
  carta: [
    'Mi amor, mientras este año se despide, solo puedo pensar en lo afortunado que soy de tenerte. Cada una de estas fotos guarda un pedacito de nosotros: tu sonrisa, tus abrazos, nuestras locuras y esos momentos sencillos que contigo se vuelven inolvidables.',
    'Gracias por quedarte en los días buenos y también en los difíciles, por tu paciencia, por cuidarme y por hacerme sentir en casa cada vez que estoy a tu lado. Eres mi lugar favorito, mi calma y mi alegría.',
    'No sé todo lo que traerá el 2027, pero sí sé que quiero vivirlo contigo: seguir riendo juntos, cumplir nuestros sueños y llenar muchas más fotos de recuerdos bonitos.',
    'Te amo con todo mi corazón, hoy, mañana y todos los años que vengan.'
  ]
};