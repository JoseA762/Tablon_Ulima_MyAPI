import fisicaPE from '../assets/FisicaUniversitariaPE.jfif';
import fisica13 from '../assets/FisicaUniversitaria.jfif';
import calcFin from '../assets/CalculadoraFinanciera.webp';
import tablaQuim from '../assets/TablaPeriodicaQuimica.jpg';
import quimGen from '../assets/QuimicaGeneral.jpg';
import estucheStaedtler from '../assets/EstucheStaedtler.jfif';
import calculoLarson from '../assets/CalculoLarson.jfif';
import mochilaLaptop from '../assets/MochilaLaptop.webp';

const MS_DIA = 24 * 60 * 60 * 1000;

const crearFechaRelativa = (diasAtras) => {
  const d = new Date(Date.now() - diasAtras * MS_DIA);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return {
    texto: `${dd}/${mm}/${yyyy}`,
    iso: d.toISOString()
  };
};

const hace1Dia = crearFechaRelativa(1);
const hace2Dias = crearFechaRelativa(2);
const hace3Dias = crearFechaRelativa(3);
const hace4Dias = crearFechaRelativa(4);
const hace8Dias = crearFechaRelativa(8);

export const inicialPublicacionesRecibidas = [
  {
    idAviso: "A01",
    tituloAviso: "Física Universitaria con Física Moderna — Sears & Zemansky, 13.ª ed.",
    precioPublicado: 110.00,
    montoMinimo: 80.00,
    ofertas: [
      {
        id: 101,
        idAviso: "A01",
        comprador: "Carlos Mendoza Silva",
        calificacion: "4.8 ★",
        montoOfertado: 95.00,
        fecha: hace1Dia.texto,
        fechaUltimoMovimiento: hace1Dia.iso,
        estado: "Recibida",
        esMejorOferta: true,
        imagen: fisicaPE,
        historial: [{ emisor: "Carlos Mendoza Silva", monto: 95.00, texto: "Hola, te ofrezco 95.", fecha: `${hace1Dia.texto} 14:20` }]
      },
      {
        id: 102,
        idAviso: "A01",
        comprador: "Lucía Fernández Vega",
        calificacion: "4.2 ★",
        montoOfertado: 85.00,
        fecha: hace2Dias.texto,
        fechaUltimoMovimiento: hace2Dias.iso,
        estado: "Recibida",
        esMejorOferta: false,
        imagen: fisica13,
        historial: [{ emisor: "Lucía Fernández Vega", monto: 85.00, texto: "¿Disponible?", fecha: `${hace2Dias.texto} 10:15` }]
      },
      {
        id: 105,
        idAviso: "A01",
        comprador: "Diego Paredes León",
        calificacion: "4.1 ★",
        montoOfertado: 82.00,
        fecha: hace8Dias.texto,
        fechaUltimoMovimiento: hace8Dias.iso,
        estado: "Recibida", 
        esMejorOferta: false,
        imagen: fisicaPE,
        historial: [
          { emisor: "Diego Paredes León", monto: 82.00, texto: "Puedo recogerlo hoy en el pabellón A.", fecha: `${hace8Dias.texto} 11:05` }
        ]
      }
    ]
  },
  {
    idAviso: "A02",
    tituloAviso: "Calculadora Financiera HP 10bII+",
    precioPublicado: 140.00,
    montoMinimo: 110.00,
    ofertas: [
      {
        id: 103,
        idAviso: "A02",
        comprador: "Mateo Gutiérrez Ruiz",
        calificacion: "4.6 ★",
        montoOfertado: 120.00,
        contraofertaMonto: 130.00,
        fecha: hace2Dias.texto,
        fechaUltimoMovimiento: hace2Dias.iso,
        estado: "Contraofertada",
        esMejorOferta: false,
        imagen: calcFin,
        historial: [
          { emisor: "Mateo Gutiérrez Ruiz", monto: 120.00, texto: "Ofrezco 120.", fecha: `${hace3Dias.texto} 18:00` },
          { emisor: "Rosa Quispe", monto: 130.00, texto: "Lo dejo en 130.", fecha: `${hace2Dias.texto} 09:30` }
        ]
      }
    ]
  },
  {
    idAviso: "A03",
    tituloAviso: "Tabla Periódica e Instrumentos Químicos",
    precioPublicado: 45.00,
    montoMinimo: 35.00,
    ofertas: [
      {
        id: 104,
        idAviso: "A03",
        comprador: "Sofía Alva Castro",
        calificacion: "4.9 ★",
        montoOfertado: 40.00,
        fecha: hace3Dias.texto,
        fechaUltimoMovimiento: hace3Dias.iso,
        estado: "Aceptada",
        esMejorOferta: false,
        imagen: tablaQuim,
        historial: [{ emisor: "Sofía Alva Castro", monto: 40.00, texto: "Trato hecho.", fecha: hace3Dias.texto }]
      }
    ]
  }
];

export const inicialOfertasEnviadas = [
  {
    id: 1,
    idAviso: "E01",
    titulo: "Química General — Chang, 11.ª ed.",
    vendedor: "Marco Antonio Loayza Pinto",
    calificacion: "4.3 ★",
    fecha: hace1Dia.texto,
    fechaUltimoMovimiento: hace1Dia.iso,
    precioPedido: 85.00,
    montoMinimo: 65.00,
    montoOfertado: 72.00,
    estado: "Enviada",
    imagen: quimGen,
    historial: [{ emisor: "Rosa Quispe", monto: 72.00, texto: "Hola, te ofrezco 72.", fecha: `${hace1Dia.texto} 11:00` }]
  },
  {
    id: 2,
    idAviso: "E02",
    titulo: "Estuche de dibujo técnico Staedtler",
    vendedor: "Paola Zegarra Ibáñez",
    calificacion: "4.4 ★",
    fecha: hace2Dias.texto,
    fechaUltimoMovimiento: hace2Dias.iso,
    precioPedido: 55.00,
    montoMinimo: 40.00,
    contraofertaMonto: 48.00,
    montoOfertado: 42.00,
    estado: "Contraofertada",
    imagen: estucheStaedtler,
    historial: [
      { emisor: "Rosa Quispe", monto: 42.00, texto: "Te ofrezco 42.", fecha: `${hace3Dias.texto} 15:40` },
      { emisor: "Paola Zegarra Ibáñez", monto: 48.00, texto: "Mínimo 48.", fecha: `${hace2Dias.texto} 10:20` }
    ]
  },
  {
    id: 3,
    idAviso: "E03",
    titulo: "Cálculo — Larson, tomo I",
    vendedor: "Iván Palomino Rojas",
    calificacion: "4.5 ★",
    fecha: hace3Dias.texto,
    fechaUltimoMovimiento: hace3Dias.iso,
    precioPedido: 78.00,
    montoMinimo: 60.00,
    montoOfertado: 70.00,
    estado: "Aceptada",
    imagen: calculoLarson,
    historial: [{ emisor: "Rosa Quispe", monto: 70.00, texto: "Acepto.", fecha: hace3Dias.texto }]
  },
  {
    id: 4,
    idAviso: "E04",
    titulo: "Mochila para laptop 15\" acolchada",
    vendedor: "Alejandra Cornejo Ríos",
    calificacion: "",
    fecha: hace4Dias.texto,
    fechaUltimoMovimiento: hace4Dias.iso,
    precioPedido: 65.00,
    montoMinimo: 50.00,
    montoOfertado: 40.00,
    estado: "Rechazada",
    imagen: mochilaLaptop,
    historial: [{ emisor: "Rosa Quispe", monto: 40.00, texto: "¿40?", fecha: hace4Dias.texto }]
  },
  {
    id: 5,
    idAviso: "E05",
    titulo: "Regla T acrílica 60 cm",
    vendedor: "Renzo Castillo Mori",
    calificacion: "4.5 ★",
    fecha: hace8Dias.texto,
    fechaUltimoMovimiento: hace8Dias.iso,
    precioPedido: 35.00,
    montoMinimo: 25.00,
    montoOfertado: 28.00,
    estado: "Enviada", 
    imagen: estucheStaedtler,
    historial: [
      { emisor: "Rosa Quispe", monto: 28.00, texto: "Hola, ¿aceptas 28?", fecha: `${hace8Dias.texto} 09:10` }
    ]
  }
];
