var medidaModel = require("../models/medidaModel");

function buscarUltimasMedidas(req, res) {

    const limite_linhas = 24;

    var idTalhao = req.params.idTalhao;

    console.log(`Recuperando as ultimas ${limite_linhas} medidas`);

    medidaModel.buscarUltimasMedidas(idTalhao, limite_linhas).then(function (resultado) {
        if (resultado.length > 0) {
            res.status(200).json(resultado);
        } else {
            res.status(204).send("Nenhum resultado encontrado!")
        }
    }).catch(function (erro) {
        console.log(erro);
        console.log("Houve um erro ao buscar as ultimas medidas.", erro.sqlMessage);
        res.status(500).json(erro.sqlMessage);
    });
}


function buscarMedidasEmTempoReal(req, res) {

    var idTalhao = req.params.idTalhao;

    console.log(`Recuperando medidas em tempo real`);

    medidaModel.buscarMedidasEmTempoReal(idTalhao).then(function (resultado) {
        if (resultado.length > 0) {
            res.status(200).json(resultado);
        } else {
            res.status(204).send("Nenhum resultado encontrado!")
        }
    }).catch(function (erro) {
        console.log(erro);
        console.log("Houve um erro ao buscar as ultimas medidas.", erro.sqlMessage);
        res.status(500).json(erro.sqlMessage);
    });
}

function buscarUmidadeMedia(req, res) {
    var idTalhao = req.params.idTalhao;

    medidaModel.buscarUmidadeMedia(idTalhao).then(function (resultado) {
        res.status(200).json(resultado[0] || {});
    }).catch(function (erro) {
        console.log(erro);
        res.status(500).json(erro.sqlMessage);
    });
}

function buscarCondicaoSensores(req, res) {
    var idTalhao = req.params.idTalhao;

    medidaModel.buscarCondicaoSensores(idTalhao).then(function (resultado) {
        res.status(200).json(resultado[0] || {});
    }).catch(function (erro) {
        console.log(erro);
        res.status(500).json(erro.sqlMessage);
    });
}

function buscarIrrigacao(req, res) {
    var idTalhao = req.params.idTalhao;

    medidaModel.buscarIrrigacao(idTalhao).then(function (resultado) {
        res.status(200).json(resultado[0] || {});
    }).catch(function (erro) {
        console.log(erro);
        res.status(500).json(erro.sqlMessage);
    });
}

module.exports = {
    buscarUltimasMedidas,
    buscarMedidasEmTempoReal,
    buscarUmidadeMedia,
    buscarCondicaoSensores,
    buscarIrrigacao
}