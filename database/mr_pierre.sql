-- ============================================================
--  Base de datos MR_PIERRE - Sistema de Gestión de Ventas
--  MR PIERRE PREMIUM S.A.C. (Chaclacayo)
--  Usuarios de prueba:  admin / admin123   mesero / mesero123   cocinero / cocinero123
-- ============================================================
SET NAMES utf8mb4;
DROP DATABASE IF EXISTS MR_PIERRE;
CREATE DATABASE MR_PIERRE CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci;
USE MR_PIERRE;

CREATE TABLE rol (
  id_rol      INT AUTO_INCREMENT PRIMARY KEY,
  nombre      VARCHAR(30) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE empleado (
  id_empleado   INT AUTO_INCREMENT PRIMARY KEY,
  nombres       VARCHAR(60)  NOT NULL,
  apellidos     VARCHAR(60)  NOT NULL,
  dni           CHAR(8)      NOT NULL UNIQUE,
  telefono      VARCHAR(15),
  fecha_ingreso DATE         NOT NULL,
  usuario       VARCHAR(30)  NOT NULL UNIQUE,
  contrasena    VARCHAR(255) NOT NULL,
  id_rol        INT          NOT NULL,
  estado        TINYINT(1)   NOT NULL DEFAULT 1,
  CONSTRAINT fk_empleado_rol FOREIGN KEY (id_rol) REFERENCES rol(id_rol)
) ENGINE=InnoDB;

CREATE TABLE cliente (
  id_cliente     INT AUTO_INCREMENT PRIMARY KEY,
  nombre         VARCHAR(100) NOT NULL,
  tipo_documento ENUM('DNI','RUC') NOT NULL DEFAULT 'DNI',
  num_documento  VARCHAR(11)  NOT NULL UNIQUE,
  telefono       VARCHAR(15),
  correo         VARCHAR(80),
  fecha_registro DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE proveedor (
  id_proveedor INT AUTO_INCREMENT PRIMARY KEY,
  razon_social VARCHAR(100) NOT NULL,
  ruc          CHAR(11)     NOT NULL UNIQUE,
  telefono     VARCHAR(15),
  direccion    VARCHAR(150),
  correo       VARCHAR(80),
  tipo_insumo  VARCHAR(40)  NOT NULL
) ENGINE=InnoDB;

CREATE TABLE categoria (
  id_categoria INT AUTO_INCREMENT PRIMARY KEY,
  nombre       VARCHAR(40) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE producto (
  id_producto  INT AUTO_INCREMENT PRIMARY KEY,
  nombre       VARCHAR(80)   NOT NULL,
  id_categoria INT           NOT NULL,
  precio       DECIMAL(8,2)  NOT NULL,
  estado       ENUM('Disponible','Agotado') NOT NULL DEFAULT 'Disponible',
  descripcion  VARCHAR(200),
  imagen       VARCHAR(120),
  CONSTRAINT fk_producto_categoria FOREIGN KEY (id_categoria) REFERENCES categoria(id_categoria)
) ENGINE=InnoDB;

CREATE TABLE venta (
  id_venta         INT AUTO_INCREMENT PRIMARY KEY,
  fecha            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id_cliente       INT          NOT NULL,
  id_empleado      INT          NOT NULL,
  modalidad        ENUM('Local','Para llevar') NOT NULL,
  medio_pago       ENUM('Efectivo','Yape')     NOT NULL,
  tipo_comprobante ENUM('Boleta','Factura')    NOT NULL,
  total            DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_venta_cliente  FOREIGN KEY (id_cliente)  REFERENCES cliente(id_cliente),
  CONSTRAINT fk_venta_empleado FOREIGN KEY (id_empleado) REFERENCES empleado(id_empleado)
) ENGINE=InnoDB;

CREATE TABLE detalle_venta (
  id_detalle      INT AUTO_INCREMENT PRIMARY KEY,
  id_venta        INT          NOT NULL,
  id_producto     INT          NOT NULL,
  cantidad        INT          NOT NULL,
  precio_unitario DECIMAL(8,2) NOT NULL,
  subtotal        DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_detalle_venta    FOREIGN KEY (id_venta)    REFERENCES venta(id_venta) ON DELETE CASCADE,
  CONSTRAINT fk_detalle_producto FOREIGN KEY (id_producto) REFERENCES producto(id_producto)
) ENGINE=InnoDB;

-- ---------------- Datos iniciales ----------------
INSERT INTO rol (nombre) VALUES ('Administrador'),('Mesero'),('Cocinero');

INSERT INTO empleado (nombres,apellidos,dni,telefono,fecha_ingreso,usuario,contrasena,id_rol) VALUES
('Pierre','Ramos Salazar','45871236','948348971','2024-10-25','admin','$2y$10$4yuq2ri.BiRmhCTVTZVwIeyXUpiMAMTMXla6mYn11u7tSwZdtJ3s2',1),
('Luis','Quispe Huamán','72145896','987654321','2024-11-02','mesero','$2y$10$uo9WLjxhpPexGGTOO5hhHugEZESaqddlt.uWx8/Wug1skBB/ztWeC',2),
('Carlos','Mendoza Ríos','70321458','956321478','2024-10-25','cocinero','$2y$10$UVB/PdKyQNShxrfJYuZAMOaAV6bWbnUVi/sFuhRAyq42k6yfoeUjO',3);

INSERT INTO cliente (nombre,tipo_documento,num_documento,telefono,correo) VALUES
('Cliente varios','DNI','00000000','',''),
('Ana Torres Vega','DNI','71234567','912345678','ana.torres@gmail.com'),
('Luis Rojas Paredes','DNI','70456123','923456789','lrojas@hotmail.com'),
('Carlos Díaz León','DNI','46578912','934567891','carlosdiaz@gmail.com'),
('Inversiones La Floresta S.A.C.','RUC','20601234567','014567890','compras@lafloresta.pe');

INSERT INTO proveedor (razon_social,ruc,telefono,direccion,correo,tipo_insumo) VALUES
('Avícola San Fernando S.A.','20100154308','012134300','Av. República de Panamá 4295, Surquillo','ventas@san-fernando.com.pe','Pollo'),
('Distribuidora Alicorp Chosica','20512345671','013507000','Av. Lima Sur 512, Chosica','pedidos@alicorp.pe','Aceite'),
('Mercado Mayorista Santa Anita','20498765432','987112233','Av. La Cultura s/n, Santa Anita','papas.santaanita@gmail.com','Papa'),
('Backus Distribución Este','20100113610','013113000','Carretera Central km 18, Chaclacayo','este@backus.pe','Bebidas');

INSERT INTO categoria (nombre) VALUES ('Broaster'),('Caldos'),('Salchipapas'),('Alitas'),('Bebidas');

INSERT INTO producto (nombre,id_categoria,precio,estado,descripcion) VALUES
('Pollo broaster (ala)',1,12.00,'Disponible','Presa de ala con papas fritas y ensalada'),
('Pollo broaster (pecho)',1,14.00,'Disponible','Presa de pecho con papas fritas y ensalada'),
('Pollo broaster (muslo)',1,13.00,'Disponible','Presa de muslo con papas fritas y ensalada'),
('Caldo de gallina',2,12.00,'Disponible','Caldo con presa, fideos, papa y huevo'),
('Salchipapa clásica',3,9.00,'Disponible','Papas fritas con hot dog y cremas'),
('Alitas BBQ (6 und.)',4,16.00,'Agotado','Seis alitas bañadas en salsa BBQ con papas'),
('Gaseosa 500 ml',5,4.00,'Disponible','Inca Kola o Coca-Cola personal'),
('Chicha morada 1 L',5,8.00,'Disponible','Chicha morada de la casa');
