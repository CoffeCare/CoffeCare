var database = require("../database/config");

function buscarUltimasMedidas(idTalhao, limite_linhas) {

    var instrucaoSql = `SELECT m.id_medicao, m.sensor_umidade, m.data_hora,
                        DATE_FORMAT(m.data_hora,'%H:%i:%s') as momento_grafico,
                        s.id_sensor, t.id_talhao, t.nome_talhao
                    FROM medicao m
                    INNER JOIN sensor s
                        ON m.fk_sensor = s.id_sensor
                    INNER JOIN talhao t
                        ON s.fk_talhao = t.id_talhao
                    WHERE t.id_talhao = ${idTalhao}
                    ORDER BY m.data_hora DESC LIMIT ${limite_linhas}`;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

function buscarMedidasEmTempoReal(idTalhao) {

    var instrucaoSql = `SELECT m.sensor_umidade,
                        DATE_FORMAT(m.data_hora,'%H:%i:%s') as momento_grafico,
                        s.id_sensor, t.id_talhao, t.nome_talhao
                    FROM medicao m
                    INNER JOIN sensor s
                        ON m.fk_sensor = s.id_sensor
                    INNER JOIN talhao t
                        ON s.fk_talhao = t.id_talhao
                    WHERE t.id_talhao = ${idTalhao}
                    ORDER BY m.data_hora DESC LIMIT 1`;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

function buscarUmidadeMedia(idTalhao) {

    var instrucaoSql = `SELECT ROUND(AVG(m.sensor_umidade), 1) AS umidade_media
                    FROM medicao m
                    INNER JOIN sensor s
                        ON m.fk_sensor = s.id_sensor
                    WHERE s.fk_talhao = ${idTalhao}
                      AND m.data_hora >= DATE_SUB(NOW(), INTERVAL 30 MINUTE)`;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

function buscarCondicaoSensores(idTalhao) {

    var instrucaoSql = `SELECT
                        COUNT(DISTINCT s.id_sensor) AS total_sensores,
                        SUM(CASE WHEN (
                            SELECT m2.sensor_umidade
                            FROM medicao m2
                            WHERE m2.fk_sensor = s.id_sensor
                            ORDER BY m2.data_hora DESC, m2.id_medicao DESC
                            LIMIT 1
                        ) BETWEEN 45 AND 55 THEN 1 ELSE 0 END) AS sensores_ideais
                    FROM sensor s
                    WHERE s.fk_talhao = ${idTalhao}`;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

function buscarIrrigacao(idTalhao) {

    var instrucaoSql = `SELECT
                        CASE
                            WHEN COUNT(m.id_medicao) = 0 THEN 'Sem dados disponíveis'
                            WHEN AVG(m.sensor_umidade) < 45 THEN 'Irrigação Necessária'
                            WHEN AVG(m.sensor_umidade) > 55 THEN 'Atenção à Irrigação'
                            ELSE 'Irrigação Dispensada'
                        END AS situacao_irrigacao
                    FROM medicao m
                    INNER JOIN sensor s
                        ON m.fk_sensor = s.id_sensor
                    WHERE s.fk_talhao = ${idTalhao}
                      AND m.data_hora >= DATE_SUB(NOW(), INTERVAL 30 MINUTE)`;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

module.exports = {
    buscarUltimasMedidas,
    buscarMedidasEmTempoReal,
    buscarUmidadeMedia,
    buscarCondicaoSensores,
    buscarIrrigacao
}
