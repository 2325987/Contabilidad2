/* =====================================================
   VARIABLES
===================================================== */

let idiomaActual = "es";

let mapa;

let marcadorUsuario;

let tipoCambioUSD = 0;


/* =====================================================
   CAMBIO DE IDIOMA
===================================================== */

document.getElementById("btnIdioma").addEventListener("click", function () {

    if (idiomaActual === "es") {

        idiomaActual = "en";

        this.innerHTML = "🇪🇸 Español";

    } else {

        idiomaActual = "es";

        this.innerHTML = "🇺🇸 English";
    }

    cambiarIdioma();

});


function cambiarIdioma() {

    const elementos = document.querySelectorAll("[data-es]");

    elementos.forEach(function (elemento) {

        if (idiomaActual === "es") {

            elemento.textContent = elemento.getAttribute("data-es");

        } else {

            elemento.textContent = elemento.getAttribute("data-en");

        }

    });

}


/* =====================================================
   COTIZACIÓN - WHATSAPP
===================================================== */

document.getElementById("formCotizacion")
    .addEventListener("submit", function (event) {

        event.preventDefault();

        const nombre =
            document.getElementById("nombre").value;

        const correo =
            document.getElementById("correo").value;

        const telefono =
            document.getElementById("telefono").value;

        const servicio =
            document.getElementById("servicio").value;

        const moneda =
            document.getElementById("moneda").value;

        const presupuesto =
            document.getElementById("presupuesto").value;

        const detalles =
            document.getElementById("detalles").value;


        let monedaTexto;

        if (moneda === "CRC") {
            monedaTexto = "₡";
        } else {
            monedaTexto = "$";
        }


        /* ---------------------------------------------
           MENSAJE PARA WHATSAPP
        --------------------------------------------- */

        const mensaje =
            "SOLICITUD DE COTIZACIÓN%0A%0A" +

            "Nombre: " + encodeURIComponent(nombre) + "%0A" +

            "Correo: " + encodeURIComponent(correo) + "%0A" +

            "Teléfono: " + encodeURIComponent(telefono) + "%0A" +

            "Servicio: " + encodeURIComponent(servicio) + "%0A" +

            "Moneda: " + monedaTexto + "%0A" +

            "Presupuesto: " +
            encodeURIComponent(presupuesto) + "%0A" +

            "Detalles: " +
            encodeURIComponent(detalles);


        /* ---------------------------------------------
           NÚMERO DE WHATSAPP
        --------------------------------------------- */

        const numeroWhatsApp = "50662407941";


        /* ---------------------------------------------
           ABRIR WHATSAPP
        --------------------------------------------- */

        const urlWhatsApp =
            "https://wa.me/" +
            numeroWhatsApp +
            "?text=" +
            mensaje;


        window.open(urlWhatsApp, "_blank");


        /* ---------------------------------------------
           MOSTRAR MENSAJE EN LA PÁGINA
        --------------------------------------------- */

        const resultado =
            document.getElementById("resultadoCotizacion");


        if (typeof idiomaActual !== "undefined" &&
            idiomaActual === "en") {

            resultado.innerHTML =
                "<strong>Request prepared!</strong><br>" +
                "Your quote information has been prepared " +
                "to send through WhatsApp.";

        } else {

            resultado.innerHTML =
                "<strong>¡Solicitud preparada!</strong><br>" +
                "La información de su cotización está lista " +
                "para enviarse por WhatsApp.";

        }


        resultado.classList.remove("d-none");

    });






















/* =====================================================
   API DE TIPO DE CAMBIO


/*
   API de ejemplo para obtener el tipo de cambio.
   Frankfurter trabaja principalmente con monedas
   internacionales. Para CRC se utiliza una API
   de tipo de cambio que devuelve la conversión.*/

async function obtenerTipoCambio() {

    try {

        const respuesta = await fetch(
            "https://api.frankfurter.app/latest?from=USD&to=CRC"
        );

        if (!respuesta.ok) {
            throw new Error("No fue posible obtener el tipo de cambio.");
        }

        const datos = await respuesta.json();

        tipoCambioUSD = datos.rates.CRC;

        document.getElementById("tipoCambio").textContent =
            "1 USD ≈ ₡" +
            tipoCambioUSD.toLocaleString("es-CR", {
                maximumFractionDigits: 2
            });

    } catch (error) {

        console.error(error);

        /*
          Valor de respaldo para que el conversor
          continúe funcionando.*/
        

        tipoCambioUSD = 500;

        document.getElementById("tipoCambio").textContent =
            "Tipo de cambio temporal: ₡" + tipoCambioUSD;

    }

}


 /*=====================================================
   CONVERSOR
=====================================================*/ 

document.getElementById("btnConvertir")
    .addEventListener("click", function () {

        const monto =
            Number(document.getElementById("monto").value);

        const origen =
            document.getElementById("monedaOrigen").value;

        const destino =
            document.getElementById("monedaDestino").value;


        if (monto <= 0) {

            alert("Ingrese un monto válido.");

            return;
        }


        let resultado;


        if (origen === destino) {

            resultado = monto;

        } else if (origen === "USD" && destino === "CRC") {

            resultado = monto * tipoCambioUSD;

        } else if (origen === "CRC" && destino === "USD") {

            resultado = monto / tipoCambioUSD;

        }


        let simbolo;

        if (destino === "USD") {

            simbolo = "$";

        } else {

            simbolo = "₡";
        }


        document.getElementById("resultadoMoneda").innerHTML =
            simbolo +
            resultado.toLocaleString("es-CR", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });

    });


/* =====================================================
   GEOLOCALIZACIÓN
===================================================== */

function iniciarMapa() {

    /*
      Coordenadas Oficina Centrales :
      Sarchi Sur, Alajuela , Costa Rica
    */

    const latitud = 10.091266;

    const longitud = -84.349708;


    mapa = L.map("map").setView(
        [latitud, longitud],
        13
    );


    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution: "&copy; OpenStreetMap contributors"
        }
    ).addTo(mapa);


    L.marker([latitud, longitud])
        .addTo(mapa)
        .bindPopup(
            "<strong>Oficinas Centrales Corporacion Ulate Cespedes y Asociados</strong><br>" +
            "Sarchi Sur, Alajuela, Costa Rica"
        )
        .openPopup();

}


/* =====================================================
   OBTENER UBICACIÓN DEL USUARIO
===================================================== */

document.getElementById("btnUbicacion")
    .addEventListener("click", function () {

        if (!navigator.geolocation) {

            document.getElementById("coordenadas")
                .innerHTML =
                "<div class='alert alert-danger'>" +
                "La geolocalización no está disponible." +
                "</div>";

            return;
        }


        navigator.geolocation.getCurrentPosition(

            function (posicion) {

                const lat =
                    posicion.coords.latitude;

                const lon =
                    posicion.coords.longitude;


                document.getElementById("coordenadas")
                    .innerHTML =
                    "<strong>Ubicación encontrada:</strong><br>" +
                    "Latitud: " + lat.toFixed(6) + "<br>" +
                    "Longitud: " + lon.toFixed(6);


                if (mapa) {

                    mapa.setView(
                        [lat, lon],
                        15
                    );


                    if (marcadorUsuario) {

                        mapa.removeLayer(
                            marcadorUsuario
                        );

                    }


                    marcadorUsuario =
                        L.marker([lat, lon])
                            .addTo(mapa)
                            .bindPopup(
                                "Usted está aquí"
                            )
                            .openPopup();

                }

            },


            function () {

                document.getElementById("coordenadas")
                    .innerHTML =
                    "<div class='alert alert-warning'>" +
                    "No fue posible obtener su ubicación. " +
                    "Verifique los permisos del navegador." +
                    "</div>";

            }

        );

    });


/* =====================================================
   INICIO
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    iniciarMapa();

    obtenerTipoCambio();

});