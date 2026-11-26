class Visita {
    constructor(id, nombre, fecha, acompanantes = []) {
        this.id = id; this.nombre = nombre; this.fecha = fecha; this.acompanantes = acompanantes;
    }
    totalPersonas() { return 1 + this.acompanantes.length; }
}
module.exports = Visita;