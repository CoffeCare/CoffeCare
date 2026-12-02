var database = require("../database/config");

function listarMedidasGeral() {

    var instrucaoSql = `SELECT m.id_medicao, m.sensor_umidade, m.data_hora,
                        DATE_FORMAT(m.data_hora,'%H:%i:%s') as momento_grafico,
                        s.id_sensor, t.id_talhao, t.nome_talhao
                    FROM medicao m
                    INNER JOIN sensor s
                        ON m.fk_sensor = s.id_sensor
                    INNER JOIN talhao t
                        ON s.fk_talhao = t.id_talhao
                    ORDER BY m.data_hora DESC, m.id_medicao DESC`;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

function listarAlertasGeral() {

    var instrucaoSql = `SELECT a.id_alerta, a.tipo_alerta, a.fk_medicao,
                        m.sensor_umidade, m.data_hora,
                        s.id_sensor, t.id_talhao, t.nome_talhao
                    FROM alerta a
                    INNER JOIN medicao m
                        ON a.fk_medicao = m.id_medicao
                    INNER JOIN sensor s
                        ON m.fk_sensor = s.id_sensor
                    INNER JOIN talhao t
                        ON s.fk_talhao = t.id_talhao
                    ORDER BY m.data_hora DESC`;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

module.exports = {
    listarMedidasGeral,
    listarAlertasGeral
}
