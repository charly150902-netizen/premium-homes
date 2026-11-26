class Propiedad {
    constructor(id, nombre, precio, tipo, ubicacion, imagen, descripcion, habitaciones, banos, metros) {
        this.id = id;
        this.nombre = nombre;
        this.precio = precio;
        this.tipo = tipo;
        this.ubicacion = ubicacion;
        this.imagen = imagen;
        this.descripcion = descripcion;
        this.habitaciones = habitaciones;
        this.banos = banos;
        this.metros = metros;
    }

    calcularEnganche(porcentaje = 15) {
        return this.precio * (porcentaje / 100);
    }
}

module.exports = Propiedad;
