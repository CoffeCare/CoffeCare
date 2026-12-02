var database = require("../database/config");

function listar(idTalhao) {
    var filtro = idTalhao ? `WHERE t.id_talhao = ${idTalhao}` : '';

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
                    ${filtro}
                    ORDER BY m.data_hora DESC;`;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

module.exports = {
    listar
}
