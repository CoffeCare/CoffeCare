USE coffeeCare;

UPDATE talhao
SET nome_talhao = 'Talhão A'
WHERE id_talhao = 1;

INSERT INTO talhao (nome_talhao, area, cultivo, fk_fazenda) VALUES
('Talhão B', 4.20, 'Café Arábica', 1),
('Talhão C', 4.20, 'Café Arábica', 1),
('Talhão D', 4.20, 'Café Arábica', 1);

INSERT INTO sensor (fk_talhao) VALUES
(2),
(3),
(4);

INSERT INTO medicao (sensor_umidade, fk_sensor, data_hora) VALUES
(48, 1, DATE_SUB(NOW(), INTERVAL 50 MINUTE)),
(45, 1, DATE_SUB(NOW(), INTERVAL 35 MINUTE)),
(40, 1, DATE_SUB(NOW(), INTERVAL 20 MINUTE)),
(60, 1, DATE_SUB(NOW(), INTERVAL 5 MINUTE)),
(52, 2, DATE_SUB(NOW(), INTERVAL 50 MINUTE)),
(48, 2, DATE_SUB(NOW(), INTERVAL 35 MINUTE)),
(44, 2, DATE_SUB(NOW(), INTERVAL 20 MINUTE)),
(43, 2, DATE_SUB(NOW(), INTERVAL 5 MINUTE)),
(28, 3, DATE_SUB(NOW(), INTERVAL 50 MINUTE)),
(39, 3, DATE_SUB(NOW(), INTERVAL 35 MINUTE)),
(41, 3, DATE_SUB(NOW(), INTERVAL 20 MINUTE)),
(47, 3, DATE_SUB(NOW(), INTERVAL 5 MINUTE)),
(55, 4, DATE_SUB(NOW(), INTERVAL 50 MINUTE)),
(45, 4, DATE_SUB(NOW(), INTERVAL 35 MINUTE)),
(42, 4, DATE_SUB(NOW(), INTERVAL 20 MINUTE)),
(38, 4, DATE_SUB(NOW(), INTERVAL 5 MINUTE));

INSERT INTO alerta (tipo_alerta, fk_medicao)
SELECT
    CASE
        WHEN m.sensor_umidade > 50 THEN 'Umidade Alta'
        ELSE 'Umidade Baixa'
    END,
    m.id_medicao
FROM medicao m
WHERE m.id_medicao > 1
  AND (m.sensor_umidade > 50 OR m.sensor_umidade < 30);
