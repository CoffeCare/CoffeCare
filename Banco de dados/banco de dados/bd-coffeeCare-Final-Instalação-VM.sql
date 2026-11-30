CREATE DATABASE coffeeCare;
USE coffeeCare;

CREATE TABLE empresa (
    id_empresa INT PRIMARY KEY AUTO_INCREMENT,
    nome_fantasia VARCHAR(55) NOT NULL,
    cnpj CHAR(14) NOT NULL UNIQUE
);


CREATE TABLE usuario (
    id_usuario INT PRIMARY KEY AUTO_INCREMENT,
    nome_usuario VARCHAR(60) NOT NULL,
    senha VARCHAR(45) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    tipo_usuario VARCHAR(30) NOT NULL,
    telefone CHAR(11),
    cpf CHAR(11) UNIQUE NOT NULL,
    data_cadastro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ativo TINYINT,
    fk_empresa INT NOT NULL,

    CONSTRAINT fk_usuario_empresa
        FOREIGN KEY (fk_empresa)
        REFERENCES empresa(id_empresa)
);

CREATE TABLE fazenda (
    id_fazenda INT PRIMARY KEY AUTO_INCREMENT,
    nome_fazenda VARCHAR(45) NOT NULL,
    area_total DECIMAL(10,2) NOT NULL,
    data_cadastro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fk_empresa INT NOT NULL,

    CONSTRAINT fk_fazenda_empresa
        FOREIGN KEY (fk_empresa)
        REFERENCES empresa(id_empresa)
);
CREATE TABLE endereco_fazenda(
	uf CHAR(2),
    logradouro VARCHAR(20),
    numero INT,
    complemento VARCHAR(20),
    bairro VARCHAR(50),
    cep CHAR(8),
    fk_fazenda INT,
    CONSTRAINT fk_fazenda
		FOREIGN KEY (fk_fazenda)
        REFERENCES fazenda (id_fazenda)
);

CREATE TABLE talhao (
    id_talhao INT PRIMARY KEY AUTO_INCREMENT,
    nome_talhao VARCHAR(45) NOT NULL,
    area DECIMAL(10,2) NOT NULL,
    cultivo VARCHAR(50) NOT NULL,
    fk_fazenda INT NOT NULL,

    CONSTRAINT fk_talhao_fazenda
        FOREIGN KEY (fk_fazenda)
        REFERENCES fazenda(id_fazenda),

    CONSTRAINT chk_cultivo
        CHECK (cultivo = 'Café Arábica')
);

CREATE TABLE sensor (
    id_sensor INT PRIMARY KEY AUTO_INCREMENT,
    fk_talhao INT NOT NULL,

    CONSTRAINT fk_sensor_talhao
        FOREIGN KEY (fk_talhao)
        REFERENCES talhao(id_talhao)
);


CREATE TABLE medicao (
    id_medicao INT PRIMARY KEY AUTO_INCREMENT,
    data_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    sensor_umidade INT NOT NULL,

    fk_sensor INT NULL,

    CONSTRAINT fk_medicao_sensor
        FOREIGN KEY (fk_sensor)
        REFERENCES sensor(id_sensor),

    CONSTRAINT chk_umidade_solo
        CHECK (sensor_umidade >= 0 AND sensor_umidade <= 100)
);

CREATE TABLE alerta (
    id_alerta INT PRIMARY KEY AUTO_INCREMENT,
    tipo_alerta VARCHAR(50) NOT NULL,
    fk_medicao INT NOT NULL,

    CONSTRAINT fk_alerta_medicao
        FOREIGN KEY (fk_medicao)
        REFERENCES medicao(id_medicao)
);



INSERT INTO empresa (nome_fantasia, cnpj) 
VALUES ('Fazendas Reunidas Café do Sul', '12345678000199');

INSERT INTO usuario (nome_usuario, senha, email, tipo_usuario, telefone, cpf, ativo, fk_empresa) 
VALUES ('Carlos Andrade', 'SenhaForte123', 'carlos@cafedosul.com.br', 'Administrador', '11987654321', '12345678901', 1, 1);

INSERT INTO fazenda (nome_fazenda, area_total, fk_empresa) 
VALUES ('Fazenda Santa Clara', 150.50, 1);

INSERT INTO endereco_fazenda (uf, logradouro, numero, complemento, bairro, cep, fk_fazenda) 
VALUES ('MG', 'Rodovia BR-491', 1200, 'Km 45', 'Zona Rural', '37130000', 1);

INSERT INTO talhao (nome_talhao, area, cultivo, fk_fazenda) 
VALUES ('Talhão Norte A1', 35.75, 'Café Arábica', 1);

INSERT INTO sensor (fk_talhao) 
VALUES (1);

INSERT INTO medicao (sensor_umidade, fk_sensor) 
VALUES (28, 1);

INSERT INTO alerta (tipo_alerta, fk_medicao) 
VALUES ('Umidade Crítica Baixa', 1);



-- Exibe as medições do sensor de ID 1, mostrando sua umidade,
-- data, horário, status e classificação, da mais recente para a mais antiga.
SELECT
    s.id_sensor AS Sensor,
    s.status_sensor AS Status,
    m.id_medicao AS Medicao,
    m.sensor_umidade AS Umidade,
    m.data_hora AS Data_Hora,
    CASE
        WHEN m.sensor_umidade > 50 THEN 'Umidade Alta'
        WHEN m.sensor_umidade BETWEEN 30 AND 50 THEN 'Umidade Ideal'
        ELSE 'Umidade Baixa'
    END AS Classificacao
FROM sensor AS s
LEFT JOIN medicao AS m
    ON s.id_sensor = m.fk_sensor
WHERE s.id_sensor = 1
ORDER BY m.data_hora DESC;


-- exibe as medições
SELECT *
	FROM coffeCare.medicao
	ORDER BY id_medicao DESC;


SELECT * FROM empresa;

SELECT * FROM usuario;

SELECT * FROM fazenda;

SELECT * FROM talhao;

SELECT * FROM sensor;