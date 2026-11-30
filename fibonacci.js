const MAX_CANTIDAD = 90;

function calcularSerie(cantidad) {
    if (
        !Number.isInteger(cantidad) ||
        cantidad <= 0 ||
        cantidad > MAX_CANTIDAD
    ) {
        throw new Error(
            "La cantidad debe estar entre 1 y " + MAX_CANTIDAD + ".",
        );
    }

    const serie = [];
    let primero = 0n;
    let segundo = 1n;

    for (let i = 0; i < cantidad; i++) {
        serie.push(primero);

        const siguiente = primero + segundo;
        primero = segundo;
        segundo = siguiente;
    }

    return serie;
}

function calcularSuma(serie) {
    let suma = 0n;

    for (let i = 0; i < serie.length; i++) {
        suma += serie[i];
    }

    return suma;
}
